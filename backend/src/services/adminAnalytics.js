const User = require('../models/User');
const Project = require('../models/Project');
const Mark = require('../models/Mark');

function monthStart(date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - 11, 1));
}

function monthlyCounts(model, dateField, start, end) {
  return model.aggregate([
    { $match: { [dateField]: { $gte: start, $lte: end } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: `$${dateField}`, timezone: 'UTC' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
}

async function getAdminAnalytics() {
  const end = new Date();
  const start = monthStart(end);
  const [studentCounts, projectFacets, studentStats, categoryStats, studentMonths, projectMonths, markMonths] = await Promise.all([
    User.aggregate([
      { $match: { role: 'STUDENT' } },
      { $group: { _id: null, total: { $sum: 1 }, active: { $sum: { $cond: ['$isActive', 1, 0] } }, inactive: { $sum: { $cond: ['$isActive', 0, 1] } } } },
      { $project: { _id: 0, total: 1, active: 1, inactive: 1 } },
    ]),
    Project.aggregate([
      { $facet: {
        summary: [
          { $group: {
            _id: null,
            totalProjects: { $sum: 1 },
            completedProjects: { $sum: { $cond: [{ $eq: ['$projectStatus', 'COMPLETED'] }, 1, 0] } },
            inProgressProjects: { $sum: { $cond: [{ $eq: ['$projectStatus', 'IN_PROGRESS'] }, 1, 0] } },
            verifiedProjects: { $sum: { $cond: [{ $eq: ['$verificationStatus', 'VERIFIED'] }, 1, 0] } },
            scoredProjects: { $sum: { $cond: [{ $and: [{ $eq: ['$verificationStatus', 'VERIFIED'] }, { $ne: [{ $ifNull: ['$projectScoreUpdatedAt', null] }, null] }] }, 1, 0] } },
            averageProjectScore: { $avg: { $cond: [{ $and: [{ $eq: ['$verificationStatus', 'VERIFIED'] }, { $ne: [{ $ifNull: ['$projectScoreUpdatedAt', null] }, null] }] }, '$projectScore', null] } },
          } },
          { $project: { _id: 0, totalProjects: 1, completedProjects: 1, inProgressProjects: 1, verifiedProjects: 1, scoredProjects: 1, averageProjectScore: { $round: ['$averageProjectScore', 2] } } },
        ],
        technologyDistribution: [
          { $set: { technologyKeys: { $setUnion: [{ $map: { input: '$technologies', as: 'technology', in: { $toLower: '$$technology' } } }, []] } } },
          { $unwind: '$technologyKeys' },
          { $group: { _id: '$technologyKeys', projectCount: { $sum: 1 } } },
          { $project: { _id: 0, technology: '$_id', projectCount: 1 } },
          { $sort: { projectCount: -1, technology: 1 } },
        ],
      } },
    ]),
    Mark.aggregate([
      { $group: { _id: '$user', markCount: { $sum: 1 }, obtained: { $sum: '$obtainedMarks' }, maximum: { $sum: '$maximumMarks' } } },
      { $group: {
        _id: null,
        studentsWithMarks: { $sum: 1 },
        totalMarks: { $sum: '$markCount' },
        totalObtainedMarks: { $sum: '$obtained' },
        totalMaximumMarks: { $sum: '$maximum' },
        averageStudentPercentage: { $avg: { $cond: [{ $gt: ['$maximum', 0] }, { $multiply: [{ $divide: ['$obtained', '$maximum'] }, 100] }, null] } },
      } },
      { $project: {
        _id: 0,
        studentsWithMarks: 1,
        totalMarks: 1,
        totalObtainedMarks: 1,
        totalMaximumMarks: 1,
        overallPercentage: { $cond: [{ $gt: ['$totalMaximumMarks', 0] }, { $round: [{ $multiply: [{ $divide: ['$totalObtainedMarks', '$totalMaximumMarks'] }, 100] }, 2] }, null] },
        averageStudentPercentage: { $round: ['$averageStudentPercentage', 2] },
      } },
    ]),
    Mark.aggregate([
      { $group: { _id: '$category', markCount: { $sum: 1 }, obtained: { $sum: '$obtainedMarks' }, maximum: { $sum: '$maximumMarks' } } },
      { $project: { _id: 0, category: '$_id', markCount: 1, obtainedMarks: '$obtained', maximumMarks: '$maximum', percentage: { $cond: [{ $gt: ['$maximum', 0] }, { $round: [{ $multiply: [{ $divide: ['$obtained', '$maximum'] }, 100] }, 2] }, null] } } },
      { $sort: { category: 1 } },
    ]),
    monthlyCounts(User, 'createdAt', start, end),
    monthlyCounts(Project, 'createdAt', start, end),
    monthlyCounts(Mark, 'gradedAt', start, end),
  ]);

  const students = studentCounts[0] || { total: 0, active: 0, inactive: 0 };
  const projects = projectFacets[0]?.summary[0] || {
    totalProjects: 0, completedProjects: 0, inProgressProjects: 0, verifiedProjects: 0, scoredProjects: 0, averageProjectScore: null,
  };
  const studentPerformance = studentStats[0] || {
    studentsWithMarks: 0, totalMarks: 0, totalObtainedMarks: 0, totalMaximumMarks: 0, overallPercentage: null, averageStudentPercentage: null,
  };
  if (studentPerformance.totalMaximumMarks === 0) studentPerformance.overallPercentage = null;
  studentPerformance.categoryStatistics = categoryStats;

  const months = new Map();
  for (const [field, values] of [['studentsRegistered', studentMonths], ['projectsCreated', projectMonths], ['marksRecorded', markMonths]]) {
    for (const item of values) {
      const month = months.get(item._id) || { month: item._id, studentsRegistered: 0, projectsCreated: 0, marksRecorded: 0 };
      month[field] = item.count;
      months.set(item._id, month);
    }
  }
  const monthlyActivity = [...months.values()].sort((a, b) => a.month.localeCompare(b.month))
    .map((month) => ({ ...month, totalActivity: month.studentsRegistered + month.projectsCreated + month.marksRecorded }));

  return {
    students,
    projects,
    studentPerformance,
    technologyDistribution: projectFacets[0]?.technologyDistribution || [],
    monthlyActivity: { since: start, through: end, months: monthlyActivity },
  };
}

module.exports = { getAdminAnalytics };
