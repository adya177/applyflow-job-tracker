import { useState } from "react";
import { ArrowRight, BriefcaseBusiness, Check, Eye, EyeOff, GraduationCap, LockKeyhole, Sparkles } from "lucide-react";
import { api } from "./api.js";

const emptySignup = { name: "", username: "", email: "", password: "", college: "", skills: "", cgpa: "", linkedinUrl: "" };

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(emptySignup);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const signup = mode === "signup";
  function switchMode(next) { setMode(next); setErrors({}); setNotice(""); }
  function update(key, value) { setForm((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: "", form: "" })); }
  async function submit(event) {
    event.preventDefault(); setErrors({}); setNotice(""); setBusy(true);
    try {
      if (signup) {
        const skills = form.skills.split(",").map((skill) => skill.trim()).filter(Boolean);
        const user = await api.signup({ ...form, skills, cgpa: Number(form.cgpa) }); onAuth(user);
      } else { const user = await api.login({ username: form.username, password: form.password }); onAuth(user); }
    } catch (error) {
      if (error.fields) setErrors(error.fields); else setErrors({ form: error.message });
    } finally { setBusy(false); }
  }
  return <main className="auth-shell"><section className="auth-visual"><div className="auth-orb orb-one"/><div className="auth-orb orb-two"/><div className="auth-brand"><span className="auth-brand-mark"><Sparkles size={19}/></span>apply<span>flow</span></div><div className="auth-visual-content"><div className="auth-pill"><span/> YOUR NEXT CHAPTER STARTS HERE</div><h1>Your career story<br/>is <em>still unfolding.</em></h1><p>Keep every application, interview, and big possibility in one thoughtful space.</p><div className="auth-preview"><div className="preview-top"><div><span className="preview-label">YOUR MOMENTUM</span><strong>Small steps. Big future.</strong></div><div className="preview-spark"><Sparkles size={18}/></div></div><div className="preview-stats"><div><strong>12</strong><span>Applications</span></div><div className="preview-separator"/><div><strong>04</strong><span>Interviews</span></div><div className="preview-separator"/><div><strong>01</strong><span>Offer</span></div></div><div className="preview-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="preview-caption"><span>YOUR SEARCH, AT YOUR PACE</span><span>✳</span></div></div></div><div className="auth-visual-foot"><span>Made for the journey, not just the destination.</span><span>✳</span></div></section>
    <section className="auth-form-side"><div className="auth-form-wrap"><div className="mobile-auth-brand"><span className="auth-brand-mark"><Sparkles size={17}/></span>apply<span>flow</span></div><div className="auth-heading"><div className="auth-heading-icon">{signup ? <GraduationCap size={20}/> : <BriefcaseBusiness size={20}/>}</div><h2>{signup ? "Create your account" : "Welcome back"}</h2><p>{signup ? "Build your profile and keep your search moving." : "Pick up where your next opportunity begins."}</p></div>
      <div className="auth-tabs"><button className={!signup ? "selected" : ""} onClick={() => switchMode("login")}>Log in</button><button className={signup ? "selected" : ""} onClick={() => switchMode("signup")}>Create account</button></div>
      <form className="auth-form" onSubmit={submit} noValidate>
        {signup && <label className="auth-field"><span>Full name</span><input autoComplete="name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your name"/>{errors.name && <small>{errors.name}</small>}</label>}
        <label className="auth-field"><span>Username</span><input autoComplete="username" value={form.username} onChange={(e) => update("username", e.target.value)} placeholder="e.g. alex_morgan"/>{errors.username && <small>{errors.username}</small>}</label>
        {signup && <label className="auth-field"><span>Email address</span><input type="email" autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com"/>{errors.email && <small>{errors.email}</small>}</label>}
        <label className="auth-field"><span>Password</span><div className="password-wrap"><LockKeyhole size={15}/><input type={showPassword ? "text" : "password"} autoComplete={signup ? "new-password" : "current-password"} value={form.password} onChange={(e) => update("password", e.target.value)} placeholder={signup ? "At least 8 characters" : "Enter your password"}/><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div>{errors.password && <small>{errors.password}</small>}</label>
        {signup && <>
          <label className="auth-field"><span>College / University</span><input value={form.college} onChange={(e) => update("college", e.target.value)} placeholder="Your institution"/>{errors.college && <small>{errors.college}</small>}</label>
          <div className="auth-two-col"><label className="auth-field"><span>CGPA <i>out of 10</i></span><input type="number" min="0" max="10" step="0.01" value={form.cgpa} onChange={(e) => update("cgpa", e.target.value)} placeholder="8.5"/>{errors.cgpa && <small>{errors.cgpa}</small>}</label><label className="auth-field"><span>LinkedIn URL</span><input value={form.linkedinUrl} onChange={(e) => update("linkedinUrl", e.target.value)} placeholder="https://linkedin.com/in/..."/>{errors.linkedinUrl && <small>{errors.linkedinUrl}</small>}</label></div>
          <label className="auth-field"><span>Skills <i>comma separated</i></span><input value={form.skills} onChange={(e) => update("skills", e.target.value)} placeholder="React, Python, UI Design"/>{errors.skills && <small>{errors.skills}</small>}</label>
        </>}
        {errors.form && <div className="auth-error">{errors.form}</div>}{notice && <div className="auth-success"><Check size={14}/>{notice}</div>}
        <button className="auth-submit" disabled={busy}>{busy ? "Please wait…" : signup ? "Create my account" : "Log in to ApplyFlow"}<ArrowRight size={16}/></button>
      </form><p className="auth-switch">{signup ? "Already have an account?" : "New to ApplyFlow?"} <button onClick={() => switchMode(signup ? "login" : "signup")}>{signup ? "Log in" : "Create an account"}</button></p><div className="auth-security"><LockKeyhole size={12}/> Your profile and applications stay private to your account.</div></div><div className="auth-copyright">APPLYFLOW <span>·</span> YOUR CAREER COMPANION</div></section></main>;
}
