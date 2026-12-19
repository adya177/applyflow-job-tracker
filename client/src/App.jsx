import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, ArrowDownUp, ArrowRight, BriefcaseBusiness, CalendarDays, Check, ChevronDown, CircleHelp, Clock3, Command, LayoutDashboard, ListFilter, LoaderCircle, LogOut, Menu, MoreHorizontal, Plus, Search, Settings2, Sparkles, Target, Trash2, TrendingUp, X } from "lucide-react";
import { api, AUTH_EXPIRED_EVENT } from "./api.js";
import AuthPage from "./AuthPage.jsx";
import ProfilePage from "./ProfilePage.jsx";

const STATUSES = ["Wishlist", "Applied", "Interviewing", "Offer", "Rejected", "Withdrawn"];
const initials = (name = "?") => name.split(/\s+/).map((word) => word[0]).join("").slice(0, 2).toUpperCase();
const COLORS = ["#7758dc", "#20a98b", "#e58c48", "#4287dc", "#d26776", "#77839a"];
const dateLabel = (value) => value ? new Date(value).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }) : "—";
const localDateInput = () => { const now = new Date(); now.setMinutes(now.getMinutes() - now.getTimezoneOffset()); return now.toISOString().slice(0, 10); };

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(sessionStorage.getItem("applyflow-token")));
  const [view, setView] = useState(window.location.pathname === "/profile" ? "profile" : "overview");
  const [apps, setApps] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: {}, responseRate: 0, followUps: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All applications");
  const [sort, setSort] = useState("newest");
  const searchInputRef = useRef(null);
  const [modal, setModal] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const navigate = useCallback((nextView) => {
    const nextPath = nextView === "profile" ? "/profile" : "/";
    if (window.location.pathname !== nextPath) window.history.pushState({}, "", nextPath);
    setView(nextView);
  }, []);

  useEffect(() => {
    if (!sessionStorage.getItem("applyflow-token")) return;
    api.me().then(setUser).catch(() => api.logout()).finally(() => setAuthLoading(false));
  }, []);
  useEffect(() => {
    const expireSession = () => {
      setUser(null); setApps([]); setStats({ total: 0, byStatus: {}, responseRate: 0, followUps: [] });
      setError(""); setToast(""); setModal(null); setMobileNav(false); navigate("overview"); setAuthLoading(false); setLoading(false);
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, expireSession);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, expireSession);
  }, [navigate]);
  useEffect(() => {
    const handleBack = () => setView(window.location.pathname === "/profile" ? "profile" : "overview");
    window.addEventListener("popstate", handleBack);
    return () => window.removeEventListener("popstate", handleBack);
  }, []);
  useEffect(() => {
    const focusSearch = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const refresh = useCallback(async () => {
    setError("");
    try {
      const [list, dashboard] = await Promise.all([api.list(), api.dashboard()]);
      setApps(list); setStats(dashboard);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 2800); return () => clearTimeout(timer); }, [toast]);

  const shownApps = useMemo(() => {
    let items = apps.filter((item) => {
      const matchesSearch = `${item.company} ${item.role}`.toLowerCase().includes(search.toLowerCase());
      return matchesSearch && (filter === "All applications" || item.status === filter);
    });
    items = [...items].sort((a, b) => sort === "oldest" ? new Date(a.applicationDate) - new Date(b.applicationDate) : new Date(b.applicationDate) - new Date(a.applicationDate));
    return items;
  }, [apps, search, filter, sort]);

  async function saveApplication(values) {
    if (modal?.application) await api.update(modal.application._id, values);
    else await api.create(values);
    await refresh(); setToast(modal?.application ? "Application updated" : "Application added to your tracker"); setModal(null);
  }
  async function deleteApplication(item) {
    if (!window.confirm(`Remove your ${item.role} application at ${item.company}?`)) return;
    try { await api.remove(item._id); await refresh(); setToast("Application removed"); }
    catch (err) { setToast(err.message); }
  }
  async function changeStatus(item, status) {
    try { await api.update(item._id, { status }); await refresh(); setToast(`Moved to ${status}`); }
    catch (err) { setToast(err.message); }
  }

  function signOut() { api.logout(); setUser(null); setApps([]); setStats({ total: 0, byStatus: {}, responseRate: 0, followUps: [] }); navigate("overview"); }

  if (authLoading) return <div className="auth-loading"><LoaderCircle className="spin"/> Checking your session…</div>;
  if (!user) return <AuthPage onAuth={(nextUser) => { setUser(nextUser); setLoading(true); refresh(); }}/ >;
  if (view === "profile") return <ProfilePage user={user} onBack={() => navigate("overview")}/>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19} strokeWidth={2.4}/></div><span>apply<span className="brand-light">flow</span></span><button className="icon-button sidebar-close" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="nav-link active" onClick={() => setMobileNav(false)}><LayoutDashboard size={18}/><span>Overview</span><span className="nav-count">{stats.total}</span></button>
      <button className="nav-link" onClick={() => { setMobileNav(false); setFilter("All applications"); document.querySelector("#applications")?.scrollIntoView({ behavior: "smooth" }); }}><BriefcaseBusiness size={18}/><span>Applications</span></button>
      <div className="side-divider"/><div className="workspace-label">YOUR PIPELINE</div>
      {STATUSES.slice(0, 5).map((status, i) => <button className="nav-link status-nav" key={status} onClick={() => { setMobileNav(false); setFilter(status); document.querySelector("#applications")?.scrollIntoView({ behavior: "smooth" }); }}><i style={{ "--status-color": COLORS[i] }}/><span>{status}</span><span className="nav-count">{stats.byStatus?.[status] || 0}</span></button>)}
      <div className="sidebar-spacer"/>
      <div className="sidebar-tip"><div className="tip-icon"><Target size={18}/></div><strong>Little steps add up.</strong><p>Keep showing up for your future self.</p><div className="tip-progress"><span style={{ width: `${Math.min(100, (stats.total / 20) * 100)}%` }}/></div><small>{stats.total} of 20 applications tracked</small></div>
      <button className="nav-link bottom-link" onClick={() => { setMobileNav(false); setFeedbackOpen(true); }}><CircleHelp size={17}/><span>Help & feedback</span></button>
      <button className="user-card user-card-button" onClick={() => navigate("profile")} aria-label="Open your profile"><div className="avatar user-avatar">{initials(user.name)}</div><div className="user-info"><strong>{user.name}</strong><span>View your profile</span></div><MoreHorizontal size={19}/></button><button className="nav-link signout-link" onClick={signOut}><LogOut size={16}/><span>Log out</span></button>
    </aside>
    {mobileNav && <button className="nav-backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}

    <main className="main-content">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="topbar-right"><div className="search-shortcut"><Command size={13}/> <span>K</span></div><span className="topbar-hint">Quick search</span><button className="top-avatar top-avatar-button" onClick={() => navigate("profile")} aria-label="Open profile">{initials(user.name)}</button></div></header>
      <div className="page-wrap">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR CAREER, IN FOCUS</div><h1>Good morning, {user.name.split(" ")[0]} <span className="wave">✳</span></h1><p className="welcome-copy">Every application is a step closer. Here's where you stand.</p></div><button className="primary-button" onClick={() => setModal({})}><Plus size={18}/> Add application</button></section>

        {error && <div className="error-banner"><span>{error}. Make sure the API is running and MongoDB is connected.</span><button className="text-button" onClick={refresh}>Try again</button></div>}

        <section className="stats-grid" aria-label="Application summary">
          <StatCard icon={<BriefcaseBusiness size={18}/>} tint="violet" label="Total applications" value={stats.total} detail={stats.total ? "Your search is moving" : "Your journey starts here"} trend={<TrendingUp size={14}/>}/>
          <StatCard icon={<Activity size={18}/>} tint="mint" label="In progress" value={(stats.byStatus?.Applied || 0) + (stats.byStatus?.Interviewing || 0)} detail={`${stats.byStatus?.Interviewing || 0} at interview stage`} trend={<span className="mini-dot"/>}/>
          <StatCard icon={<Target size={18}/>} tint="peach" label="Offers received" value={stats.byStatus?.Offer || 0} detail="Big things are possible" trend={<Sparkles size={14}/>}/>
          <StatCard icon={<TrendingUp size={18}/>} tint="blue" label="Response rate" value={`${stats.responseRate || 0}%`} detail="Beyond wishlist & applied" trend={<ArrowRight size={14}/>}/>
        </section>

        <section className="middle-grid">
          <div className="panel pipeline-panel"><div className="panel-heading"><div><h2>Your pipeline</h2><p>A snapshot of your search progress</p></div><button className="subtle-button" onClick={() => { setMobileNav(false); setFilter("All applications"); document.querySelector("#applications")?.scrollIntoView({ behavior: "smooth" }); }}>View all <ArrowRight size={14}/></button></div>
            <div className="pipeline-list">{STATUSES.slice(0, 5).map((status, index) => { const count = stats.byStatus?.[status] || 0; const width = stats.total ? Math.max(count ? 6 : 0, count / stats.total * 100) : 0; return <div className="pipeline-row" key={status}><span className="pipeline-name"><i style={{ "--status-color": COLORS[index] }}/>{status}</span><div className="pipeline-track"><span style={{ width: `${width}%`, background: COLORS[index] }}/></div><strong>{count}</strong></div>; })}</div>
          </div>
          <div className="panel followup-panel"><div className="panel-heading"><div><h2>Coming up</h2><p>Follow-ups to keep on your radar</p></div><div className="calendar-chip"><CalendarDays size={16}/></div></div>
            {stats.followUps?.length ? <div className="followup-list">{stats.followUps.slice(0, 3).map((item) => <div className="followup-item" key={item._id}><div className="followup-date"><strong>{new Date(item.followUpDate).getUTCDate()}</strong><span>{new Date(item.followUpDate).toLocaleDateString("en-US", { timeZone: "UTC", month: "short" })}</span></div><div className="followup-copy"><strong>{item.company}</strong><span>{item.role}</span></div><span className="followup-dot"/></div>)}</div> : <div className="followup-empty"><div className="empty-calendar"><Clock3 size={20}/></div><strong>Nothing slipping through</strong><span>Add follow-up dates to stay one step ahead.</span></div>}
          </div>
        </section>

        <section className="applications-section" id="applications"><div className="table-heading"><div><div className="title-with-count"><h2>Applications</h2><span className="count-pill">{shownApps.length}</span></div><p>All the opportunities you're working toward</p></div><button className="secondary-button" onClick={() => setModal({})}><Plus size={16}/> New application</button></div>
          <div className="table-toolbar"><div className="search-box"><Search size={17}/><input ref={searchInputRef} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search company or role..." aria-label="Search applications"/>{search && <button className="clear-search" onClick={() => setSearch("")} aria-label="Clear search"><X size={14}/></button>}</div><div className="toolbar-actions"><label className="select-wrap"><ListFilter size={15}/><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter by status"><option>All applications</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={14}/></label><button className="sort-button" onClick={() => setSort(sort === "newest" ? "oldest" : "newest")} title="Toggle sort order"><ArrowDownUp size={15}/><span>{sort === "newest" ? "Newest" : "Oldest"}</span></button></div></div>
          <div className="table-wrap"><table><thead><tr><th>COMPANY & ROLE</th><th>STATUS</th><th>APPLIED ON</th><th>FOLLOW-UP</th><th></th></tr></thead><tbody>
            {loading ? <tr><td colSpan="5"><div className="table-state"><LoaderCircle className="spin" size={21}/> Loading your applications…</div></td></tr> : shownApps.length === 0 ? <tr><td colSpan="5"><div className="table-state empty-state"><div className="empty-icon"><BriefcaseBusiness size={22}/></div><strong>{apps.length ? "No matches found" : "Your next opportunity starts here"}</strong><span>{apps.length ? "Try another search or filter." : "Add your first application to start building momentum."}</span>{!apps.length && <button className="primary-button small-button" onClick={() => setModal({})}><Plus size={16}/> Add first application</button>}</div></td></tr> : shownApps.map((item, index) => <ApplicationRow key={item._id} item={item} index={index} onEdit={() => setModal({ application: item })} onDelete={() => deleteApplication(item)} onStatus={changeStatus}/>)}
          </tbody></table></div><div className="table-footer"><span>Showing <strong>{shownApps.length}</strong> of <strong>{apps.length}</strong> applications</span><span className="footer-note"><span className="online-dot"/> Up to date</span></div>
        </section>
        <footer className="page-footer"><span>Made for the journey, not just the destination <span className="footer-star">✳</span></span><span>APPLYFLOW · YOUR CAREER COMPANION</span></footer>
      </div>
    </main>

    {modal && <ApplicationModal application={modal.application} onClose={() => setModal(null)} onSave={saveApplication}/>}
    {feedbackOpen && <FeedbackModal onClose={() => setFeedbackOpen(false)}/>}
    {toast && <div className="toast"><span className="toast-check"><Check size={15}/></span>{toast}</div>}
  </div>;
}

function StatCard({ icon, tint, label, value, detail, trend }) { return <article className="stat-card"><div className={`stat-icon ${tint}`}>{icon}</div><div className="stat-label">{label}<span className={`stat-trend ${tint}`}>{trend}</span></div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></article>; }

function ApplicationRow({ item, index, onEdit, onDelete, onStatus }) {
  const color = COLORS[Math.max(0, STATUSES.indexOf(item.status))];
  return <tr className="app-row" style={{ "--row-index": index }}><td><div className="company-cell"><div className="company-logo" style={{ "--logo-color": color }}>{initials(item.company)}</div><div className="company-meta"><strong>{item.company}</strong><span>{item.role}{item.jobUrl && <a href={item.jobUrl} target="_blank" rel="noreferrer" aria-label="Open job posting"> ↗</a>}</span></div></div></td><td><label className={`status-badge status-${item.status.toLowerCase()}`}><span/><select value={item.status} onChange={(event) => onStatus(item, event.target.value)} aria-label={`Change status for ${item.company}`}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={12}/></label></td><td className="date-cell">{dateLabel(item.applicationDate)}</td><td className="date-cell follow-date">{item.followUpDate ? <><CalendarDays size={13}/>{dateLabel(item.followUpDate)}</> : <span className="no-date">No date</span>}</td><td><div className="row-actions"><button className="row-action" onClick={onEdit} aria-label={`Edit ${item.company}`}><Settings2 size={15}/></button><button className="row-action delete-action" onClick={onDelete} aria-label={`Delete ${item.company}`}><Trash2 size={15}/></button></div></td></tr>;
}

function ApplicationModal({ application, onClose, onSave }) {
  const [form, setForm] = useState({ company: application?.company || "", role: application?.role || "", status: application?.status || "Applied", applicationDate: application?.applicationDate?.slice(0, 10) || localDateInput(), followUpDate: application?.followUpDate?.slice(0, 10) || "", jobUrl: application?.jobUrl || "", notes: application?.notes || "" });
  const [errors, setErrors] = useState({}); const [saving, setSaving] = useState(false);
  function update(key, value) { setForm((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: "" })); }
  async function submit(event) {
    event.preventDefault(); const next = {};
    if (!form.company.trim()) next.company = "Add the company name.";
    if (!form.role.trim()) next.role = "Add the role you're applying for.";
    if (form.jobUrl && !/^https?:\/\//.test(form.jobUrl)) next.jobUrl = "Include http:// or https://.";
    if (Object.keys(next).length) return setErrors(next);
    setSaving(true); try { await onSave({ ...form, company: form.company.trim(), role: form.role.trim(), followUpDate: form.followUpDate || null, applicationDate: form.applicationDate || null }); } catch (err) { setErrors(err.fields || { form: err.message }); } finally { setSaving(false); }
  }
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-head"><div><div className="modal-kicker"><Sparkles size={14}/> MAKE YOUR NEXT MOVE</div><h2 id="modal-title">{application ? "Edit application" : "Add an application"}</h2><p>Keep the details handy. You've got this.</p></div><button className="icon-button modal-close" onClick={onClose} aria-label="Close"><X size={19}/></button></div>
    <form onSubmit={submit} noValidate><div className="form-grid"><label className="field"><span>Company <b>*</b></span><input autoFocus maxLength="100" value={form.company} onChange={(e) => update("company", e.target.value)} placeholder="e.g. Figma"/>{errors.company && <small>{errors.company}</small>}</label><label className="field"><span>Job title <b>*</b></span><input maxLength="120" value={form.role} onChange={(e) => update("role", e.target.value)} placeholder="e.g. Product Designer"/>{errors.role && <small>{errors.role}</small>}</label><label className="field"><span>Status</span><select value={form.status} onChange={(e) => update("status", e.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label><label className="field"><span>Applied on</span><input type="date" value={form.applicationDate} onChange={(e) => update("applicationDate", e.target.value)}/></label><label className="field"><span>Follow-up date</span><input type="date" value={form.followUpDate} onChange={(e) => update("followUpDate", e.target.value)}/></label><label className="field"><span>Job posting URL</span><input type="url" value={form.jobUrl} onChange={(e) => update("jobUrl", e.target.value)} placeholder="https://..."/>{errors.jobUrl && <small>{errors.jobUrl}</small>}</label><label className="field full-field"><span>Notes <em>Optional</em></span><textarea rows="3" maxLength="3000" value={form.notes} onChange={(e) => update("notes", e.target.value)} placeholder="Interview details, contacts, or anything you want to remember..."/></label></div>{errors.form && <div className="form-error">{errors.form}</div>}<div className="modal-actions"><button type="button" className="cancel-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? <LoaderCircle className="spin" size={17}/> : <Plus size={17}/>} {saving ? "Saving…" : application ? "Save changes" : "Add application"}</button></div></form>
    </section></div>;
}

function FeedbackModal({ onClose }) {
  const [category, setCategory] = useState("Idea");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copyState, setCopyState] = useState("");
  const [error, setError] = useState("");
  const feedbackText = `ApplyFlow feedback — ${category}\n\n${message.trim()}`;

  function submit(event) {
    event.preventDefault();
    if (!message.trim()) return setError("Write a short message before continuing.");
    if (message.trim().length > 2000) return setError("Keep your message to 2,000 characters or fewer.");
    setError("");
    setSubmitted(true);
  }

  async function copyFeedback() {
    try {
      await navigator.clipboard.writeText(feedbackText);
      setCopyState("Copied. You can paste this wherever you choose to share it.");
    } catch {
      setCopyState("Copy was unavailable in this browser. Select the text above to copy it manually.");
    }
  }

  return <div className="modal-backdrop feedback-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="feedback-modal" role="dialog" aria-modal="true" aria-labelledby="feedback-title"><div className="modal-head"><div><div className="modal-kicker"><CircleHelp size={14}/> HELP & FEEDBACK</div><h2 id="feedback-title">{submitted ? "Feedback is ready" : "Share your feedback"}</h2><p>{submitted ? "This stays on this page until you close it." : "Tell us what would make ApplyFlow more useful."}</p></div><button className="icon-button modal-close" onClick={onClose} aria-label="Close feedback"><X size={19}/></button></div>
    {submitted ? <div className="feedback-confirmation"><p>Your feedback has <strong>not been sent or saved</strong>; this project has no feedback service configured. You can copy the text and share it yourself.</p><label className="field"><span>Feedback text</span><textarea rows="6" readOnly value={feedbackText} onFocus={(event) => event.target.select()}/></label>{copyState && <p className="feedback-copy-state" role="status">{copyState}</p>}<div className="modal-actions"><button className="cancel-button" onClick={onClose}>Close</button><button className="primary-button" onClick={copyFeedback}>Copy feedback</button></div></div> : <form onSubmit={submit} noValidate><div className="feedback-fields"><label className="field"><span>Category</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option>Idea</option><option>Problem</option><option>Question</option><option>Other</option></select></label><label className="field"><span>Message <b>*</b></span><textarea rows="5" maxLength="2000" value={message} onChange={(event) => { setMessage(event.target.value); setError(""); }} placeholder="Describe your idea, problem, or question…"/><small className="feedback-count">{message.length}/2000</small></label><p className="feedback-notice">This is a local-only form. Submitting prepares your feedback here; it does not contact the project owner.</p>{error && <div className="form-error" role="alert">{error}</div>}</div><div className="modal-actions"><button type="button" className="cancel-button" onClick={onClose}>Cancel</button><button className="primary-button">Prepare feedback</button></div></form>}
  </section></div>;
}

export default App;
