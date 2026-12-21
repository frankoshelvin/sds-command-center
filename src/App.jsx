import { useMemo, useState } from "react";
import {
  Search, Bell, Plus, ArrowUpRight, ArrowRight, Clock3, CheckCircle2,
  CircleAlert, Layers3, FolderKanban, IndianRupee, Users, MoreHorizontal,
  CalendarDays, Sparkles, ChevronDown, TrendingUp, BriefcaseBusiness,
  ClipboardList, FileImage, Wallet, UserRoundCog, ChartNoAxesCombined,
  Settings2, MessageCircle, Filter, Download, CircleHelp, X, Menu,
} from "lucide-react";
import "./App.css";
import Sidebar from "./components/Sidebar";
import Login from "./components/Login";
import Projects from "./pages/Projects";
import Finance from "./pages/Finance";
import EmployeeManagement from "./pages/EmployeeManagement";

const projectData = [
  { name: "Gateway Brand", client: "Gateway International", type: "Branding & Packaging", status: "In Progress", progress: 68, date: "08 Dec 2026", color: "burgundy" },
  { name: "Elpaicio Luxury Villas", client: "Elanza Developers", type: "Brochure Design", status: "Client Review", progress: 88, date: "09 Dec 2026", color: "purple" },
  { name: "Venthan IAS Academy", client: "Venthan Academy", type: "Social Media Design", status: "In Progress", progress: 42, date: "11 Dec 2026", color: "blue" },
  { name: "A2 Mobiles", client: "A2 Mobiles", type: "Promotional Design", status: "Revision", progress: 55, date: "12 Dec 2026", color: "orange" },
];
const tasks = [
  { title: "Gateway Brand — Packaging artwork", person: "Designer 01", due: "Today", priority: "High" },
  { title: "Elpaicio — Brochure corrections", person: "Designer 02", due: "Today", priority: "Medium" },
  { title: "Venthan IAS — Social media set", person: "Designer 03", due: "Tomorrow", priority: "Medium" },
];
const moduleInfo = {
  Tasks: { eyebrow: "WORK MANAGEMENT", title: "Tasks & deadlines", desc: "Plan daily design work, assign owners and keep deadlines visible.", icon: ClipboardList, stats: [["Open tasks", "28"], ["Due today", "08"], ["Overdue", "02"], ["Completed this week", "34"]], rows: [["Gateway Brand — Packaging artwork", "Gateway Brand", "Designer 01", "Today", "High"], ["Elpaicio — Brochure corrections", "Elpaicio Luxury Villas", "Designer 02", "Today", "Medium"], ["Venthan IAS — Social media set", "Venthan IAS Academy", "Designer 03", "Tomorrow", "Medium"], ["A2 Mobiles — Offer creative revisions", "A2 Mobiles", "Designer 01", "12 Dec", "High"]] },
  Production: { eyebrow: "STUDIO WORKFLOW", title: "Production overview", desc: "Move each project through design, quality check, client review and delivery.", icon: Layers3, stats: [["Design in progress", "06"], ["Quality check", "03"], ["With client", "04"], ["Revision requested", "02"]], rows: [["Gateway Brand", "Design In Progress", "Designer 01", "08 Dec", "On track"], ["Elpaicio Luxury Villas", "Sent to Client", "Designer 02", "09 Dec", "Awaiting feedback"], ["Venthan IAS Academy", "Design In Progress", "Designer 03", "11 Dec", "On track"], ["A2 Mobiles", "Revision Requested", "Designer 01", "12 Dec", "Needs attention"]] },
  Clients: { eyebrow: "RELATIONSHIP DIRECTORY", title: "Clients", desc: "Keep client contacts and their design project history organised.", icon: Users, stats: [["Client records", "36"], ["Active clients", "18"], ["Projects this month", "12"], ["Awaiting approval", "04"]], rows: [["Gateway International", "Gateway Brand", "+91 98765 43210", "Active", "06 Dec"], ["Elanza Developers", "Elpaicio Luxury Villas", "+91 98765 43211", "Active", "05 Dec"], ["Venthan Academy", "Venthan IAS Academy", "+91 98765 43212", "Active", "04 Dec"], ["A2 Mobiles", "A2 Mobiles", "+91 98765 43213", "Active", "03 Dec"]] },
  "Files & Artwork": { eyebrow: "CREATIVE LIBRARY", title: "Files & artwork", desc: "Organise project references, previews, revision files and approved final artwork.", icon: FileImage, stats: [["Project files", "124"], ["Client references", "38"], ["Awaiting review", "06"], ["Approved artwork", "42"]], rows: [["Gateway packaging — Preview v03", "Gateway Brand", "PNG · 8.4 MB", "Client review", "06 Dec"], ["Elpaicio brochure — Cover", "Elpaicio Luxury Villas", "PDF · 12.1 MB", "Approved", "05 Dec"], ["Venthan IAS — December set", "Venthan IAS Academy", "ZIP · 24 MB", "Working file", "04 Dec"], ["A2 Mobiles — Sunday sale", "A2 Mobiles", "JPG · 4.2 MB", "Revision", "03 Dec"]] },
  Finance: { eyebrow: "DESIGN SERVICE ACCOUNTS", title: "Finance", desc: "Track agreed design fees, advances, balances and payment history. Printing costs are excluded.", icon: Wallet, stats: [["Design fees", "₹2,48,000"], ["Received", "₹1,63,500"], ["Balance due", "₹84,500"], ["Part-paid projects", "07"]], rows: [["Gateway Brand", "₹25,000", "₹10,000", "₹15,000", "Partially paid"], ["Elpaicio Luxury Villas", "₹18,000", "₹18,000", "₹0", "Paid"], ["Venthan IAS Academy", "₹12,000", "₹5,000", "₹7,000", "Partially paid"], ["A2 Mobiles", "₹8,000", "₹3,000", "₹5,000", "Partially paid"]] },
  Team: { eyebrow: "PEOPLE & ACCESS", title: "Team", desc: "Coordinate studio responsibilities, assignments and account access.", icon: UserRoundCog, stats: [["Team members", "04"], ["Assigned today", "18"], ["Available", "03"], ["Needs assignment", "02"]], rows: [["Designer 01", "Graphic Designer", "06 tasks", "Available", "View profile"], ["Designer 02", "Graphic Designer", "04 tasks", "Available", "View profile"], ["Designer 03", "Graphic Designer", "05 tasks", "Busy", "View profile"], ["Designer 04", "Graphic Designer", "03 tasks", "Available", "View profile"]] },
  Reports: { eyebrow: "STUDIO INSIGHTS", title: "Reports & analytics", desc: "Review project delivery, team workload and design-service collections.", icon: ChartNoAxesCombined, stats: [["Projects completed", "24"], ["On-time delivery", "92%"], ["Collected this month", "₹1.2L"], ["Active workload", "12"]], rows: [["Project delivery report", "Projects", "December 2026", "Ready to view", "Open"], ["Design fee collection", "Finance", "December 2026", "Ready to view", "Open"], ["Designer workload", "Team", "This week", "Ready to view", "Open"], ["Client approval summary", "Production", "December 2026", "Ready to view", "Open"]] },
  Settings: { eyebrow: "SYSTEM CONFIGURATION", title: "Settings", desc: "Manage studio preferences, user roles and workspace configuration.", icon: Settings2, stats: [["Workspace", "SDS"], ["User roles", "06"], ["Team accounts", "04"], ["Client portal", "Planned"]], rows: [["Workspace profile", "Studio name, logo and contact details", "Owner", "Available", "Configure"], ["User access", "Roles and permissions", "Owner", "Available", "Configure"], ["Notifications", "Task and approval alerts", "Owner", "Available", "Configure"], ["Client portal", "Client access and approvals", "Owner", "Planned", "Configure"]] },
};

function StatCard({ icon: Icon, label, value, note, tone = "wine" }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}><Icon size={19} /></div></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>;
}
function StatusPill({ status }) {
  const key = String(status).toLowerCase().replaceAll(" ", "-");
  return <span className={`status-pill ${key}`}>{status}</span>;
}
function Dashboard({ setActivePage }) {
  return <div className="page-content">
    <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={14} /> STUDIO OVERVIEW</div><h1>Good morning, Studio Owner</h1><p>Here’s what’s happening across your design studio.</p></div><button className="primary-button" onClick={() => setActivePage("Projects")}><Plus size={17} /> New Project</button></div>
    <div className="stats-grid">
      <StatCard icon={FolderKanban} label="Active Projects" value="12" note="4 projects due this week" tone="wine" />
      <StatCard icon={Clock3} label="Pending Tasks" value="28" note="8 tasks need attention" tone="blue" />
      <StatCard icon={Users} label="Active Clients" value="18" note="Across current projects" tone="violet" />
      <StatCard icon={IndianRupee} label="Balance to Collect" value="₹84,500" note="Across 7 projects" tone="orange" />
    </div>
    <div className="dashboard-grid">
      <section className="panel projects-panel"><div className="panel-heading"><div><h2>Recent Projects</h2><p>Track the studio’s active design work</p></div><button className="text-button" onClick={() => setActivePage("Projects")}>View all <ArrowRight size={15} /></button></div>
        <div className="project-list">{projectData.map((p) => <div className="project-row" key={p.name}><div className={`project-mark ${p.color}`}>{p.name.slice(0,1)}</div><div className="project-main"><strong>{p.name}</strong><span>{p.client} · {p.type}</span></div><div className="project-progress"><div className="progress-label"><span>{p.progress}%</span></div><div className="progress-track"><div style={{ width: `${p.progress}%` }} /></div></div><StatusPill status={p.status} /><span className="project-date">{p.date}</span><button className="icon-button" aria-label={`More options for ${p.name}`}><MoreHorizontal size={18} /></button></div>)}</div>
      </section>
      <section className="panel tasks-panel"><div className="panel-heading"><div><h2>Priority Tasks</h2><p>Work that needs attention</p></div><button className="icon-button" aria-label="Task options"><MoreHorizontal size={19} /></button></div><div className="task-list">{tasks.map((task) => <div className="task-item" key={task.title}><div className="task-check"><span /></div><div className="task-copy"><strong>{task.title}</strong><span>{task.person}</span><div className="task-meta"><span><CalendarDays size={12} /> {task.due}</span><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span></div></div></div>)}</div><button className="panel-footer-button" onClick={() => setActivePage("Tasks")}>View all tasks <ArrowRight size={15} /></button></section>
    </div>
    <section className="production-banner"><div className="banner-symbol"><Layers3 size={24} /></div><div><strong>Keep every design moving forward</strong><span>Follow the workflow from design in progress to quality check, client approval and final delivery.</span></div><button onClick={() => setActivePage("Production")}>Open Production <ArrowUpRight size={16} /></button></section>
    <div className="dashboard-footnote"><CircleAlert size={14} /> Preview workspace — figures and example records are sample data until cloud services are connected.</div>
  </div>;
}

function WorkspacePage({ title }) {
  const data = moduleInfo[title];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All records");
  const [notice, setNotice] = useState("");
  const Icon = data.icon;
  const rows = useMemo(() => data.rows.filter((r) => r.join(" ").toLowerCase().includes(query.toLowerCase())), [data.rows, query]);
  const headers = title === "Tasks" ? ["TASK", "PROJECT", "ASSIGNEE", "DUE DATE", "PRIORITY"] :
    title === "Production" ? ["PROJECT", "CURRENT STAGE", "DESIGNER", "DEADLINE", "STATUS"] :
    title === "Clients" ? ["CLIENT", "CURRENT PROJECT", "CONTACT", "RELATIONSHIP", "UPDATED"] :
    title === "Files & Artwork" ? ["FILE", "PROJECT", "FORMAT / SIZE", "FILE STATUS", "UPDATED"] :
    title === "Finance" ? ["PROJECT", "DESIGN FEE", "RECEIVED", "BALANCE", "PAYMENT STATUS"] :
    title === "Team" ? ["TEAM MEMBER", "ROLE", "WORKLOAD", "AVAILABILITY", "PROFILE"] :
    title === "Reports" ? ["REPORT", "CATEGORY", "PERIOD", "STATUS", "ACTION"] : ["SETTING", "DESCRIPTION", "ACCESS", "STATUS", "ACTION"];
  return <div className="page-content module-page">
    <div className="welcome-row"><div><div className="eyebrow"><Icon size={14} /> {data.eyebrow}</div><h1>{data.title}</h1><p>{data.desc}</p></div><button className="primary-button" onClick={() => setNotice(`${title}: this action will be enabled when the cloud workspace is connected.`)}><Plus size={17} /> {title === "Clients" ? "Add Client" : title === "Tasks" ? "Create Task" : title === "Files & Artwork" ? "Upload Artwork" : title === "Team" ? "Add Member" : title === "Reports" ? "Generate Report" : title === "Settings" ? "Workspace Settings" : title === "Finance" ? "Record Payment" : "New Workflow"}</button></div>
    <div className="stats-grid module-stats">{data.stats.map(([label, value], i) => <StatCard key={label} icon={[Icon, TrendingUp, CheckCircle2, Clock3][i]} label={label} value={value} note="Preview figure" tone={["wine", "blue", "violet", "orange"][i]} />)}</div>
    {notice && <div className="inline-notice"><CircleHelp size={16} /> {notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    <section className="panel module-table-panel"><div className="module-toolbar"><div><h2>{title === "Finance" ? "Project payment overview" : title === "Files & Artwork" ? "Recent project files" : title === "Reports" ? "Available reports" : title === "Settings" ? "Workspace configuration" : `Recent ${title.toLowerCase()}`}</h2><p>Example records for the interface preview</p></div><div className="module-tools"><div className="search-box"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`} /></div><button className="secondary-button compact-button" onClick={() => setNotice("Filters will be connected to saved workspace data in the cloud build.")}><Filter size={15} /> Filter</button></div></div>
      <div className="table-scroll"><table className="projects-table module-table"><thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={`${r[0]}-${i}`}>{r.map((cell, j) => <td key={j}>{j === r.length - 1 && ["Tasks", "Production", "Clients", "Files & Artwork", "Finance"].includes(title) ? <StatusPill status={cell} /> : cell}</td>)}</tr>)}{rows.length === 0 && <tr><td colSpan={headers.length} className="empty-table">No matching records.</td></tr>}</tbody></table></div>
      <div className="table-bottom"><span>Showing {rows.length} example records</span><span>Sample interface data · Not connected to live cloud records</span></div>
    </section>
    {title === "Clients" && <div className="module-note"><MessageCircle size={16} /> WhatsApp remains the direct communication channel between designers and clients. Important project feedback and approvals can be recorded in the project workspace.</div>}
    {title === "Finance" && <div className="module-note"><IndianRupee size={16} /> Finance is limited to design-service fees, advances, balances, additional design charges and payment history. Printing and press operating costs are excluded.</div>}
  </div>;
}


function RoleHome({ user, setActivePage }) {
  const isDesigner = user.role === "designer";
  const firstName = user.email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  if (isDesigner) return <div className="page-content role-home">
    <div className="welcome-row"><div><div className="eyebrow"><ClipboardList size={14}/> DESIGNER WORKSPACE</div><h1>Welcome, {firstName}</h1><p>Your personal design work, deadlines and project updates.</p></div></div>
    <div className="stats-grid">
      <StatCard icon={FolderKanban} label="My assigned projects" value="—" note="Awaiting account assignment" tone="wine"/>
      <StatCard icon={Clock3} label="My pending tasks" value="—" note="Tasks will appear when linked" tone="blue"/>
      <StatCard icon={CheckCircle2} label="Completed this week" value="—" note="No live task data connected" tone="violet"/>
      <StatCard icon={CalendarDays} label="Upcoming deadlines" value="—" note="No live deadline data connected" tone="orange"/>
    </div>
    <section className="panel role-panel"><div className="panel-heading"><div><h2>My design assignments</h2><p>Only projects assigned to your designer account should appear here.</p></div></div><div className="role-empty"><FolderKanban size={28}/><strong>Your designer account is not linked to a team record yet.</strong><span>Ask the Studio Owner to create your staff profile and assign projects. Your assigned artwork, task deadlines, feedback and revision history will appear here after account linking.</span></div></section>
    <section className="panel role-panel"><div className="panel-heading"><div><h2>My task list</h2><p>Work assigned to your account.</p></div></div><div className="role-empty compact"><ClipboardList size={24}/><strong>No linked tasks yet</strong><span>Tasks will appear here once the studio connects your account.</span></div></section>
  </div>;
  return <div className="page-content role-home">
    <div className="welcome-row"><div><div className="eyebrow"><Users size={14}/> CLIENT PORTAL</div><h1>Welcome to your project portal</h1><p>View your design projects, artwork, feedback and payment updates.</p></div></div>
    <div className="stats-grid">
      <StatCard icon={FolderKanban} label="My projects" value="—" note="Client account not linked" tone="wine"/>
      <StatCard icon={FileImage} label="Artwork for review" value="—" note="No linked files available" tone="blue"/>
      <StatCard icon={MessageCircle} label="Revision requests" value="—" note="No linked project history" tone="violet"/>
      <StatCard icon={Wallet} label="Payment balance" value="—" note="No linked billing record" tone="orange"/>
    </div>
    <section className="panel role-panel"><div className="panel-heading"><div><h2>Your projects</h2><p>Only projects connected to your client account will be shown.</p></div></div><div className="role-empty"><FolderKanban size={28}/><strong>Your client account has not been linked to a client record yet.</strong><span>Please contact Shelvin Design Studio to connect your login to your client profile. Your project details, previews, revision requests, approvals, invoices and final artwork will appear here once linked.</span></div></section>
    <section className="panel role-panel"><div className="panel-heading"><div><h2>Need an update?</h2><p>WhatsApp remains the studio's direct communication channel.</p></div></div><div className="role-empty compact"><MessageCircle size={24}/><strong>Contact your designer through WhatsApp</strong><span>Once your client record is connected, the portal can show the correct studio contact details.</span></div></section>
  </div>;
}

export default function App() {
  const [sessionUser, setSessionUser] = useState(null);
  const [activePage, setActivePage] = useState("Dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const pageTitles = ["Dashboard", "Projects", ...Object.keys(moduleInfo)];
  if (!sessionUser) return <Login onLogin={setSessionUser} />;
  const roleLabel = sessionUser.role === "owner" ? "Super Administrator" : sessionUser.role === "designer" ? "Designer" : "Client";
  const displayName = sessionUser.email.split("@")[0].replace(/[._-]/g, " ").replace(/\\b\\w/g, c => c.toUpperCase());
  const rolePages = sessionUser.role === "owner"
    ? ["Dashboard", "Projects", "Tasks", "Production", "Clients", "Files & Artwork", "Finance", "Team", "Reports", "Settings"]
    : sessionUser.role === "designer"
      ? ["My Work", "My Tasks", "Files & Artwork"]
      : ["My Projects", "Artwork & Approvals", "Payments"];
  const safePage = rolePages.includes(activePage) ? activePage : rolePages[0];
  if (safePage !== activePage) setActivePage(safePage);
  return <div className="app-shell">
    <Sidebar activePage={safePage} setActivePage={setActivePage} collapsed={collapsed} setCollapsed={setCollapsed} userRole={sessionUser.role} />
    <main className="main-area"><header className="topbar"><div className="breadcrumb"><span className="breadcrumb-home">SDS</span><span>/</span><strong>{activePage}</strong><span className="preview-chip">PREVIEW</span></div><div className="topbar-actions"><div className="topbar-date"><CalendarDays size={15} /> Sunday, 06 December 2026</div>{searchOpen && <div className="top-search"><Search size={16} /><input autoFocus value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search workspace..." /><button onClick={() => { setSearchOpen(false); setSearchText(""); }}><X size={15} /></button></div>}<button className={`top-icon ${searchOpen ? "selected" : ""}`} aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><Search size={19} /></button><div className="notification-wrap"><button className="top-icon notification-button" aria-label="Notifications" onClick={() => setNotificationsOpen(!notificationsOpen)}><Bell size={19} /><i /></button>{notificationsOpen && <div className="notification-popover"><strong>Notifications</strong><p><span className="notification-dot" /> 2 tasks are due today</p><p><span className="notification-dot" /> 1 project is awaiting client feedback</p><button onClick={() => setNotificationsOpen(false)}>Close</button></div>}</div><div className="top-divider" /><div className="top-user"><div className="profile-avatar">{displayName.slice(0,2).toUpperCase()}</div><div><strong>{displayName}</strong><span>{roleLabel}</span></div><button className="sds-signout" onClick={() => { setSessionUser(null); setActivePage("Dashboard"); }}>Sign out</button></div></div></header>
      {sessionUser.role !== "owner"
        ? <><RoleHome user={sessionUser} setActivePage={setActivePage} />{sessionUser.role === "designer" && <EmployeeManagement currentUser={sessionUser} />}</>
        : safePage === "Dashboard" ? <Dashboard setActivePage={setActivePage} /> : safePage === "Projects" ? <Projects /> : safePage === "Finance" ? <Finance /> : safePage === "Team" ? <EmployeeManagement currentUser={sessionUser} /> : moduleInfo[safePage] ? <WorkspacePage title={safePage} /> : <Dashboard setActivePage={setActivePage} />}
    </main>
  </div>;
}
