/* Quiet Focus: editorial stationery-inspired workspace; warm paper, ink navy, focus teal, tactile short transitions. */
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  ClipboardList,
  Flag,
  LayoutDashboard,
  ListFilter,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

const STORAGE_KEY = "studytrack-tasks-v1";
type Priority = "Low" | "Medium" | "High";
type StatusFilter = "all" | "pending" | "completed";
type PriorityFilter = "all" | Priority;
type Task = { id: number; title: string; subject: string; due: string; priority: Priority; completed: boolean };

const initialTasks: Task[] = [
  { id: 1, title: "Review calculus integration notes", subject: "Mathematics", due: "Today", priority: "High", completed: false },
  { id: 2, title: "Outline history essay introduction", subject: "History", due: "Today", priority: "Medium", completed: false },
  { id: 3, title: "Read pages 42–58 of biology text", subject: "Biology", due: "Tomorrow", priority: "Low", completed: true },
  { id: 4, title: "Finish problem set 06", subject: "Physics", due: "Fri, Mar 14", priority: "High", completed: false },
  { id: 5, title: "Draft Spanish conversation prompts", subject: "Spanish", due: "Sat, Mar 15", priority: "Low", completed: false },
];

function getStoredTasks(): Task[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : initialTasks;
  } catch { return initialTasks; }
}

function StatCard({ label, value, detail, icon: Icon, tone }: { label: string; value: number; detail: string; icon: typeof ClipboardList; tone: string }) {
  return <div className={`stat-card ${tone}`}><div className="stat-top"><span className="stat-label">{label}</span><span className="stat-icon"><Icon size={18} strokeWidth={1.8} /></span></div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>;
}

function TaskRow({ task, onToggle, onEdit, onDelete }: { task: Task; onToggle: () => void; onEdit: () => void; onDelete: () => void }) {
  return <article className={`task-row ${task.completed ? "is-complete" : ""}`}>
    <button className={`check-button ${task.completed ? "checked" : ""}`} onClick={onToggle} aria-label={task.completed ? "Mark task pending" : "Complete task"}>{task.completed ? <Check size={15} /> : <Circle size={18} />}</button>
    <div className="task-copy"><div className="task-title">{task.title}</div><div className="task-meta"><span>{task.subject}</span><span className="meta-dot">•</span><span>{task.due}</span></div></div>
    <span className={`priority priority-${task.priority.toLowerCase()}`}><Flag size={12} fill="currentColor" /> {task.priority}</span>
    <div className="row-actions"><button onClick={onEdit} aria-label="Edit task"><Pencil size={15} /></button><button onClick={onDelete} aria-label="Delete task"><Trash2 size={15} /></button></div>
  </article>;
}

function TaskModal({ task, onClose, onSave }: { task: Task | null; onClose: () => void; onSave: (task: Omit<Task, "id" | "completed">) => void }) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [subject, setSubject] = useState(task?.subject ?? "");
  const [due, setDue] = useState(task?.due ?? "Today");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "Medium");
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><form className="task-modal" onSubmit={(e) => { e.preventDefault(); if (title.trim()) onSave({ title: title.trim(), subject: subject.trim() || "General", due, priority }); }}><div className="modal-heading"><div><div className="eyebrow">{task ? "Edit task" : "New task"}</div><h2>{task ? "Refine the next step" : "Add something to your plate"}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button></div><label>Task title<input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Prepare lab notes" /></label><div className="form-grid"><label>Subject<input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Chemistry" /></label><label>Due<select value={due} onChange={(e) => setDue(e.target.value)}><option>Today</option><option>Tomorrow</option><option>Fri, Mar 14</option><option>Sat, Mar 15</option><option>Next week</option></select></label></div><label>Priority<select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}><option>Low</option><option>Medium</option><option>High</option></select></label><button className="primary-button modal-submit" type="submit"><CheckCircle2 size={17} /> Save task</button></form></div>;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(getStoredTasks);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [modalTask, setModalTask] = useState<Task | null | undefined>(undefined);
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }, [tasks]);
  const stats = useMemo(() => ({ total: tasks.length, completed: tasks.filter(t => t.completed).length, pending: tasks.filter(t => !t.completed).length, high: tasks.filter(t => t.priority === "High" && !t.completed).length }), [tasks]);
  const progress = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const filtered = tasks.filter(t => (status === "all" || (status === "completed" ? t.completed : !t.completed)) && (priorityFilter === "all" || t.priority === priorityFilter) && `${t.title} ${t.subject}`.toLowerCase().includes(query.toLowerCase()));
  const toggle = (id: number) => setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const saveTask = (data: Omit<Task, "id" | "completed">) => { setTasks(prev => modalTask ? prev.map(t => t.id === modalTask.id ? { ...t, ...data } : t) : [{ ...data, id: Date.now(), completed: false }, ...prev]); setModalTask(undefined); };
  const deleteTask = (id: number) => setTasks(prev => prev.filter(t => t.id !== id));
  const today = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><img src="/manus-storage/studytrack-mark_e406c4aa.png" alt="StudyTrack mark" /><span>Study<span>Track</span></span></div><div className="sidebar-section"><div className="sidebar-label">Workspace</div><button className="nav-item active"><LayoutDashboard size={18} /> Overview</button><button className="nav-item" onClick={() => setStatus("all")}><ClipboardList size={18} /> All tasks <span className="nav-count">{stats.total}</span></button></div><div className="sidebar-note"><Sparkles size={17} /><p><strong>Small steps count.</strong> Keep your focus close and your next action clear.</p></div><div className="sidebar-footer"><div className="avatar">S</div><div><strong>Student workspace</strong><span>Local-only account</span></div></div></aside>
    <main className="main-content"><header className="topbar"><div><div className="eyebrow">{today}</div><h1>Good morning, Sam.</h1><p className="subtitle">Make room for the work that matters.</p></div><button className="primary-button" onClick={() => setModalTask(null)}><Plus size={18} /> Add task</button></header>
      <section className="stats-grid"><StatCard label="Total tasks" value={stats.total} detail="Across your workspace" icon={ClipboardList} tone="tone-blue" /><StatCard label="Completed" value={stats.completed} detail={stats.completed ? "Nice work so far" : "Ready when you are"} icon={CheckCircle2} tone="tone-teal" /><StatCard label="Pending" value={stats.pending} detail="Your next clear steps" icon={Circle} tone="tone-sand" /><StatCard label="High priority" value={stats.high} detail="Needs your attention" icon={Flag} tone="tone-coral" /></section>
      <div className="workspace-grid"><section className="tasks-panel"><div className="section-heading"><div><div className="eyebrow">Your workspace</div><h2>Task list</h2></div><div className="task-count">{filtered.length} shown</div></div><div className="controls"><div className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks" /></div><div className="select-wrap"><ListFilter size={15} /><select value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)}><option value="all">All status</option><option value="pending">Pending</option><option value="completed">Completed</option></select><ChevronDown size={14} /></div><div className="select-wrap"><Flag size={14} /><select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}><option value="all">All priority</option><option value="High">High priority</option><option value="Medium">Medium priority</option><option value="Low">Low priority</option></select><ChevronDown size={14} /></div></div><div className="task-list">{filtered.length ? filtered.map(task => <TaskRow key={task.id} task={task} onToggle={() => toggle(task.id)} onEdit={() => setModalTask(task)} onDelete={() => deleteTask(task.id)} />) : <div className="empty-state"><ClipboardList size={28} /><strong>No tasks match this view.</strong><span>Try a different filter or add a new task.</span></div>}</div></section>
        <aside className="right-column"><section className="progress-card"><div className="section-heading compact"><div><div className="eyebrow">Weekly rhythm</div><h2>Your progress</h2></div><div className="progress-number">{progress}%</div></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div><p className="progress-copy">{progress === 100 ? "Everything is checked off. Enjoy the margin." : progress > 0 ? `${stats.completed} of ${stats.total} tasks are complete. Keep the momentum gentle.` : "One clear next step is enough to begin."}</p><div className="progress-foot"><span><i className="legend-dot teal" />Completed</span><span><i className="legend-dot oat" />Remaining</span></div></section><section className="illustration-card"><img src="/manus-storage/studytrack-study-illustration_3e4f5907.png" alt="Illustration of a calm study desk" /><div className="illustration-copy"><div className="eyebrow">A note for today</div><p>Focus is not about doing more. It is about knowing what comes next.</p></div></section></aside>
      </div><footer className="app-footer"><span>StudyTrack <b>·</b> Your data stays in this browser.</span><span className="keyboard-hint"><kbd>⌘</kbd><kbd>K</kbd> to search</span></footer></main>
    {modalTask !== undefined && <TaskModal task={modalTask} onClose={() => setModalTask(undefined)} onSave={saveTask} />}
  </div>;
}
