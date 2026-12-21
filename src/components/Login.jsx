import { useState } from "react";
import { ShieldCheck, UserRound, Palette, Eye, EyeOff, ArrowRight, LockKeyhole } from "lucide-react";

const roles = [
  { id: "owner", title: "Owner / Admin", subtitle: "Full studio access", icon: ShieldCheck },
  { id: "designer", title: "Designer", subtitle: "Assigned work and artwork", icon: Palette },
  { id: "client", title: "Client", subtitle: "Your projects and approvals", icon: UserRound },
];

export default function Login({ onLogin }) {
  const [role, setRole] = useState("owner");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Enter your email and password to continue.");
      return;
    }
    setError("");
    onLogin({ email: email.trim(), role });
  }

  return <main className="sds-login-screen">
    <section className="sds-login-visual">
      <div className="sds-login-brand"><img src="/sds-logo.webp" alt="Shelvin Design Studio"/><div><strong>SDS COMMAND CENTER</strong><span>DESIGN STUDIO WORKSPACE</span></div></div>
      <div className="sds-login-message"><span className="sds-login-kicker">ONE STUDIO. ONE WORKSPACE.</span><h1>Good work deserves<br/><em>great organisation.</em></h1><p>Projects, people, artwork and studio finances — managed in one secure workspace.</p></div>
      <div className="sds-login-visual-foot">SHELVIN DESIGN STUDIO <span>·</span> COMMAND CENTER</div>
    </section>
    <section className="sds-login-panel">
      <div className="sds-login-card">
        <div className="sds-login-mobile-brand"><img src="/sds-logo.webp" alt="SDS logo"/><strong>SDS COMMAND CENTER</strong></div>
        <span className="sds-login-kicker">WELCOME BACK</span>
        <h2>Sign in to your workspace</h2>
        <p className="sds-login-intro">Choose your account type and enter your sign-in details.</p>
        <div className="sds-role-picker">{roles.map(item=>{const Icon=item.icon;return <button type="button" key={item.id} className={role===item.id?"selected":""} onClick={()=>setRole(item.id)}><Icon size={17}/><span><strong>{item.title}</strong><small>{item.subtitle}</small></span></button>;})}</div>
        <form onSubmit={submit} className="sds-login-form">
          <label>Email address<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@company.com" required/></label>
          <label>Password<div className="sds-password-wrap"><input type={showPassword?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required/><button type="button" aria-label="Show password" onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
          {error&&<div className="sds-login-error">{error}</div>}
          <button className="sds-login-submit" type="submit">Sign in <ArrowRight size={17}/></button>
        </form>
        <div className="sds-login-security"><LockKeyhole size={14}/> Account access is intended for authorised studio members and clients.</div>
        <div className="sds-login-demo">FRONTEND PREVIEW · SECURE ACCOUNT VERIFICATION NOT CONNECTED</div>
      </div>
    </section>
  </main>;
}
