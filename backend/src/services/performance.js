const Mark = require('../models/Mark');

const SKILL_LABELS = {
  JAVASCRIPT: 'JavaScript',
  REACT: 'React',
  NODE_JS: 'Node.js',
  MONGODB: 'MongoDB',
  PYTHON_AIML: 'Python/AIML',
  PROJECT: 'Project',
  MOCK_INTERVIEW: 'Mock interview',
  ATTENDANCE: 'Attendance',
};

function roundPercentage(obtained, maximum) {
  return maximum > 0 ? Math.round((obtained / maximum) * 10000) / 100 : null;
}

async function getPerformance(userId) {
  const marks = await Mark.find({ user: userId })
    .populate('assessment', 'title category academicYear term maximumMarks')
    .sort({ gradedAt: -1, createdAt: -1 });

  let totalObtained = 0;
  let totalMaximum = 0;
  const categories = new Map();
  const assessmentHistory = marks.map((mark) => {
    const obtained = mark.obtainedMarks;
    const maximum = mark.maximumMarks;
    const item = categories.get(mark.category) || { category: mark.category, skill: SKILL_LABELS[mark.category], assessmentCount: 0, obtainedMarks: 0, maximumMarks: 0 };
    item.assessmentCount += 1;
    item.obtainedMarks += obtained;
    item.maximumMarks += maximum;
    categories.set(mark.category, item);
    totalObtained += obtained;
    totalMaximum += maximum;
    return { ...mark.toObject(), percentage: roundPercentage(obtained, maximum) };
  });

  const skillsProgress = [...categories.values()].map((item) => ({
    ...item,
    percentage: roundPercentage(item.obtainedMarks, item.maximumMarks),
  }));

  return {
    overallPercentage: roundPercentage(totalObtained, totalMaximum),
    totalObtainedMarks: totalObtained,
    totalMaximumMarks: totalMaximum,
    assessmentCount: marks.length,
    assessmentHistory,
    skillsProgress,
  };
}

async function listStudentMarks(userId, page, limit) {
  const filter = { user: userId };
  const [marks, total] = await Promise.all([
    Mark.find(filter).populate('assessment', 'title category academicYear term maximumMarks')
      .sort({ gradedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Mark.countDocuments(filter),
  ]);
  const items = marks.map((mark) => ({ ...mark.toObject(), percentage: roundPercentage(mark.obtainedMarks, mark.maximumMarks) }));
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

module.exports = { getPerformance, listStudentMarks, roundPercentage };
