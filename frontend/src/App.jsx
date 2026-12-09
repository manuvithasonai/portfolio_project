import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useOutletContext } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import api from "./api/client.js";
import AuthPage from "./AuthPage.jsx";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Award, Bell, BookOpen, BriefcaseBusiness,
  Check, ChevronDown, CircleHelp, Clock3, Compass, FileText, Flame, FolderKanban,
  Globe2, GraduationCap, LayoutDashboard, Lightbulb, LogOut, Menu, Plus, Search,
  Settings, ShieldCheck, Sparkles, Target, TrendingUp, Trophy, Users, X,
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { achievements, activities, initialProjects, performanceData } from "./data.js";

const iconMap = {
  overview: LayoutDashboard,
  portfolio: FolderKanban,
  performance: TrendingUp,
  achievements: Award,
  settings: Settings,
};

const navKeys = ["overview", "portfolio", "performance", "achievements"];
const paths = {
  overview: "/",
  portfolio: "/portfolio",
  performance: "/performance",
  achievements: "/achievements",
  settings: "/settings",
};

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/auth/me")
      .then(({ data }) => {
        const currentUser = data.data.user;
        if (active && !currentUser.mustChangePassword) setUser(currentUser);
      })
      .catch((error) => {
        if (!active || error.response?.status === 401) return;
        setAuthError(error.response?.data?.message || "Unable to check your sign-in. Please try again.");
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function logout() {
    await api.post("/auth/logout");
    setUser(null);
  }

  const loginPage = authLoading
    ? <div className="auth-loading" role="status">Checking your sign-in…</div>
    : user
      ? <Navigate to="/" replace />
      : <AuthPage
        initialError={authError}
        onAuthenticated={(authenticatedUser) => {
          setAuthError("");
          setUser(authenticatedUser);
        }}
      />;

  return (
    <Routes>
      <Route path="/login" element={loginPage} />
      <Route element={authLoading
        ? <div className="auth-loading" role="status">Checking your sign-in…</div>
        : user
          ? <DashboardLayout user={user} onLogout={logout} />
          : <Navigate to="/login" replace />}>
        <Route index element={<OverviewPage />} />
        <Route path="portfolio" element={<PortfolioPage />} />
        <Route path="performance" element={<PerformancePage />} />
        <Route path="achievements" element={<AchievementsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<OverviewPage />} />
      </Route>
    </Routes>
  );
}

function DashboardLayout({ user, onLogout }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const routeTitle = Object.entries(paths).find(([, path]) => path === location.pathname)?.[0] || "overview";
  const displayName = user.fullName || user.username;
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-backdrop" aria-label={t("closeNavigation")} onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark"><span /></span>
          <span className="brand-name">aarohan<span>.</span></span>
        </Link>
        <div className="sidebar-label">{t("yourSpace")}</div>
        <nav className="main-nav" aria-label={t("mainNavigation")}>
          {navKeys.map((key) => {
            const Icon = iconMap[key];
            return (
              <NavLink key={key} to={paths[key]} end={key === "overview"} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "nav-active" : ""}`}>
                <Icon size={18} strokeWidth={1.9} /><span>{t(key)}</span>
                {key === "achievements" && <span className="nav-count">4</span>}
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-label sidebar-label-lower">{t("preferences")}</div>
        <NavLink to="/settings" onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "nav-active" : ""}`}>
          <Settings size={18} strokeWidth={1.9} /><span>{t("settings")}</span>
        </NavLink>
        <div className="sidebar-spacer" />
        <div className="sidebar-help">
          <span className="help-icon"><CircleHelp size={17} /></span>
          <div><strong>{t("needHelp")}</strong><span>{t("hereForYou")}</span></div>
          <ArrowRight size={15} />
        </div>
        <button className="sidebar-profile" onClick={() => setProfileOpen((value) => !value)}>
          <span className="avatar avatar-small">{initials}</span>
          <span className="profile-summary"><strong>{displayName}</strong><small>{user.role === "ADMIN" ? "Administrator" : user.course || "Student"}</small></span>
          <ChevronDown size={16} className={profileOpen ? "rotate-180" : ""} />
        </button>
        {profileOpen && (
          <div className="profile-menu">
            <Link to="/settings" onClick={() => setProfileOpen(false)}><Settings size={15} /> {t("accountSettings")}</Link>
            <button type="button" onClick={async () => {
              setLogoutError("");
              try {
                await onLogout();
              } catch (error) {
                setLogoutError(error.response?.data?.message || "Unable to log out. Please try again.");
              }
            }}><LogOut size={15} /> Sign out</button>
            {logoutError && <p className="auth-error profile-error" role="alert">{logoutError}</p>}
          </div>
        )}
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu-button" aria-label={t("openNavigation")} onClick={() => setMobileOpen(true)}><Menu size={21} /></button>
          <div className="breadcrumb"><span>{t("myWorkspace")}</span><span className="breadcrumb-slash">/</span><strong>{t(routeTitle)}</strong></div>
          <div className="topbar-actions">
            <LanguageSelect compact />
            <label className="search-box">
              <Search size={17} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("searchAnything")} aria-label={t("searchPortfolio")} />
              <kbd>⌘ K</kbd>
            </label>
            <div className="popover-wrap">
              <button className={`icon-button notification-button ${notificationsOpen ? "icon-button-active" : ""}`} aria-label={t("notifications")} onClick={() => setNotificationsOpen((value) => !value)}>
                <Bell size={19} /><span className="notification-dot" />
              </button>
              {notificationsOpen && <div className="notification-popover"><strong>{t("allCaughtUp")}</strong><p>{t("notificationMessage")}</p><span>{t("learningReminder")}</span></div>}
            </div>
            <button className="avatar avatar-top" aria-label={t("openProfile")} onClick={() => setProfileOpen((value) => !value)}>{initials}</button>
          </div>
        </header>
        <div className="page-content">
          <div className="preview-notice">{t("previewNotice")}</div>
          <Outlet context={{ search, setSearch }} />
        </div>
        <footer className="footer"><span>© 2024 Aarohan</span><span>{t("footerMadeForYou")} <Sparkles size={13} /></span><a href="mailto:hello@aarohan.app">{t("helpSupport")}</a></footer>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>
      {action}
    </div>
  );
}

function LanguageSelect({ compact = false }) {
  const { i18n, t } = useTranslation();
  return (
    <label className={`language-select ${compact ? "language-select-compact" : ""}`}>
      {!compact && <span>{t("language")}</span>}
      <select value={i18n.resolvedLanguage || "en"} onChange={(event) => i18n.changeLanguage(event.target.value)} aria-label={t("language")}>
        <option value="en">{t("english")}</option>
        <option value="te">{t("telugu")}</option>
        <option value="hi">{t("hindi")}</option>
      </select>
    </label>
  );
}

function OverviewPage() {
  const { t } = useTranslation();
  const [period, setPeriod] = useState("This year");
  return (
    <>
      <PageHeading eyebrow="MONDAY, NOVEMBER 25, 2024" title={<>{t("goodMorning")} <span className="wave">✦</span></>} description={t("todayProgress")} />
      <section className="welcome-strip">
        <div className="welcome-copy">
          <span className="welcome-label"><Sparkles size={14} /> {t("yourLearningJourney")}</span>
          <h2>{t("findingRhythm")}</h2>
          <p>{t("journeyMessage")}</p>
          <Link to="/portfolio" className="welcome-link">{t("explorePortfolio")} <ArrowRight size={15} /></Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="sun-orb" /><span className="art-star star-one">✦</span><span className="art-star star-two">✳</span>
          <div className="art-steps"><i /><i /><i /><i /><i /></div>
          <div className="art-plant"><span /><i /><i /><b /></div>
          <div className="art-card"><span>{t("yourPotential")}</span><strong>∞</strong></div>
        </div>
      </section>

      <section className="stats-grid" aria-label={t("learningAtGlance")}>
        <StatCard label={t("portfolioProjects")} value="12" change={`+2 ${t("thisMonth")}`} icon={<FolderKanban size={18} />} tone="purple" />
        <StatCard label={t("skillsInProgress")} value="08" change={`3 ${t("newThisTerm")}`} icon={<Lightbulb size={18} />} tone="orange" />
        <StatCard label={t("learningStreak")} value={`07 ${t("days")}`} change={t("bestStreak", { count: 12 })} icon={<Flame size={18} />} tone="pink" />
        <StatCard label={t("achievementsCount")} value="16" change={`4 ${t("thisMonth")}`} icon={<Trophy size={18} />} tone="green" />
      </section>

      <div className="content-grid">
        <section className="panel performance-panel">
          <div className="panel-heading">
            <div><div className="section-kicker">{t("yourGrowth")}</div><h3>{t("progressOverTime")}</h3></div>
            <select className="select-control" value={period} onChange={(event) => setPeriod(event.target.value)} aria-label="Chart period">
              <option>{t("thisYear")}</option><option>{t("lastSixMonths")}</option><option>{t("thisTerm")}</option>
            </select>
          </div>
          <div className="chart-legend"><span><i className="legend-dot violet" /> {t("academic")}</span><span><i className="legend-dot coral" /> {t("skillsWellbeing")}</span></div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData} margin={{ top: 10, right: 6, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="academicFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8164ed" stopOpacity={0.17} /><stop offset="100%" stopColor="#8164ed" stopOpacity={0} /></linearGradient>
                  <linearGradient id="skillsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff9a79" stopOpacity={0.14} /><stop offset="100%" stopColor="#ff9a79" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#eff0f6" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#a1a4b5", fontSize: 11 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#a1a4b5", fontSize: 11 }} ticks={[20, 40, 60, 80, 100]} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="academic" name={t("academic")} stroke="#8062e8" strokeWidth={2.5} fill="url(#academicFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
                <Area type="monotone" dataKey="skills" name={t("skillsWellbeing")} stroke="#ff9a79" strokeWidth={2.5} fill="url(#skillsFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-summary"><span><strong>+18%</strong> {t("overallGrowth")}</span><Link to="/performance">{t("viewDetailedReport")} <ArrowRight size={14} /></Link></div>
        </section>

        <section className="panel focus-panel">
          <div className="panel-heading"><div><div className="section-kicker">{t("littleEveryDay")}</div><h3>{t("weeklyFocus")}</h3></div><button className="text-icon-button" aria-label={t("moreFocusOptions")}><span>···</span></button></div>
          <div className="focus-progress">
            <div className="ring-wrap"><svg viewBox="0 0 120 120" className="progress-ring"><circle cx="60" cy="60" r="48" className="ring-track" /><circle cx="60" cy="60" r="48" className="ring-fill" /></svg><div className="ring-center"><strong>4<span>/5</span></strong><small>days</small></div></div>
            <div className="focus-stats"><strong>{t("onARoll")}</strong><span>{t("weeklyGoalMessage")}</span><div className="mini-streak"><Flame size={14} fill="currentColor" /> {t("dayStreak", { count: 7 })}</div></div>
          </div>
          <div className="focus-divider" />
          <div className="goal-row"><span className="goal-icon goal-violet"><BookOpen size={16} /></span><span><strong>{t("readForMinutes")}</strong><small>{t("todayPersonalGrowth")}</small></span><span className="goal-check"><Check size={14} /></span></div>
          <div className="goal-row"><span className="goal-icon goal-coral"><FileText size={16} /></span><span><strong>{t("reflectOnWeek")}</strong><small>{t("dueFridayReflection")}</small></span><ArrowRight size={16} className="goal-arrow" /></div>
        </section>
      </div>

      <div className="content-grid lower-grid">
        <section className="panel activity-panel">
          <div className="panel-heading"><div><div className="section-kicker">{t("momentumLooksGood")}</div><h3>{t("recentActivity")}</h3></div><Link className="panel-link" to="/performance">{t("seeAll")} <ArrowRight size={14} /></Link></div>
          <div className="activity-list">{activities.map((activity) => <ActivityRow key={activity.title} activity={activity} />)}</div>
        </section>
        <section className="panel skills-panel">
          <div className="panel-heading"><div><div className="section-kicker">{t("growingStrong")}</div><h3>{t("skillsSnapshot")}</h3></div><Link className="panel-link" to="/performance">{t("viewAll")} <ArrowRight size={14} /></Link></div>
          <SkillBar name={t("creativeThinking")} value={84} color="violet" />
          <SkillBar name={t("communication")} value={72} color="coral" />
          <SkillBar name={t("teamwork")} value={68} color="yellow" />
          <SkillBar name={t("selfManagement")} value={56} color="mint" />
        </section>
      </div>
    </>
  );
}

function StatCard({ label, value, change, icon, tone }) {
  return <article className="stat-card"><span className={`stat-icon ${tone}`}>{icon}</span><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-change"><span>↗</span> {change}</div></article>;
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tooltip"><strong>{label}</strong>{payload.map((item) => <span key={item.dataKey}><i style={{ backgroundColor: item.color }} />{item.name}: {item.value}%</span>)}</div>;
}

function ActivityRow({ activity }) {
  return <div className="activity-row"><span className={`activity-icon ${activity.color}`}>{activity.icon}</span><span className="activity-copy"><strong>{activity.title}</strong><small>{activity.detail}</small></span><span className="activity-time">{activity.time}</span></div>;
}

function SkillBar({ name, value, color }) {
  return <div className="skill-bar-row"><div className="skill-label"><span>{name}</span><strong>{value}%</strong></div><div className="skill-track"><i className={color} style={{ width: `${value}%` }} /></div></div>;
}

const projectSchema = z.object({
  title: z.string().trim().min(3, "Please enter at least 3 characters").max(60, "Keep the title under 60 characters"),
  category: z.string().min(1, "Choose a category"),
  description: z.string().trim().min(10, "Add a little more detail (at least 10 characters)").max(220, "Keep the description under 220 characters"),
});

function PortfolioPage() {
  const { search, setSearch } = useOutletContext();
  const [projects, setProjects] = useState(initialProjects);
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState("All projects");
  const [notice, setNotice] = useState("");
  const filteredProjects = useMemo(() => projects.filter((project) => {
    const matchesSearch = `${project.title} ${project.category} ${project.description}`.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All projects" || project.status === filter;
    return matchesSearch && matchesFilter;
  }), [projects, search, filter]);

  function addProject(values) {
    setProjects((current) => [{
      ...values, id: Date.now(), date: new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date()),
      status: "In progress", color: "lavender", icon: "✨",
    }, ...current]);
    setModalOpen(false);
    setNotice("Your new project has been added to your portfolio.");
    window.setTimeout(() => setNotice(""), 3500);
  }

  return (
    <>
      <PageHeading eyebrow="YOUR IDEAS, ALL IN ONE PLACE" title="My portfolio" description="A collection of the things you’ve tried, learned, and made happen." action={<button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Add a project</button>} />
      <section className="portfolio-summary">
        <div className="portfolio-summary-icon"><BriefcaseBusiness size={20} /></div>
        <div><strong>Your story is taking shape.</strong><p>You have <b>{projects.length} projects</b> in your portfolio. Every one is proof of your curiosity and courage.</p></div>
        <span className="portfolio-summary-art">✳</span>
      </section>
      <div className="portfolio-toolbar">
        <div className="filter-tabs" role="group" aria-label="Filter projects">
          {["All projects", "Published", "In progress"].map((item) => <button key={item} className={filter === item ? "filter-active" : ""} onClick={() => setFilter(item)}>{item}<span>{item === "All projects" ? projects.length : projects.filter((project) => project.status === item).length}</span></button>)}
        </div>
        <span className="results-note">{filteredProjects.length} {filteredProjects.length === 1 ? "project" : "projects"}</span>
      </div>
      {filteredProjects.length ? <div className="project-grid">{filteredProjects.map((project) => <ProjectCard key={project.id} project={project} />)}</div> : <div className="empty-state"><span>🔎</span><h3>No projects found</h3><p>Try a different search or filter, or add your next project.</p><button className="secondary-button" onClick={() => { setSearch(""); setFilter("All projects"); }}>Clear filters</button></div>}
      {notice && <div className="toast"><Check size={17} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
      {modalOpen && <ProjectModal onClose={() => setModalOpen(false)} onSubmit={addProject} />}
    </>
  );
}

function ProjectCard({ project }) {
  return <article className="project-card">
    <div className={`project-cover cover-${project.color}`}><span className="project-emoji">{project.icon}</span><span className={`status-pill ${project.status === "Published" ? "status-published" : "status-progress"}`}>{project.status === "Published" && <Check size={11} />}{project.status}</span><span className="cover-decoration">✳</span></div>
    <div className="project-card-body"><div className="project-category">{project.category} <span>·</span> {project.date}</div><h3>{project.title}</h3><p>{project.description}</p><button className="project-open" onClick={() => window.alert(`${project.title}\n\n${project.description}`)}>View project <ArrowUpRight size={15} /></button></div>
  </article>;
}

function ProjectModal({ onClose, onSubmit }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(projectSchema), defaultValues: { title: "", category: "", description: "" } });
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-heading"><div><div className="section-kicker">MAKE IT COUNT</div><h2 id="modal-title">Add to your portfolio</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
      <p className="modal-intro">Big or small, your work deserves a place here.</p>
      <form className="project-form" onSubmit={handleSubmit(onSubmit)}>
        <label>Project name<input {...register("title")} placeholder="e.g. Community garden plan" />{errors.title && <small className="field-error">{errors.title.message}</small>}</label>
        <label>Category<select {...register("category")}><option value="">Choose a category</option><option>Learning</option><option>Social impact</option><option>Wellness</option><option>Community</option><option>Creative</option><option>Technology</option><option>Other</option></select>{errors.category && <small className="field-error">{errors.category.message}</small>}</label>
        <label>Tell us a little about it<textarea {...register("description")} rows="3" placeholder="What did you make, learn, or discover?" />{errors.description && <small className="field-error">{errors.description.message}</small>}</label>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={isSubmitting}><Plus size={16} /> Add project</button></div>
      </form>
    </div>
  </div>;
}

function PerformancePage() {
  const [period, setPeriod] = useState("This year");
  return <>
    <PageHeading eyebrow="EVERY STEP COUNTS" title="Your performance" description="Look how far you’ve come — and where your next steps could take you." action={<select className="select-control report-select" value={period} onChange={(event) => setPeriod(event.target.value)} aria-label="Report period"><option>This year</option><option>Last 6 months</option><option>This term</option></select>} />
    <div className="report-stats"><StatCard label="Overall growth" value="+18%" change="Since last term" icon={<TrendingUp size={18} />} tone="purple" /><StatCard label="Learning hours" value="42.5" change="+6.5 this month" icon={<Clock3 size={18} />} tone="orange" /><StatCard label="Goals completed" value="24 / 30" change="You’re so close!" icon={<Target size={18} />} tone="green" /></div>
    <section className="panel report-chart-panel"><div className="panel-heading"><div><div className="section-kicker">YOUR JOURNEY AT A GLANCE</div><h3>Growth over the last 7 months</h3></div><div className="chart-legend"><span><i className="legend-dot violet" /> Academic</span><span><i className="legend-dot coral" /> Skills &amp; wellbeing</span></div></div><div className="report-chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={performanceData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}><defs><linearGradient id="reportAcademic" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8164ed" stopOpacity={0.18} /><stop offset="100%" stopColor="#8164ed" stopOpacity={0} /></linearGradient><linearGradient id="reportSkills" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff9a79" stopOpacity={0.13} /><stop offset="100%" stopColor="#ff9a79" stopOpacity={0} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#eff0f6" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#a1a4b5", fontSize: 12 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#a1a4b5", fontSize: 12 }} ticks={[20, 40, 60, 80, 100]} /><Tooltip content={<ChartTooltip />} /><Area type="monotone" dataKey="academic" name="Academic" stroke="#8062e8" strokeWidth={2.5} fill="url(#reportAcademic)" /><Area type="monotone" dataKey="skills" name="Skills & wellbeing" stroke="#ff9a79" strokeWidth={2.5} fill="url(#reportSkills)" /></AreaChart></ResponsiveContainer></div></section>
    <div className="content-grid report-lower"><section className="panel"><div className="panel-heading"><div><div className="section-kicker">YOUR SUPERPOWERS</div><h3>Skills snapshot</h3></div><span className="tiny-badge">Updated this week</span></div><SkillBar name="Creative thinking" value={84} color="violet" /><SkillBar name="Communication" value={72} color="coral" /><SkillBar name="Teamwork" value={68} color="yellow" /><SkillBar name="Self-management" value={56} color="mint" /></section><section className="panel insight-panel"><span className="insight-icon"><Lightbulb size={18} /></span><div className="section-kicker">A NOTE FOR YOU</div><h3>Your creativity is blooming.</h3><p>You’ve made your biggest leap in creative thinking this term. Try bringing that same curiosity to your next team project.</p><Link to="/portfolio" className="welcome-link">Find your next project <ArrowRight size={15} /></Link></section></div>
  </>;
}

function AchievementsPage() {
  return <>
    <PageHeading eyebrow="SMALL WINS, BIG MOMENTS" title="Your achievements" description="Every badge tells a story about the person you’re becoming." />
    <section className="achievement-hero"><div className="achievement-orbit">✦</div><div className="achievement-hero-copy"><span>LOOK AT YOU GO</span><h2>16 moments worth celebrating.</h2><p>You’ve earned 16 achievements so far. Here’s to all the little things that add up to something amazing.</p></div><div className="achievement-total"><Trophy size={20} /><strong>16</strong><span>earned</span></div></section>
    <div className="achievement-section-heading"><div><div className="section-kicker">FRESH OFF THE PRESS</div><h3>Recently earned</h3></div><span className="tiny-badge">4 this month</span></div>
    <div className="achievement-grid">{achievements.map((item) => <article key={item.title} className="achievement-card"><div className={`achievement-medal ${item.tone}`}><span>{item.icon}</span><i>✦</i></div><div className="achievement-card-copy"><span className="achievement-date">{item.date}</span><h3>{item.title}</h3><p>{item.detail}</p></div><span className="achievement-check"><Check size={14} /></span></article>)}</div>
    <section className="next-achievement"><span className="next-icon"><Compass size={18} /></span><div><strong>What’s next?</strong><p>Your next achievement is just around the corner. Keep exploring, learning, and showing up as you.</p></div><ArrowRight size={18} /></section>
  </>;
}

function SettingsPage() {
  const { t } = useTranslation();
  const [saved, setSaved] = useState(false);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [name, setName] = useState("Ananya Sharma");
  const [grade, setGrade] = useState("Grade 11");
  function saveSettings(event) {
    event.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  }
  return <>
    <PageHeading eyebrow="MAKE IT YOURS" title="Settings" description="A few little details to make Aarohan feel like your space." />
    {saved && <div className="inline-success"><Check size={16} /> Your preferences have been saved.</div>}
    <form className="settings-layout" onSubmit={saveSettings}>
      <section className="panel settings-panel"><div className="settings-section-head"><span className="settings-section-icon"><GraduationCap size={18} /></span><div><h3>Your profile</h3><p>How you show up in your learning community.</p></div></div><div className="settings-fields"><label>Full name<input value={name} onChange={(event) => setName(event.target.value)} /></label><label>Current year<select value={grade} onChange={(event) => setGrade(event.target.value)}><option>Grade 9</option><option>Grade 10</option><option>Grade 11</option><option>Grade 12</option><option>College</option></select></label><label>Email address<input value="ananya.sharma@example.com" readOnly /></label></div></section>
      <section className="panel settings-panel"><div className="settings-section-head"><span className="settings-section-icon settings-language-icon"><Globe2 size={18} /></span><div><h3>{t("languageRegion")}</h3><p>{t("languageDescription")}</p></div></div><div className="settings-fields"><LanguageSelect /></div></section>
      <section className="panel settings-panel"><div className="settings-section-head"><span className="settings-section-icon settings-bell-icon"><Bell size={18} /></span><div><h3>Notifications</h3><p>Choose what updates you’d like to receive.</p></div></div><div className="toggle-list"><ToggleRow title="Learning reminders" detail="A gentle nudge to keep your momentum." checked={emailUpdates} onChange={() => setEmailUpdates((value) => !value)} /><ToggleRow title="Weekly progress digest" detail="Your week in learning, delivered every Friday." checked={weeklyDigest} onChange={() => setWeeklyDigest((value) => !value)} /></div></section>
      <div className="settings-save"><span><ShieldCheck size={15} /> Your information stays yours.</span><button className="primary-button" type="submit">Save changes <ArrowRight size={15} /></button></div>
    </form>
  </>;
}

function ToggleRow({ title, detail, checked, onChange }) {
  return <div className="toggle-row"><div><strong>{title}</strong><small>{detail}</small></div><button type="button" role="switch" aria-checked={checked} aria-label={title} className={`switch ${checked ? "switch-on" : ""}`} onClick={onChange}><span /></button></div>;
}

export default App;
