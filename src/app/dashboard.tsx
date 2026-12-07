"use client";

import { useState, type FormEvent, type CSSProperties, type ReactNode, type ComponentType, type HTMLAttributes } from "react";
import Link from "next/link";
import { AnimatePresence, motion as framerMotion } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Activity as ActivityIcon, ArrowDownUp, ArrowRight, Bell, CalendarDays, Check,
  CheckCircle2, ChevronDown, CircleHelp, Command, Compass, FileText, Filter,
  FolderKanban, LayoutDashboard, ListTodo, MoreHorizontal, Plus, Search,
  Settings2, Sparkles, Users, X, MessageCircle, Send,
} from "lucide-react";
import { DndContext, KeyboardSensor, PointerSensor, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { activity, members, projects, seedTasks, taskStatuses, velocity, workspaces } from "./data";
import type { ProjectTask, TaskStatus, Workspace } from "./models";
import { taskSchema, type TaskFormValues } from "./schemas";
import { Avatar, Button } from "./ui";

type MotionElementProps<Element extends HTMLElement> = HTMLAttributes<Element> & {
  initial?: Record<string, string | number>;
  animate?: Record<string, string | number>;
  exit?: Record<string, string | number>;
  whileHover?: Record<string, string | number>;
  transition?: { duration?: number };
};

const motion = framerMotion as unknown as {
  section: ComponentType<MotionElementProps<HTMLElement>>;
  article: ComponentType<MotionElementProps<HTMLElement>>;
  div: ComponentType<MotionElementProps<HTMLDivElement>>;
};

const navItems = [
  { label: "Overview", href: "/overview", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "My tasks", href: "/my-tasks", icon: ListTodo, count: "8" },
  { label: "Team", href: "/team", icon: Users },
  { label: "Chat", href: "/chat", icon: MessageCircle, count: "4" },
];

type PageSection = "Overview" | "Projects" | "My tasks" | "Team" | "Chat";

function displayDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${value}T00:00:00`));
}

function sectionDescription(section: PageSection) {
  if (section === "Overview") return "Here’s what’s happening across your workspace today.";
  if (section === "Projects") return "Track milestones, owners, and progress across your portfolio.";
  if (section === "My tasks") return "Your work, organized by status and ready for the next move.";
  if (section === "Chat") return "Group conversations and direct messages, all in one place.";
  return "Meet the people building great work together.";
}

export function Dashboard({ section }: { section: PageSection }) {
  const [workspaceList, setWorkspaceList] = useState(workspaces);
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace>(workspaces[0]);
  const [tasks, setTasks] = useState(seedTasks);
  const [taskFilter, setTaskFilter] = useState(section === "My tasks" ? "Assigned to me" : "All tasks");
  const [searchText, setSearchText] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSent, setInviteSent] = useState(false);
  const [toast, setToast] = useState("");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const visibleTasks = tasks.filter((task) => {
    const matchesSearch = `${task.title} ${task.project}`.toLowerCase().includes(searchText.toLowerCase());
    const matchesFilter = taskFilter === "All tasks"
      || (taskFilter === "Assigned to me" && task.assignees.some((person) => person.id === "maya"))
      || (taskFilter === "Due this week" && task.dueDate <= "2026-12-13");
    return matchesSearch && matchesFilter;
  });

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function moveTask({ active, over }: DragEndEvent) {
    if (!over) return;
    const task = tasks.find((item) => item.id === String(active.id));
    const targetTask = tasks.find((item) => item.id === String(over.id));
    const targetStatus = targetTask?.status ?? taskStatuses.find((status) => status.id === String(over.id))?.id;
    if (!task || !targetStatus || task.status === targetStatus) return;
    setTasks((current) => current.map((item) => item.id === task.id ? { ...item, status: targetStatus as TaskStatus } : item));
  }

  function createTask(values: TaskFormValues) {
    const assignee = members.find((member) => member.id === values.assignee) ?? members[0];
    const task: ProjectTask = {
      id: `task-${Date.now()}`,
      title: values.title,
      project: values.project,
      status: "backlog",
      priority: values.priority,
      dueDate: values.dueDate,
      assignees: [assignee],
    };
    setTasks((current) => [task, ...current]);
    setCreateOpen(false);
    showToast("Task added to To do");
  }

  function createWorkspace(name: string) {
    const nextWorkspace: Workspace = {
      id: `workspace-${Date.now()}`,
      name,
      initials: name.trim().slice(0, 1).toUpperCase(),
      color: "orange",
    };
    setWorkspaceList((current) => [...current, nextWorkspace]);
    setSelectedWorkspace(nextWorkspace);
    setWorkspaceOpen(false);
    showToast(`${name} workspace created`);
  }

  function sendInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!inviteEmail.includes("@")) return;
    setInviteSent(true);
    setInviteEmail("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup"><span className="brand-mark"><Compass size={18} strokeWidth={2.2} /></span><span>northstar</span></div>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild><button className="workspace-trigger" aria-label="Switch workspace"><span className={`workspace-mark workspace-${selectedWorkspace.color}`}>{selectedWorkspace.initials}</span><span className="workspace-copy"><strong>{selectedWorkspace.name}</strong><small>Pro workspace</small></span><ChevronDown size={15} /></button></DropdownMenu.Trigger>
          <DropdownMenu.Portal><DropdownMenu.Content className="dropdown-content workspace-menu" sideOffset={8} align="start">
            <p className="dropdown-label">Your workspaces</p>
            {workspaceList.map((workspace) => <DropdownMenu.Item key={workspace.id} className="dropdown-item" onSelect={() => setSelectedWorkspace(workspace)}><span className={`workspace-mark workspace-${workspace.color}`}>{workspace.initials}</span><span>{workspace.name}</span>{selectedWorkspace.id === workspace.id && <Check size={15} className="menu-check" />}</DropdownMenu.Item>)}
            <DropdownMenu.Separator className="dropdown-separator" />
            <DropdownMenu.Item className="dropdown-item" onSelect={() => setWorkspaceOpen(true)}><Plus size={15} /> Create a workspace</DropdownMenu.Item>
          </DropdownMenu.Content></DropdownMenu.Portal>
        </DropdownMenu.Root>

        <div className="sidebar-label">Workspace</div>
        <nav className="primary-nav" aria-label="Workspace navigation">{navItems.map(({ label, href, icon: Icon, count }) => <Link key={label} href={href} className={`nav-link ${section === label ? "active" : ""}`} aria-label={label} title={label} aria-current={section === label ? "page" : undefined}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{count && <span className="nav-count">{count}</span>}</Link>)}</nav>

        <div className="sidebar-label projects-label">Your projects <button title="Add task" aria-label="Add task" onClick={() => setCreateOpen(true)}><Plus size={15} /></button></div>
        <div className="project-nav">
          <Link href="/projects" className="project-link"><span className="project-dot dot-lime" />Website refresh</Link>
          <Link href="/projects" className="project-link"><span className="project-dot dot-coral" />Q4 launch</Link>
          <Link href="/projects" className="project-link"><span className="project-dot dot-blue" />Product design</Link>
        </div>

        <div className="sidebar-spacer" />
        <div className="sidebar-bottom">
          <div className="storage-card"><div className="storage-heading"><span>Workspace storage</span><span>68%</span></div><div className="storage-track"><span /></div><small>6.8 GB of 10 GB used</small></div>
          <button className="nav-link utility-link" onClick={() => showToast("Help center is coming soon")}><CircleHelp size={17} /><span>Help center</span></button><button className="nav-link utility-link" onClick={() => showToast("Workspace settings are coming soon")}><Settings2 size={17} /><span>Settings</span></button>
          <button className="profile-row" onClick={() => showToast("Profile settings are coming soon")}><Avatar initials="MC" color="rose" name="Maya Chen" /><span className="profile-copy"><strong>Maya Chen</strong><small>Admin</small></span><MoreHorizontal size={17} /></button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar"><div className="breadcrumb"><span>{selectedWorkspace.name}</span><span className="breadcrumb-slash">/</span><strong>{section}</strong></div><div className="topbar-actions"><label className="global-search"><Search size={16} /><input aria-label="Search workspace" placeholder="Search anything..." /><kbd><Command size={11} /> K</kbd></label><Button size="icon" variant="ghost" className="notification-button" aria-label="Notifications" title="Notifications"><Bell size={18} /><i /></Button><Button variant="secondary" size="small" className="invite-button" onClick={() => { setInviteSent(false); setInviteOpen(true); }}><Plus size={15} /> Invite teammates</Button></div></header>

        <div className="page-content">
          <motion.section className="welcome-row" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}><div><div className="eyebrow"><span className="eyebrow-dot" />MONDAY, DECEMBER 7</div><h1>{section === "Overview" ? "Good morning, Maya" : section}</h1><p className="welcome-subtitle">{sectionDescription(section)}</p></div><div className="welcome-actions"><Button variant="secondary" onClick={() => showToast("Showing this week") }><CalendarDays size={16} /> This week <ChevronDown size={14} /></Button><Button variant="primary" onClick={() => setCreateOpen(true)}><Plus size={16} /> New task</Button></div></motion.section>

          {section === "Overview" && <>
          <section className="metric-grid" aria-label="Workspace metrics"><MetricCard label="Open tasks" value={String(tasks.filter((task) => task.status !== "done").length).padStart(2, "0")} delta="12%" note="vs. last week" icon={<ListTodo size={17} />} tone="mint" /><MetricCard label="Completed this week" value="18" delta="8%" note="vs. last week" icon={<CheckCircle2 size={17} />} tone="blue" /><MetricCard label="Active projects" value="04" delta="On track" note="across this workspace" icon={<FolderKanban size={17} />} tone="coral" /><MetricCard label="Team capacity" value="82%" delta="Healthy" note="3 people available" icon={<Users size={17} />} tone="gold" /></section>

          <section className="insights-grid">
            <div className="panel velocity-panel"><div className="panel-heading"><div><div className="section-kicker">PROJECT PULSE</div><h2>Team velocity</h2></div><DropdownMenu.Root><DropdownMenu.Trigger asChild><Button size="small" variant="secondary">Last 6 weeks <ChevronDown size={14} /></Button></DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content className="dropdown-content" align="end"><DropdownMenu.Item className="dropdown-item">Last 6 weeks</DropdownMenu.Item><DropdownMenu.Item className="dropdown-item">Last 3 months</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root></div><div className="velocity-summary"><strong>72</strong><span>tasks completed</span><span className="positive-chip"><ArrowRight size={12} /> 14.8%</span></div><div className="chart-legend"><span><i className="legend-completed" />Completed</span><span><i className="legend-planned" />Planned</span></div><div className="velocity-chart" role="img" aria-label="Team velocity by week, completed versus planned tasks"><ResponsiveContainer width="100%" height="100%"><BarChart accessibilityLayer data={velocity} margin={{ top: 8, right: 2, bottom: 0, left: 0 }}><CartesianGrid vertical={false} stroke="#edf0ed" strokeDasharray="3 5" /><XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: "#99a39c", fontSize: 8 }} tickMargin={7} interval={0} /><YAxis domain={[0, 100]} width={25} axisLine={false} tickLine={false} tick={{ fill: "#a2aaa5", fontSize: 8 }} /><Tooltip cursor={{ fill: "#f4f7f4" }} contentStyle={{ border: "1px solid #e8ece8", borderRadius: 7, fontSize: 10 }} /><Bar dataKey="planned" name="Planned" fill="#dcebe2" radius={[3, 3, 0, 0]} maxBarSize={13} /><Bar dataKey="completed" name="Completed" fill="#4e9677" radius={[3, 3, 0, 0]} maxBarSize={13} /></BarChart></ResponsiveContainer></div></div>

            <div className="panel activity-panel"><div className="panel-heading"><div><div className="section-kicker">LIVE FEED</div><h2>Recent activity</h2></div><Button size="icon" variant="ghost" aria-label="Activity options" title="Activity options"><MoreHorizontal size={19} /></Button></div><div className="activity-list">{activity.map((item) => <div className="activity-item" key={item.id}><Avatar initials={item.initials} color={item.color} name={item.name} /><span className={`activity-marker marker-${item.tone}`}><ActivityIcon size={11} /></span><div className="activity-copy"><p><strong>{item.name}</strong> {item.action} <b>{item.subject}</b></p><small>{item.time}</small></div></div>)}</div><button className="activity-footer" onClick={() => showToast("Showing the latest workspace activity")}>View activity log <ArrowRight size={14} /></button></div>
          </section>
          </>}

          {section === "Projects" && <ProjectsView tasks={tasks} />}
          {section === "Team" && <TeamView onInvite={() => { setInviteSent(false); setInviteOpen(true); }} />}
          {section === "Chat" && <ChatView />}

          {section === "My tasks" && <section className="board-section"><div className="board-heading"><div><div className="section-kicker">MAKE IT HAPPEN</div><h2>My task board <span className="task-total">{visibleTasks.length}</span></h2></div><div className="board-controls"><div className="filter-tabs" role="tablist" aria-label="Filter tasks">{["All tasks", "Assigned to me", "Due this week"].map((filter) => <button key={filter} role="tab" aria-selected={taskFilter === filter} className={taskFilter === filter ? "filter-tab active" : "filter-tab"} onClick={() => setTaskFilter(filter)}>{filter}</button>)}</div><label className="board-search"><Search size={15} /><input aria-label="Filter board" placeholder="Filter tasks" value={searchText} onChange={(event) => setSearchText(event.target.value)} /></label><Button size="icon" variant="secondary" title="Board filters" aria-label="Board filters" onClick={() => showToast("Board filters are up to date")}><Filter size={16} /></Button><Button size="icon" variant="secondary" title="Sort tasks" aria-label="Sort tasks" onClick={() => setTasks((current) => [...current].reverse())}><ArrowDownUp size={16} /></Button></div></div>
            <DndContext sensors={sensors} onDragEnd={moveTask}><div className="kanban-board">{taskStatuses.map((status) => <KanbanColumn key={status.id} status={status.id} label={status.label} color={status.color} tasks={visibleTasks.filter((task) => task.status === status.id)} onAdd={() => setCreateOpen(true)} />)}</div></DndContext>
          </section>}

          <footer className="page-footer"><span><Sparkles size={14} /> Your team is moving at a steady pace</span><button onClick={() => showToast("Workspace report is ready")}>See workspace report <ArrowRight size={13} /></button></footer>
        </div>
      </main>

      <TaskDialog open={createOpen} onOpenChange={setCreateOpen} onCreate={createTask} />
      <Dialog.Root open={inviteOpen} onOpenChange={setInviteOpen}><Dialog.Portal><Dialog.Overlay className="dialog-overlay" /><Dialog.Content className="dialog-content invite-dialog"><Dialog.Close className="dialog-close" aria-label="Close"><X size={17} /></Dialog.Close><div className="dialog-icon"><Users size={19} /></div><Dialog.Title className="dialog-title">Bring your team in</Dialog.Title><Dialog.Description className="dialog-description">Invite a teammate to collaborate in {selectedWorkspace.name}.</Dialog.Description>{inviteSent ? <div className="invite-success"><CheckCircle2 size={20} /><span>Invite sent. They&apos;ll be able to join your workspace shortly.</span></div> : <form className="task-form" onSubmit={sendInvite}><label className="field-label" htmlFor="invite-email">Work email</label><input id="invite-email" className="form-input" type="email" required placeholder="teammate@company.com" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} /><div className="dialog-actions"><Button type="button" variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button><Button type="submit" variant="primary"><Plus size={15} /> Send invite</Button></div></form>}</Dialog.Content></Dialog.Portal></Dialog.Root>
      <WorkspaceDialog open={workspaceOpen} onOpenChange={setWorkspaceOpen} onCreate={createWorkspace} />
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><CheckCircle2 size={17} />{toast}</motion.div>}</AnimatePresence>
    </div>
  );
}

function MetricCard({ label, value, delta, note, icon, tone }: { label: string; value: string; delta: string; note: string; icon: ReactNode; tone: string }) {
  return <motion.article className="metric-card" whileHover={{ y: -2 }} transition={{ duration: 0.16 }}><div className="metric-top"><span>{label}</span><span className={`metric-icon metric-${tone}`}>{icon}</span></div><div className="metric-bottom"><strong>{value}</strong><span className="metric-note"><b className={delta === "Healthy" || delta === "On track" ? "metric-neutral" : "metric-positive"}>{delta}</b><small>{note}</small></span></div></motion.article>;
}

function ProjectsView({ tasks }: { tasks: ProjectTask[] }) {
  const projectColors = ["lime", "coral", "blue", "gold"];
  const descriptions = [
    "A clearer, faster home for every first impression.",
    "A coordinated launch across product and marketing.",
    "A thoughtful system for the next product chapter.",
    "Learn what customers need before we build.",
  ];

  return <section className="projects-view">
    <div className="projects-toolbar"><div><div className="section-kicker">PORTFOLIO</div><h2>Projects in this workspace</h2><p>Shared plans, clear owners, and progress at a glance.</p></div><div className="project-total"><strong>{projects.length}</strong><span>active projects</span></div></div>
    <div className="project-grid">{projects.map((project, index) => {
      const projectTasks = tasks.filter((task) => task.project === project);
      const completed = projectTasks.filter((task) => task.status === "done").length;
      const progress = projectTasks.length ? Math.round((completed / projectTasks.length) * 100) : 0;
      const owners = Array.from(new Map(projectTasks.flatMap((task) => task.assignees).map((member) => [member.id, member])).values());
      return <article className="project-card" key={project}>
        <div className="project-card-heading"><span className={`project-icon project-icon-${projectColors[index]}`}><FolderKanban size={18} /></span><span className="project-status"><i /> On track</span></div>
        <h3>{project}</h3><p className="project-description">{descriptions[index]}</p>
        <div className="project-progress-label"><span>Progress</span><strong>{progress}%</strong></div><div className="project-progress"><span style={{ width: `${progress}%` }} /></div>
        <div className="project-card-meta"><div className="avatar-stack">{owners.map((owner) => <Avatar key={owner.id} initials={owner.initials} color={owner.color} name={owner.name} />)}{owners.length === 0 && <span className="unassigned-avatar">+</span>}</div><span>{completed} / {projectTasks.length} tasks done</span></div>
        <Link className="project-card-link" href="/my-tasks">Open task board <ArrowRight size={14} /></Link>
      </article>;
    })}</div>
  </section>;
}

function TeamView({ onInvite }: { onInvite: () => void }) {
  const roles = ["Workspace admin", "Product designer", "Research lead", "Engineering", "Content strategist"];
  const availability = ["Available", "Focus time", "Available", "In a meeting", "Available"];
  const capacity = [72, 88, 64, 92, 58];

  return <section className="team-view">
    <div className="team-toolbar"><div><div className="section-kicker">PEOPLE & COLLABORATION</div><h2>Your team <span className="task-total">{members.length}</span></h2><p>Who&apos;s here, what they do, and what they&apos;ve been moving forward.</p></div><Button variant="primary" onClick={onInvite}><Plus size={15} /> Invite teammates</Button></div>
    <div className="team-content-grid"><div className="member-grid">{members.map((member, index) => <article className="member-card" key={member.id}><div className="member-card-top"><Avatar initials={member.initials} color={member.color} name={member.name} className="member-avatar" /><span className={`availability availability-${availability[index] === "Available" ? "available" : "busy"}`}><i />{availability[index]}</span></div><h3>{member.name}</h3><p>{roles[index]}</p><div className="member-capacity"><div><span>Weekly capacity</span><strong>{capacity[index]}%</strong></div><div className="capacity-track"><span style={{ width: `${capacity[index]}%` }} /></div></div></article>)}</div>
      <div className="panel team-activity"><div className="panel-heading"><div><div className="section-kicker">COLLABORATION</div><h2>Team activity</h2></div><ActivityIcon size={17} className="team-activity-icon" /></div><div className="activity-list">{activity.map((item) => <div className="activity-item" key={item.id}><Avatar initials={item.initials} color={item.color} name={item.name} /><span className={`activity-marker marker-${item.tone}`}><ActivityIcon size={11} /></span><div className="activity-copy"><p><strong>{item.name}</strong> {item.action} <b>{item.subject}</b></p><small>{item.time}</small></div></div>)}</div><button className="activity-footer" onClick={onInvite}>Add someone to the team <Plus size={14} /></button></div></div>
  </section>;
}

type ChatMessage = {
  id: string;
  sender: string;
  initials: string;
  color: string;
  time: string;
  text: string;
  mine?: boolean;
};

const startingMessages: Record<string, ChatMessage[]> = {
  team: [
    { id: "g1", sender: "Maya Chen", initials: "MC", color: "rose", time: "9:14 AM", text: "Morning team! I pulled together the latest launch notes. What should we unblock first?", mine: true },
    { id: "g2", sender: "Leo Park", initials: "LP", color: "blue", time: "9:18 AM", text: "The new workspace switcher is ready for a quick review. I left the prototype in Product design." },
    { id: "g3", sender: "Amara Okafor", initials: "AO", color: "amber", time: "9:22 AM", text: "I can review after stand-up. The onboarding interviews are all tagged now, too." },
    { id: "g4", sender: "Maya Chen", initials: "MC", color: "rose", time: "9:27 AM", text: "Perfect. Let's aim to close the review before lunch and keep the launch sequence moving.", mine: true },
  ],
  leo: [{ id: "l1", sender: "Leo Park", initials: "LP", color: "blue", time: "Yesterday", text: "Could you take a look at the new switcher flow when you have a minute?" }],
  amara: [{ id: "a1", sender: "Amara Okafor", initials: "AO", color: "amber", time: "10:06 AM", text: "I added the interview themes to the research board. Want me to walk you through them?" }],
  jonah: [{ id: "j1", sender: "Jonah Reed", initials: "JR", color: "violet", time: "Yesterday", text: "The mobile navigation build is ready on my branch." }],
  sofia: [{ id: "s1", sender: "Sofia Alvarez", initials: "SA", color: "teal", time: "8:42 AM", text: "The customer story draft is scheduled for review this afternoon." }],
};

function ChatView() {
  const [selectedChat, setSelectedChat] = useState("team");
  const [messages, setMessages] = useState(startingMessages);
  const [draft, setDraft] = useState("");
  const [conversationQuery, setConversationQuery] = useState("");
  const [newDirectOpen, setNewDirectOpen] = useState(false);
  const person = members.find((member) => member.id === selectedChat);
  const currentMessages = messages[selectedChat] ?? [];
  const filteredMembers = members.filter((member) => member.id !== "maya" && member.name.toLowerCase().includes(conversationQuery.toLowerCase()));
  const showGroupChat = "product team".includes(conversationQuery.toLowerCase());

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const message: ChatMessage = {
      id: `message-${Date.now()}`,
      sender: "Maya Chen",
      initials: "MC",
      color: "rose",
      time: new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date()),
      text,
      mine: true,
    };
    setMessages((current) => ({ ...current, [selectedChat]: [...(current[selectedChat] ?? []), message] }));
    setDraft("");
  }

  return <section className="chat-shell" aria-label="Team chat">
    <aside className="chat-sidebar">
      <div className="chat-sidebar-heading"><div><div className="section-kicker">MESSAGES</div><h2>Inbox</h2></div><button aria-label="New conversation" title="New conversation" onClick={() => setNewDirectOpen(true)}><Plus size={16} /></button></div>
      <div className="chat-search"><Search size={14} /><input aria-label="Search conversations" placeholder="Find a conversation" value={conversationQuery} onChange={(event) => setConversationQuery(event.target.value)} /></div>
      <div className="chat-list-label">GROUP CONVERSATION</div>
      {showGroupChat && <button className={`chat-thread ${selectedChat === "team" ? "selected" : ""}`} onClick={() => setSelectedChat("team")}><span className="group-chat-avatar"><Users size={16} /></span><span className="chat-thread-copy"><strong>Product team</strong><small>Amara: I can review after stand-up...</small></span><span className="chat-thread-time">9:27</span></button>}
      <div className="chat-list-label direct-label">DIRECT MESSAGES <span>{members.length - 1}</span></div>
      <div className="direct-chat-list">{filteredMembers.map((member) => <button key={member.id} className={`chat-thread ${selectedChat === member.id ? "selected" : ""}`} onClick={() => setSelectedChat(member.id)}><span className="chat-presence"><Avatar initials={member.initials} color={member.color} name={member.name} /><i /></span><span className="chat-thread-copy"><strong>{member.name}</strong><small>{(messages[member.id] ?? [])[0]?.text ?? "Start a conversation"}</small></span></button>)}</div>
    </aside>

    <div className="chat-room">
      <header className="chat-room-header">{person ? <Avatar initials={person.initials} color={person.color} name={person.name} className="chat-header-avatar" /> : <span className="group-chat-avatar"><Users size={16} /></span>}<div className="chat-room-title"><h2>{person?.name ?? "Product team"}</h2><p>{person ? "Direct message · Workspace member" : "Group conversation · 5 members"}</p></div><div className="chat-room-actions"><button aria-label="Search messages" title="Search messages"><Search size={17} /></button><button aria-label="Conversation details" title="Conversation details"><MoreHorizontal size={18} /></button></div></header>
      <div className="chat-message-list" aria-live="polite">{currentMessages.map((message, index) => <div key={message.id} className={`chat-message-row ${message.mine ? "mine" : ""}`}><Avatar initials={message.initials} color={message.color} name={message.sender} className="chat-message-avatar" /><div className="chat-message-content"><div className="chat-message-meta"><strong>{message.sender}</strong><time>{message.time}</time></div><p>{message.text}</p></div>{index === currentMessages.length - 1 && <span className="message-read" title="Seen by your team"><Check size={12} /><Check size={12} /></span>}</div>)}{currentMessages.length === 0 && <div className="chat-empty"><MessageCircle size={22} /><p>Start the conversation with {person?.name}.</p></div>}</div>
      <form className="chat-composer" onSubmit={sendMessage}><div className="composer-field"><input aria-label={`Message ${person?.name ?? "Product team"}`} placeholder={`Message ${person ? person.name : "Product team"}...`} value={draft} onChange={(event) => setDraft(event.target.value)} /><span>Enter to send</span></div><div className="composer-actions"><span>Messages are visible to {person ? "you and this teammate" : "everyone in this group"}.</span><Button type="submit" variant="primary" size="icon" aria-label="Send message" title="Send message" disabled={!draft.trim()}><Send size={16} /></Button></div></form>
    </div>
    <Dialog.Root open={newDirectOpen} onOpenChange={setNewDirectOpen}><Dialog.Portal><Dialog.Overlay className="dialog-overlay" /><Dialog.Content className="dialog-content new-chat-dialog"><Dialog.Close className="dialog-close" aria-label="Close"><X size={17} /></Dialog.Close><div className="dialog-icon"><MessageCircle size={18} /></div><Dialog.Title className="dialog-title">Start a direct message</Dialog.Title><Dialog.Description className="dialog-description">Choose a teammate to open a private conversation.</Dialog.Description><div className="chat-contact-list">{members.filter((member) => member.id !== "maya").map((member) => <button className="chat-contact-option" key={member.id} onClick={() => { setSelectedChat(member.id); setNewDirectOpen(false); }}><Avatar initials={member.initials} color={member.color} name={member.name} /><span><strong>{member.name}</strong><small>Workspace member</small></span><ArrowRight size={15} /></button>)}</div></Dialog.Content></Dialog.Portal></Dialog.Root>
  </section>;
}

function KanbanColumn({ status, label, color, tasks, onAdd }: { status: TaskStatus; label: string; color: string; tasks: ProjectTask[]; onAdd: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return <section ref={setNodeRef} className={`kanban-column ${isOver ? "column-over" : ""}`} aria-label={`${label} tasks`}><div className="column-heading"><span className={`column-dot dot-${color}`} /><h3>{label}</h3><span className="column-count">{tasks.length}</span><button aria-label={`Add task to ${label}`} title={`Add task to ${label}`} onClick={onAdd}><Plus size={15} /></button></div><SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}><div className="task-stack">{tasks.map((task) => <TaskCard task={task} key={task.id} />)}{tasks.length === 0 && <div className="empty-column">Drop a task here</div>}</div></SortableContext><button className="add-task-link" onClick={onAdd}><Plus size={14} /> Add task</button></section>;
}

function TaskCard({ task }: { task: ProjectTask }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const style: CSSProperties = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.45 : 1 };
  return <article ref={setNodeRef} style={style} className="task-card" {...attributes} {...listeners}><div className="task-card-top"><span className="task-project"><i className={`project-dot ${task.project === "Q4 launch" ? "dot-coral" : task.project === "Product design" ? "dot-blue" : "dot-lime"}`} />{task.project}</span><button aria-label={`More options for ${task.title}`} title="Task options" onPointerDown={(event) => event.stopPropagation()}><MoreHorizontal size={16} /></button></div><h4>{task.title}</h4><div className="task-meta"><span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span><span className="task-due"><CalendarDays size={13} />{displayDate(task.dueDate)}</span></div><div className="task-card-bottom"><div className="avatar-stack">{task.assignees.map((person) => <Avatar key={person.id} initials={person.initials} color={person.color} name={person.name} />)}</div><span className="task-comments"><FileText size={13} />{task.status === "done" ? "4" : "2"}</span></div></article>;
}

function TaskDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (values: TaskFormValues) => void }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<TaskFormValues>({ resolver: zodResolver(taskSchema), defaultValues: { title: "", project: projects[0], assignee: members[0].id, priority: "Medium", dueDate: "2026-12-12" } });
  function submit(values: TaskFormValues) {
    onCreate(values);
    reset({ title: "", project: projects[0], assignee: members[0].id, priority: "Medium", dueDate: "2026-12-12" });
  }
  return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Overlay className="dialog-overlay" /><Dialog.Content className="dialog-content"><Dialog.Close className="dialog-close" aria-label="Close"><X size={17} /></Dialog.Close><div className="dialog-icon"><ListTodo size={19} /></div><Dialog.Title className="dialog-title">Create a task</Dialog.Title><Dialog.Description className="dialog-description">Add a piece of work to this workspace board.</Dialog.Description><form className="task-form" onSubmit={handleSubmit(submit)}><label className="field-label" htmlFor="task-title">Task name</label><input id="task-title" className="form-input" placeholder="What needs to get done?" {...register("title")} />{errors.title && <span className="field-error">{errors.title.message}</span>}<div className="form-row"><div><label className="field-label" htmlFor="task-project">Project</label><select id="task-project" className="form-input" {...register("project")}>{projects.map((project) => <option key={project}>{project}</option>)}</select>{errors.project && <span className="field-error">{errors.project.message}</span>}</div><div><label className="field-label" htmlFor="task-priority">Priority</label><select id="task-priority" className="form-input" {...register("priority")}><option>Low</option><option>Medium</option><option>High</option></select></div></div><div className="form-row"><div><label className="field-label" htmlFor="task-assignee">Assignee</label><select id="task-assignee" className="form-input" {...register("assignee")}>{members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select>{errors.assignee && <span className="field-error">{errors.assignee.message}</span>}</div><div><label className="field-label" htmlFor="task-due">Due date</label><input id="task-due" className="form-input" type="date" {...register("dueDate")} />{errors.dueDate && <span className="field-error">{errors.dueDate.message}</span>}</div></div><div className="dialog-actions"><Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit" variant="primary"><Plus size={15} /> Create task</Button></div></form></Dialog.Content></Dialog.Portal></Dialog.Root>;
}

function WorkspaceDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (name: string) => void }) {
  const [name, setName] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 3) return;
    onCreate(name.trim());
    setName("");
  }
  return <Dialog.Root open={open} onOpenChange={onOpenChange}><Dialog.Portal><Dialog.Overlay className="dialog-overlay" /><Dialog.Content className="dialog-content"><Dialog.Close className="dialog-close" aria-label="Close"><X size={17} /></Dialog.Close><div className="dialog-icon"><Compass size={19} /></div><Dialog.Title className="dialog-title">Create a workspace</Dialog.Title><Dialog.Description className="dialog-description">Set up a separate home for another team or organization.</Dialog.Description><form className="task-form" onSubmit={submit}><label className="field-label" htmlFor="workspace-name">Workspace name</label><input id="workspace-name" className="form-input" minLength={3} required placeholder="e.g. Acme Design" value={name} onChange={(event) => setName(event.target.value)} /><div className="dialog-actions"><Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit" variant="primary"><Plus size={15} /> Create workspace</Button></div></form></Dialog.Content></Dialog.Portal></Dialog.Root>;
}