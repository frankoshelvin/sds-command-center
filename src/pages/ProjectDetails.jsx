import { useEffect, useMemo, useState } from "react";
import "./ProjectDetails.css";
import {
  ArrowLeft, MessageCircle, UserRound, IndianRupee, FolderOpen,
  UploadCloud, FileImage, Clock3, CheckCircle2, RefreshCw,
  ClipboardList, Plus, ShieldCheck, Trash2
} from "lucide-react";

const workflow = [
  "New Project",
  "Design In Progress",
  "Internal Quality Check",
  "Sent to Client",
  "Revision Requested",
  "Client Approved",
  "Completed",
];

const stageData = {
  "New Project": { listStatus: "New Project", progress: 0 },
  "Design In Progress": { listStatus: "In Progress", progress: 25 },
  "Internal Quality Check": { listStatus: "Quality Check", progress: 65 },
  "Sent to Client": { listStatus: "Client Review", progress: 80 },
  "Revision Requested": { listStatus: "Revision", progress: 60 },
  "Client Approved": { listStatus: "Client Approved", progress: 90 },
  "Completed": { listStatus: "Completed", progress: 100 },
};

const designers = ["Unassigned", "Designer 01", "Designer 02", "Designer 03", "Designer 04"];

function workflowStatus(status) {
  const map = {
    "In Progress": "Design In Progress",
    "Quality Check": "Internal Quality Check",
    "Client Review": "Sent to Client",
    "Revision": "Revision Requested",
  };
  return map[status] || (workflow.includes(status) ? status : "New Project");
}

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function today() {
  return new Date().toLocaleDateString("en-IN");
}

export default function ProjectDetails({ project, onBack, onUpdate }) {
  const [tab, setTab] = useState("Overview");
  const [designer, setDesigner] = useState(project.designer || "Unassigned");
  const [status, setStatus] = useState(workflowStatus(project.status));
  const [phone, setPhone] = useState(project.phone || "");
  const [brief, setBrief] = useState(project.brief || "");
  const [revision, setRevision] = useState("");
  const [approvalNote, setApprovalNote] = useState(project.approval?.note || "");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [files, setFiles] = useState(project.files || []);
  const [revisions, setRevisions] = useState(project.revisions || []);
  const [payments, setPayments] = useState(project.payments || (Number(project.advance) > 0 ? [{ id: `PAY-INITIAL-${project.id}`, amount: Number(project.advance), date: "Previously recorded", note: "Existing advance" }] : []));
  const [approval, setApproval] = useState(project.approval || null);

  useEffect(() => {
    setDesigner(project.designer || "Unassigned");
    setStatus(workflowStatus(project.status));
    setPhone(project.phone || "");
    setBrief(project.brief || "");
    setFiles(project.files || []);
    setRevisions(project.revisions || []);
    setPayments(project.payments || (Number(project.advance) > 0 ? [{ id: `PAY-INITIAL-${project.id}`, amount: Number(project.advance), date: "Previously recorded", note: "Existing advance" }] : []));
    setApproval(project.approval || null);
    setApprovalNote(project.approval?.note || "");
  }, [project.id]);

  const fee = Number(project.fee) || 0;
  const advance = Number(project.advance) || 0;
  const totalReceived = payments.length
    ? payments.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
    : advance;
  const balance = Math.max(0, fee - totalReceived);
  const whatsappNumber = phone.replace(/\D/g, "");
  const paymentLabel = balance === 0 ? "Paid" : totalReceived > 0 ? "Partially Paid" : "Unpaid";
  const currentStageIndex = workflow.indexOf(status);

  function commit(changes) {
    onUpdate({ ...project, ...changes });
  }

  function updateStatus(value) {
    setStatus(value);
    const selected = stageData[value];
    commit({ status: selected.listStatus, progress: selected.progress });
  }

  function updateDesigner(value) {
    setDesigner(value);
    commit({ designer: value });
  }

  function saveBrief() {
    commit({ brief, phone });
    window.alert("Project details updated in this current session.");
  }

  function addRevision(event) {
    event.preventDefault();
    if (!revision.trim()) return;
    const next = [{ id: `REV-${Date.now()}`, text: revision.trim(), date: today() }, ...revisions];
    setRevisions(next);
    setRevision("");
    commit({ revisions: next });
  }

  function addFiles(event) {
    const selected = Array.from(event.target.files || []);
    if (!selected.length) return;
    const additions = selected.map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,
      name: file.name,
      size: file.size,
      type: file.type || "File",
      addedOn: today(),
    }));
    const next = [...files, ...additions];
    setFiles(next);
    commit({ files: next });
    event.target.value = "";
  }

  function removeFile(id) {
    const next = files.filter((file) => file.id !== id);
    setFiles(next);
    commit({ files: next });
  }

  function recordApproval() {
    const next = { date: today(), note: approvalNote.trim() };
    setApproval(next);
    setStatus("Client Approved");
    commit({
      approval: next,
      status: "Client Approved",
      progress: 90,
    });
  }

  function addPayment(event) {
    event.preventDefault();
    const amount = Number(paymentAmount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > balance) {
      window.alert(`Enter a payment amount greater than zero and no more than ${money(balance)}.`);
      return;
    }
    const next = [
      { id: `PAY-${Date.now()}`, amount, date: today(), note: paymentNote.trim() || "Payment received" },
      ...payments,
    ];
    setPayments(next);
    setPaymentAmount("");
    setPaymentNote("");
    commit({ payments: next, advance: totalReceived + amount });
  }

  const tabs = useMemo(() => ["Overview", "Files & Artwork", "Revisions", "Payments"], []);

  return (
    <div className="page-content project-details-page">
      <button className="back-button" onClick={onBack}>
        <ArrowLeft size={16} /> Back to Projects
      </button>

      <div className="details-heading">
        <div>
          <div className="eyebrow">PROJECT WORKSPACE · {project.id}</div>
          <h1>{project.name}</h1>
          <p>{project.client} · {project.service}</p>
        </div>
        <span className={`status-pill ${String(project.status).toLowerCase().replaceAll(" ", "-")}`}>
          {project.status}
        </span>
      </div>

      <div className="details-tabs">
        {tabs.map((item) => (
          <button key={item} className={tab === item ? "details-tab active" : "details-tab"} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>

      {tab === "Overview" && (
        <div className="details-layout">
          <div className="details-main-column">
            <section className="panel details-panel">
              <div className="details-panel-heading">
                <div><ClipboardList size={18} /><h2>Project Information</h2></div>
              </div>
              <div className="details-info-grid">
                <div><span>Project ID</span><strong>{project.id}</strong></div>
                <div><span>Client</span><strong>{project.client}</strong></div>
                <div><span>Design Service</span><strong>{project.service}</strong></div>
                <div><span>Deadline</span><strong>{project.deadline || "Not set"}</strong></div>
              </div>
              <label className="details-label">
                Project brief / requirements
                <textarea value={brief} onChange={(event) => setBrief(event.target.value)} placeholder="Enter the client's design requirements, dimensions, content, references and other instructions..." rows={5} />
              </label>
              <div className="details-form-actions">
                <button className="primary-button" type="button" onClick={saveBrief}>Save Project Details</button>
              </div>
            </section>

            <section className="panel details-panel">
              <div className="details-panel-heading">
                <div><RefreshCw size={18} /><h2>Project Workflow</h2></div>
              </div>
              <label className="details-label">
                Current project stage
                <select value={status} onChange={(event) => updateStatus(event.target.value)}>
                  {workflow.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              <div className="workflow-track">
                {workflow.map((item, index) => (
                  <div className="workflow-step" key={item}>
                    <span className={currentStageIndex >= index ? "workflow-dot done" : "workflow-dot"}>
                      {currentStageIndex >= index ? <CheckCircle2 size={15} /> : index + 1}
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel details-panel">
              <div className="details-panel-heading">
                <div><MessageCircle size={18} /><h2>Client Communication</h2></div>
              </div>
              <p className="details-description">Continue the conversation directly in WhatsApp Business. Keep the project record here.</p>
              <label className="details-label">
                Client WhatsApp number
                <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Country code + number, e.g. 919876543210" />
              </label>
              {whatsappNumber.length >= 10 && (
                <a className="whatsapp-button" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">
                  <MessageCircle size={17} /> Open WhatsApp Chat
                </a>
              )}
              <div className="details-form-actions">
                <button className="secondary-button" type="button" onClick={() => commit({ phone })}>Save WhatsApp Number</button>
              </div>
            </section>
          </div>

          <div className="details-side-column">
            <section className="panel details-panel">
              <div className="details-panel-heading">
                <div><UserRound size={18} /><h2>Team Assignment</h2></div>
              </div>
              <label className="details-label">
                Assigned designer
                <select value={designer} onChange={(event) => updateDesigner(event.target.value)}>
                  {designers.map((person) => <option key={person}>{person}</option>)}
                </select>
              </label>
              <div className="assigned-person">
                <div className="profile-avatar">{designer === "Unassigned" ? "?" : designer.slice(-2)}</div>
                <div><strong>{designer}</strong><span>Project designer</span></div>
              </div>
            </section>

            <section className="panel details-panel">
              <div className="details-panel-heading">
                <div><IndianRupee size={18} /><h2>Project Finance</h2></div>
              </div>
              <div className="finance-line"><span>Agreed design fee</span><strong>{money(fee)}</strong></div>
              <div className="finance-line"><span>Total received</span><strong>{money(totalReceived)}</strong></div>
              <div className="finance-line balance-line"><span>Balance due</span><strong>{money(balance)}</strong></div>
              <span className={`payment-pill ${paymentLabel.toLowerCase().replace(" ", "-")}`}>{paymentLabel}</span>
            </section>

            <section className="panel details-panel">
              <div className="details-panel-heading">
                <div><ShieldCheck size={18} /><h2>Client Approval</h2></div>
              </div>
              {approval ? (
                <div className="approval-record">
                  <CheckCircle2 size={23} />
                  <strong>Client approval recorded</strong>
                  <span>{approval.date}</span>
                  {approval.note && <p>{approval.note}</p>}
                </div>
              ) : (
                <div className="approval-empty">
                  <Clock3 size={22} />
                  <strong>Awaiting approval record</strong>
                  <span>Record approval after the client confirms the final design.</span>
                </div>
              )}
              <div className="approval-form">
                <label className="details-label">
                  Approval note (optional)
                  <textarea
                    value={approvalNote}
                    onChange={(event) => setApprovalNote(event.target.value)}
                    rows={3}
                    placeholder="Record how the client approved the final design..."
                  />
                </label>
                <button
                  className="primary-button approval-button"
                  type="button"
                  onClick={recordApproval}
                >
                  <ShieldCheck size={15} />
                  {approval ? "Update Approval Record" : "Record Client Approval"}
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {tab === "Files & Artwork" && (
        <section className="panel details-panel">
          <div className="details-panel-heading">
            <div><FolderOpen size={18} /><h2>Project Files & Artwork</h2></div>
            <label className="primary-button upload-button">
              <UploadCloud size={16} /> Add Files
              <input type="file" multiple onChange={addFiles} hidden />
            </label>
          </div>
          <p className="details-description">Add client references, design previews and final artwork to this temporary project record.</p>
          <div className="file-list">
            {files.map((file) => (
              <div className="file-row" key={file.id}>
                <FileImage size={20} />
                <div><strong>{file.name}</strong><span>{(Number(file.size) / 1024).toFixed(1)} KB · {file.addedOn || "Added"}</span></div>
                <button className="icon-button file-remove-button" type="button" aria-label={`Remove ${file.name}`} onClick={() => removeFile(file.id)}><Trash2 size={16} /></button>
              </div>
            ))}
            {files.length === 0 && (
              <div className="approval-empty"><FolderOpen size={25} /><strong>No files added yet</strong><span>Select files to add their names to this temporary workspace.</span></div>
            )}
          </div>
          <p className="storage-note">Important: this prototype records file names only. Files are not uploaded to cloud storage yet.</p>
        </section>
      )}

      {tab === "Revisions" && (
        <section className="panel details-panel">
          <div className="details-panel-heading">
            <div><RefreshCw size={18} /><h2>Revision History</h2></div>
          </div>
          <form className="revision-form" onSubmit={addRevision}>
            <label className="details-label">
              Client feedback / revision request
              <textarea value={revision} onChange={(event) => setRevision(event.target.value)} rows={3} placeholder="Record the client's requested changes..." />
            </label>
            <button className="primary-button" type="submit"><Plus size={16} /> Add Revision Record</button>
          </form>
          {revisions.map((item) => (
            <div className="revision-entry" key={item.id}>
              <span className="revision-marker"><RefreshCw size={14} /></span>
              <div><strong>Revision request recorded</strong><span>{item.date}</span><p>{item.text}</p></div>
            </div>
          ))}
          {revisions.length === 0 && (
            <div className="approval-empty"><Clock3 size={23} /><strong>No revision records</strong><span>Client feedback records will appear here.</span></div>
          )}
        </section>
      )}

      {tab === "Payments" && (
        <section className="panel details-panel">
          <div className="details-panel-heading">
            <div><IndianRupee size={18} /><h2>Payment History</h2></div>
          </div>
          <div className="details-info-grid">
            <div><span>Agreed design fee</span><strong>{money(fee)}</strong></div>
            <div><span>Total received</span><strong>{money(totalReceived)}</strong></div>
            <div><span>Balance due</span><strong>{money(balance)}</strong></div>
          </div>
          <form className="revision-form payment-form" onSubmit={addPayment}>
            <label className="details-label">
              Record a payment (₹)
              <input type="number" min="1" max={balance} step="1" value={paymentAmount} onChange={(event) => setPaymentAmount(event.target.value)} placeholder="Enter amount received" disabled={balance <= 0} />
            </label>
            <label className="details-label">
              Payment note
              <input value={paymentNote} onChange={(event) => setPaymentNote(event.target.value)} placeholder="e.g. Final payment via bank transfer" disabled={balance <= 0} />
            </label>
            <button className="primary-button" type="submit" disabled={balance <= 0}><Plus size={16} /> Add Payment</button>
          </form>
          <div className="payment-history-list">
            {payments.map((item) => (
              <div className="finance-line" key={item.id}>
                <span>{item.date} · {item.note || "Payment received"}</span>
                <strong>{money(item.amount)}</strong>
              </div>
            ))}
            {payments.length === 0 && <p className="storage-note">No payment entries recorded yet.</p>}
          </div>
          <p className="storage-note">Payment records are temporary in this browser session. Cloud finance storage will be connected later.</p>
        </section>
      )}
    </div>
  );
}
