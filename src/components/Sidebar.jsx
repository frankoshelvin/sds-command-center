import {
  LayoutDashboard, FolderKanban, ClipboardList, Layers3, Users, Images,
  Wallet, UserRoundCog, ChartNoAxesCombined, Settings, PanelLeftClose,
  PanelLeftOpen, LifeBuoy, ChevronRight,
} from "lucide-react";

const ownerNavigation = [
  { section: "WORKSPACE" },
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Projects", icon: FolderKanban, count: "12" },
  { label: "Tasks", icon: ClipboardList, count: "08" },
  { label: "Production", icon: Layers3 },
  { section: "MANAGEMENT" },
  { label: "Clients", icon: Users },
  { label: "Files & Artwork", icon: Images },
  { label: "Finance", icon: Wallet },
  { label: "Team", icon: UserRoundCog },
  { label: "Reports", icon: ChartNoAxesCombined },
  { section: "SYSTEM" },
  { label: "Settings", icon: Settings },
];
const roleNavigation = {
  designer: [
    { section: "MY WORKSPACE" },
    { label: "My Work", icon: FolderKanban },
    { label: "My Tasks", icon: ClipboardList },
    { section: "MY FILES" },
    { label: "Files & Artwork", icon: Images },
  ],
  client: [
    { section: "CLIENT PORTAL" },
    { label: "My Projects", icon: FolderKanban },
    { label: "Artwork & Approvals", icon: Images },
    { label: "Payments", icon: Wallet },
  ],
};

export default function Sidebar({ activePage, setActivePage, collapsed, setCollapsed, userRole = "owner" }) {
  const navigation = userRole === "owner" ? ownerNavigation : roleNavigation[userRole] || roleNavigation.client;
  const roleTitle = userRole === "owner" ? "Studio Owner" : userRole === "designer" ? "Designer Workspace" : "Client Portal";
  const roleSubtitle = userRole === "owner" ? "Super Administrator" : userRole === "designer" ? "Design Team Member" : "Client Access";
  return <aside className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}>
    <div className="sidebar-brand"><img src="/sds-logo.webp" alt="Shelvin Design Studio" className="brand-logo" />{!collapsed && <div className="brand-copy"><strong>SDS COMMAND</strong><span>DESIGN STUDIO</span></div>}<button className="collapse-button" onClick={() => setCollapsed(!collapsed)} title="Toggle sidebar" aria-label="Toggle sidebar">{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button></div>
    <div className="sidebar-workspace">{!collapsed && <span className="sidebar-caption">CURRENT WORKSPACE</span>}<div className="workspace-chip"><span className="workspace-dot" />{!collapsed && <><span>{roleTitle}</span><ChevronRight size={13} /></>}</div></div>
    <nav className="sidebar-navigation">{navigation.map((item, index) => item.section ? <div className="nav-section" key={`${item.section}-${index}`}>{!collapsed && item.section}</div> : <button key={item.label} className={`nav-link ${activePage === item.label ? "active" : ""}`} onClick={() => setActivePage(item.label)} title={collapsed ? item.label : ""}><item.icon size={18} strokeWidth={1.85} />{!collapsed && <><span>{item.label}</span>{item.count && <span className="nav-count">{item.count}</span>}</>}</button>)}</nav>
    <div className="sidebar-bottom"><div className="sidebar-help"><div className="help-icon"><LifeBuoy size={17} /></div>{!collapsed && <div><strong>Need assistance?</strong><span>Contact your administrator</span></div>}</div><div className="profile-row"><div className="profile-avatar">{userRole === "owner" ? "FS" : userRole === "designer" ? "DS" : "CL"}</div>{!collapsed && <><div className="profile-info"><strong>{roleTitle}</strong><span>{roleSubtitle}</span></div></>}</div></div>
  </aside>;
}
