import { useMemo, useState } from "react";
import {
  Plus, Search, SlidersHorizontal, CalendarDays,
  MoreHorizontal, FolderOpen, X
} from "lucide-react";
import ProjectDetails from "./ProjectDetails";

const initialProjects = [
  { id: "SDS-026", name: "Gateway Brand", client: "Gateway International", service: "Branding & Packaging", designer: "Designer 01", status: "In Progress", progress: 25, deadline: "08 Dec 2026", fee: 25000, advance: 10000 },
  { id: "SDS-025", name: "Elpaicio Luxury Villas", client: "Elanza Developers", service: "Brochure Design", designer: "Designer 02", status: "Client Review", progress: 80, deadline: "09 Dec 2026", fee: 18000, advance: 18000 },
  { id: "SDS-024", name: "Venthan IAS Academy", client: "Venthan Academy", service: "Social Media Design", designer: "Designer 03", status: "In Progress", progress: 25, deadline: "11 Dec 2026", fee: 12000, advance: 5000 },
  { id: "SDS-023", name: "A2 Mobiles", client: "A2 Mobiles", service: "Promotional Design", designer: "Designer 01", status: "Revision", progress: 60, deadline: "12 Dec 2026", fee: 8000, advance: 3000 },
  { id: "SDS-022", name: "Signam Sweets", client: "Signam Sweets", service: "Packaging Design", designer: "Designer 04", status: "Completed", progress: 100, deadline: "04 Dec 2026", fee: 10000, advance: 10000 },
  { id: "SDS-021", name: "MITTS Product Catalogue", client: "MITTS Maldives", service: "Catalogue Design", designer: "Designer 02", status: "In Progress", progress: 25, deadline: "15 Dec 2026", fee: 30000, advance: 10000 },
];

const statuses = [
  "All Projects", "New Project", "In Progress", "Quality Check",
  "Client Review", "Revision", "Client Approved", "Completed"
];

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function paymentStatus(fee, advance) {
  if (Number(fee) > 0 && Number(advance) >= Number(fee)) return "Paid";
  if (Number(advance) > 0) return "Partially Paid";
  return "Unpaid";
}

function formatDeadline(value) {
  if (!value) return "Not set";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

export default function Projects() {
  const [projects, setProjects] = useState(initialProjects);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All Projects");
  const [showForm, setShowForm] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [form, setForm] = useState({
    name: "", client: "", service: "", fee: "", advance: "", deadline: "",
  });

  const selectedProject = projects.find((project) => project.id === selectedProjectId) || null;

  const filtered = useMemo(() => projects.filter((project) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query ||
      `${project.name} ${project.client} ${project.id} ${project.service}`
        .toLowerCase().includes(query);
    const matchesFilter = filter === "All Projects" || project.status === filter;
    return matchesSearch && matchesFilter;
  }), [projects, search, filter]);

  const totalFees = projects.reduce((sum, project) => sum + Number(project.fee || 0), 0);
  const totalAdvance = projects.reduce((sum, project) => sum + Number(project.advance || 0), 0);
  const totalBalance = totalFees - totalAdvance;

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function addProject(event) {
    event.preventDefault();
    const fee = Number(form.fee);
    const advance = Number(form.advance || 0);

    if (!form.name.trim() || !form.client.trim() || !Number.isFinite(fee) || fee <= 0) {
      window.alert("Enter a project name, client name and a design fee greater than zero.");
      return;
    }
    if (!Number.isFinite(advance) || advance < 0 || advance > fee) {
      window.alert("Advance must be zero or more and cannot exceed the design fee.");
      return;
    }

    const nextNumber = Math.max(
      0,
      ...projects.map((project) => Number(String(project.id).split("-")[1]) || 0)
    ) + 1;

    const project = {
      id: `SDS-${String(nextNumber).padStart(3, "0")}`,
      name: form.name.trim(),
      client: form.client.trim(),
      service: form.service.trim() || "Design Project",
      designer: "Unassigned",
      status: "New Project",
      progress: 0,
      deadline: formatDeadline(form.deadline),
      fee,
      advance,
      brief: "",
      phone: "",
      revisions: [],
      files: [],
      payments: advance > 0
        ? [{ id: `PAY-${Date.now()}`, amount: advance, date: new Date().toLocaleDateString("en-IN"), note: "Advance received" }]
        : [],
      approval: null,
    };

    setProjects((current) => [project, ...current]);
    setSelectedProjectId(project.id);
    setForm({ name: "", client: "", service: "", fee: "", advance: "", deadline: "" });
    setShowForm(false);
  }

  function updateProject(updatedProject) {
    setProjects((current) =>
      current.map((project) => project.id === updatedProject.id ? updatedProject : project)
    );
  }

  if (selectedProject) {
    return (
      <ProjectDetails
        key={selectedProject.id}
        project={selectedProject}
        onBack={() => setSelectedProjectId(null)}
        onUpdate={updateProject}
      />
    );
  }

  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">STUDIO WORKSPACE</div>
          <h1>Projects</h1>
          <p>Manage design projects, client work and design-service payments.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(true)}>
          <Plus size={17} /> Create Project
        </button>
      </div>

      <div className="project-summary">
        <div><span>Total projects</span><strong>{projects.length}</strong></div>
        <div><span>Total design fees</span><strong>{money(totalFees)}</strong></div>
        <div><span>Advance received</span><strong>{money(totalAdvance)}</strong></div>
        <div><span>Balance to collect</span><strong>{money(totalBalance)}</strong></div>
      </div>

      <section className="panel project-table-panel">
        <div className="project-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects or clients..."
            />
          </div>
          <div className="filter-control">
            <SlidersHorizontal size={16} />
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
        </div>

        <div className="table-scroll">
          <table className="projects-table">
            <thead>
              <tr>
                <th>PROJECT</th><th>CLIENT</th><th>SERVICE</th><th>STATUS</th>
                <th>PROGRESS</th><th>DESIGN FEE</th><th>ADVANCE</th>
                <th>BALANCE</th><th>PAYMENT</th><th>DEADLINE</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((project) => {
                const fee = Number(project.fee) || 0;
                const advance = Number(project.advance) || 0;
                const balance = Math.max(0, fee - advance);
                const payment = paymentStatus(fee, advance);
                return (
                  <tr
                    key={project.id}
                    className="clickable-project-row"
                    onClick={() => setSelectedProjectId(project.id)}
                  >
                    <td>
                      <div className="table-project-name">
                        <span className="table-project-icon"><FolderOpen size={17} /></span>
                        <div>
                          <button
                            type="button"
                            className="project-open-button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedProjectId(project.id);
                            }}
                          >
                            {project.name}
                          </button>
                          <small>{project.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>{project.client}</td>
                    <td>{project.service}</td>
                    <td>
                      <span className={`status-pill ${String(project.status).toLowerCase().replaceAll(" ", "-")}`}>
                        {project.status}
                      </span>
                    </td>
                    <td>
                      <div className="table-progress">
                        <span>{Number(project.progress) || 0}%</span>
                        <div className="progress-track">
                          <div style={{ width: `${Math.min(100, Math.max(0, Number(project.progress) || 0))}%` }} />
                        </div>
                      </div>
                    </td>
                    <td><strong className="money-cell">{money(fee)}</strong></td>
                    <td>{money(advance)}</td>
                    <td><strong className="money-cell">{money(balance)}</strong></td>
                    <td>
                      <span className={`payment-pill ${payment.toLowerCase().replace(" ", "-")}`}>
                        {payment}
                      </span>
                    </td>
                    <td><span className="deadline-text"><CalendarDays size={14} /> {project.deadline || "Not set"}</span></td>
                    <td>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={`Open ${project.name}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedProjectId(project.id);
                        }}
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan="11" className="empty-table">No projects match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-bottom">
          <span>Showing {filtered.length} of {projects.length} projects</span>
          <span>Amounts shown in INR · Design services only</span>
        </div>
      </section>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="project-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>Create a project</h2>
                <p>Add a design project and its agreed payment details.</p>
              </div>
              <button type="button" className="icon-button" aria-label="Close" onClick={() => setShowForm(false)}>
                <X size={19} />
              </button>
            </div>
            <form onSubmit={addProject}>
              <label>
                Project name
                <input autoFocus value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="Enter project name" required />
              </label>
              <label>
                Client name
                <input value={form.client} onChange={(event) => updateForm("client", event.target.value)} placeholder="Enter client name" required />
              </label>
              <label>
                Design service
                <input value={form.service} onChange={(event) => updateForm("service", event.target.value)} placeholder="e.g. Logo design, brochure design" />
              </label>
              <div className="form-two-columns">
                <label>
                  Design fee (₹)
                  <input type="number" min="1" step="1" value={form.fee} onChange={(event) => updateForm("fee", event.target.value)} placeholder="15000" required />
                </label>
                <label>
                  Advance received (₹)
                  <input type="number" min="0" step="1" value={form.advance} onChange={(event) => updateForm("advance", event.target.value)} placeholder="5000" />
                </label>
              </div>
              <label>
                Project deadline
                <input type="date" value={form.deadline} onChange={(event) => updateForm("deadline", event.target.value)} />
              </label>
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="primary-button"><Plus size={16} /> Add Project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
