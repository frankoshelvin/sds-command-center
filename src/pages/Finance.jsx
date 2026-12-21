import { useMemo, useState } from "react";
import {
  Wallet, TrendingUp, TrendingDown, IndianRupee, Plus, CalendarDays,
  ArrowUpRight, ArrowDownRight, ReceiptText, X, BarChart3
} from "lucide-react";

const inr = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(Number(value) || 0);

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const dateOf = (value) => new Date(`${value}T12:00:00`);
const startOfWeek = (date) => {
  const d = new Date(date); d.setHours(0,0,0,0);
  d.setDate(d.getDate() - ((d.getDay()+6)%7)); return d;
};
const inRange = (date, start, end) => date >= start && date <= end;
const sum = (items) => items.reduce((total, item) => total + Number(item.amount || 0), 0);

function Metric({ label, value, note, icon: Icon, tone }) {
  return <article className="fin-metric">
    <div className="fin-metric-top"><span>{label}</span><span className={`fin-icon ${tone}`}><Icon size={18}/></span></div>
    <strong>{value}</strong><small>{note}</small>
  </article>;
}

export default function Finance() {
  const [entries, setEntries] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [range, setRange] = useState("month");
  const [modal, setModal] = useState("");
  const [form, setForm] = useState({ amount:"", date:todayISO(), client:"", project:"", category:"", note:"" });

  const now = new Date();
  const thisWeek = startOfWeek(now);
  const lastWeekStart = new Date(thisWeek); lastWeekStart.setDate(lastWeekStart.getDate()-7);
  const lastWeekEnd = new Date(thisWeek); lastWeekEnd.setMilliseconds(-1);
  const weekIncome = sum(entries.filter(x => inRange(dateOf(x.date), thisWeek, now)));
  const prevWeekIncome = sum(entries.filter(x => inRange(dateOf(x.date), lastWeekStart, lastWeekEnd)));
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth()-1, 1);
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23,59,59);
  const monthIncome = sum(entries.filter(x => dateOf(x.date).getFullYear()===now.getFullYear() && dateOf(x.date).getMonth()===now.getMonth()));
  const prevMonthIncome = sum(entries.filter(x => inRange(dateOf(x.date), prevMonthStart, prevMonthEnd)));
  const monthExpenses = sum(expenses.filter(x => dateOf(x.date).getFullYear()===now.getFullYear() && dateOf(x.date).getMonth()===now.getMonth()));
  const allReceived = sum(entries);
  const allExpenses = sum(expenses);

  const chartData = useMemo(() => {
    if (range === "week") {
      const start = startOfWeek(now);
      return Array.from({length:7},(_,i)=>{
        const day = new Date(start); day.setDate(start.getDate()+i);
        const key = `${day.getFullYear()}-${String(day.getMonth()+1).padStart(2,"0")}-${String(day.getDate()).padStart(2,"0")}`;
        return {label:day.toLocaleDateString("en-IN",{weekday:"short"}), income:sum(entries.filter(x=>x.date===key)), expense:sum(expenses.filter(x=>x.date===key))};
      });
    }
    if (range === "year") {
      return Array.from({length:5},(_,i)=>{
        const year = now.getFullYear()-4+i;
        return {label:String(year),income:sum(entries.filter(x=>dateOf(x.date).getFullYear()===year)),expense:sum(expenses.filter(x=>dateOf(x.date).getFullYear()===year))};
      });
    }
    return Array.from({length:12},(_,i)=>{
      const month = new Date(now.getFullYear(),i,1);
      return {label:month.toLocaleDateString("en-IN",{month:"short"}),income:sum(entries.filter(x=>dateOf(x.date).getFullYear()===now.getFullYear() && dateOf(x.date).getMonth()===i)),expense:sum(expenses.filter(x=>dateOf(x.date).getFullYear()===now.getFullYear() && dateOf(x.date).getMonth()===i))};
    });
  },[entries,expenses,range]);
  const maxBar = Math.max(1,...chartData.flatMap(x=>[x.income,x.expense]));
  const recent = [...entries.map(x=>({...x,kind:"Received"})),...expenses.map(x=>({...x,kind:"Expense"}))]
    .sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12);

  function openForm(kind) {
    setForm({amount:"",date:todayISO(),client:"",project:"",category:kind==="expense"?"Office expenses":"",note:""});
    setModal(kind);
  }
  function saveEntry(event) {
    event.preventDefault();
    const amount=Number(form.amount);
    if (!Number.isFinite(amount)||amount<=0) return;
    const record={...form,id:`${modal}-${Date.now()}`,amount};
    if(modal==="income") setEntries(prev=>[record,...prev]);
    else setExpenses(prev=>[record,...prev]);
    setModal("");
  }
  const delta = (current,previous) => previous===0 ? (current>0?"+100%":"—") : `${current>=previous?"+":"-"}${Math.round(Math.abs(current-previous)/previous*100)}%`;

  return <div className="page-content finance-page">
    <div className="welcome-row">
      <div><div className="eyebrow"><Wallet size={14}/> STUDIO ACCOUNTS</div><h1>Finance & Revenue</h1><p>Track money actually received, studio expenses and revenue performance.</p></div>
      <div className="fin-actions"><button className="secondary-button" onClick={()=>openForm("expense")}><ArrowDownRight size={15}/> Add Expense</button><button className="primary-button" onClick={()=>openForm("income")}><Plus size={16}/> Record Money Received</button></div>
    </div>
    <div className="fin-period-note"><CalendarDays size={15}/> Current month: {now.toLocaleDateString("en-IN",{month:"long",year:"numeric"})} · Values are calculated from entries recorded here.</div>
    <div className="fin-metrics">
      <Metric label="Received this month" value={inr(monthIncome)} note={`${entries.length} recorded receipts overall`} icon={IndianRupee} tone="wine"/>
      <Metric label="Expenses this month" value={inr(monthExpenses)} note={`${expenses.length} recorded expenses overall`} icon={ReceiptText} tone="orange"/>
      <Metric label="Net this month" value={inr(monthIncome-monthExpenses)} note="Received minus expenses" icon={TrendingUp} tone="blue"/>
      <Metric label="Total received" value={inr(allReceived)} note="All recorded receipts" icon={Wallet} tone="violet"/>
    </div>
    <div className="fin-comparison-grid">
      <section className="panel fin-compare-card"><div className="fin-card-heading"><div><h2>Weekly revenue comparison</h2><p>This week compared with last week</p></div><BarChart3 size={19}/></div><div className="fin-compare-values"><div><span>This week</span><strong>{inr(weekIncome)}</strong></div><div><span>Last week</span><strong>{inr(prevWeekIncome)}</strong></div><span className={`fin-change ${weekIncome>=prevWeekIncome?"positive":"negative"}`}>{delta(weekIncome,prevWeekIncome)}</span></div><div className="fin-week-bars"><div><i style={{height:`${Math.max(weekIncome,prevWeekIncome)?Math.max(5,weekIncome/Math.max(1,weekIncome,prevWeekIncome)*100):0}%`}}/><span>This week</span></div><div><i className="previous" style={{height:`${Math.max(weekIncome,prevWeekIncome)?Math.max(5,prevWeekIncome/Math.max(1,weekIncome,prevWeekIncome)*100):0}%`}}/><span>Last week</span></div></div></section>
      <section className="panel fin-compare-card"><div className="fin-card-heading"><div><h2>Monthly revenue comparison</h2><p>This month compared with last month</p></div><TrendingUp size={19}/></div><div className="fin-compare-values"><div><span>This month</span><strong>{inr(monthIncome)}</strong></div><div><span>Last month</span><strong>{inr(prevMonthIncome)}</strong></div><span className={`fin-change ${monthIncome>=prevMonthIncome?"positive":"negative"}`}>{delta(monthIncome,prevMonthIncome)}</span></div><p className="fin-compare-foot">Expense total this month: <strong>{inr(monthExpenses)}</strong></p></section>
    </div>
    <section className="panel fin-chart-panel">
      <div className="fin-chart-header"><div><h2>Revenue & expense trends</h2><p>Compare recorded collections against expenses</p></div><div className="fin-range-tabs">{[["week","Week"],["month","Months"],["year","Years"]].map(([v,l])=><button key={v} className={range===v?"active":""} onClick={()=>setRange(v)}>{l}</button>)}</div></div>
      <div className="fin-legend"><span><i className="income-dot"/> Revenue received</span><span><i className="expense-dot"/> Expenses</span></div>
      <div className="fin-chart">
        {chartData.map(item=><div className="fin-chart-column" key={item.label}><div className="fin-bars"><div className="fin-bar income" title={`Received ${inr(item.income)}`} style={{height:`${item.income/maxBar*100}%`}}/><div className="fin-bar expense" title={`Expenses ${inr(item.expense)}`} style={{height:`${item.expense/maxBar*100}%`}}/></div><span>{item.label}</span></div>)}
      </div>
      <div className="fin-chart-foot">Annual view compares the current year with the previous four calendar years. Months view shows the current calendar year.</div>
    </section>
    <section className="panel fin-transactions">
      <div className="fin-chart-header"><div><h2>Recent transactions</h2><p>Receipts and studio expenses recorded by the studio</p></div><span className="fin-record-count">{recent.length} records shown</span></div>
      {recent.length===0?<div className="fin-empty"><Wallet size={27}/><strong>No transactions recorded yet</strong><span>Record your first client payment or studio expense to begin tracking actual revenue.</span></div>:
      <div className="table-scroll"><table className="projects-table"><thead><tr><th>TYPE</th><th>DATE</th><th>CLIENT / CATEGORY</th><th>PROJECT / NOTE</th><th>AMOUNT</th></tr></thead><tbody>{recent.map(x=><tr key={x.id}><td><span className={`fin-kind ${x.kind==="Received"?"received":"spent"}`}>{x.kind}</span></td><td>{dateOf(x.date).toLocaleDateString("en-IN")}</td><td>{x.kind==="Received"?(x.client||"Client payment"):(x.category||"Studio expense")}</td><td>{x.project||x.note||"—"}</td><td className={x.kind==="Received"?"fin-amount-in":"fin-amount-out"}>{x.kind==="Received"?"+":"−"}{inr(x.amount)}</td></tr>)}</tbody></table></div>}
    </section>
    <div className="module-note"><ReceiptText size={16}/> This is the first interactive finance interface. Entries currently remain in this browser session only; secure cloud database storage, staff permissions, invoices and client access will be connected in the backend phase. Printing and press operating costs are not included.</div>
    {modal && <div className="project-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal("");}}><section className="project-modal fin-modal"><div className="modal-heading"><div><h2>{modal==="income"?"Record client payment":"Add studio expense"}</h2><p>{modal==="income"?"Record money actually received from a client.":"Record a business operating expense."}</p></div><button className="icon-button" onClick={()=>setModal("")}><X size={18}/></button></div>
      <form onSubmit={saveEntry}>
        <label>Amount (₹)<input type="number" min="1" step="1" required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="Enter amount"/></label>
        <label>Date<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label>
        {modal==="income"?<><label>Client name<input value={form.client} onChange={e=>setForm({...form,client:e.target.value})} placeholder="Client name"/></label><label>Project<input value={form.project} onChange={e=>setForm({...form,project:e.target.value})} placeholder="Project name or ID"/></label></>:<><label>Expense category<select required value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option value="">Select category</option>{["Salaries & team payments","Software subscriptions","Office expenses","Internet & utilities","Travel","Equipment","Other"].map(x=><option key={x}>{x}</option>)}</select></label><label>Vendor / details<input value={form.project} onChange={e=>setForm({...form,project:e.target.value})} placeholder="Optional details"/></label></>}
        <label>Note (optional)<textarea rows="2" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Payment method, reference or additional note"/></label>
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal("")}>Cancel</button><button className="primary-button" type="submit">Save {modal==="income"?"Receipt":"Expense"}</button></div>
      </form></section></div>}
  </div>;
}
