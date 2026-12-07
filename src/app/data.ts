import type { Member, ProjectTask, Workspace } from "./models";

export const workspaces: Workspace[] = [
  { id: "northstar", name: "Northstar Studio", initials: "N", color: "mint" },
  { id: "fieldnotes", name: "Fieldnotes Co.", initials: "F", color: "orange" },
  { id: "orbit", name: "Orbit Labs", initials: "O", color: "blue" },
];

export const members: Member[] = [
  { id: "maya", name: "Maya Chen", initials: "MC", color: "rose" },
  { id: "leo", name: "Leo Park", initials: "LP", color: "blue" },
  { id: "amara", name: "Amara Okafor", initials: "AO", color: "amber" },
  { id: "jonah", name: "Jonah Reed", initials: "JR", color: "violet" },
  { id: "sofia", name: "Sofia Alvarez", initials: "SA", color: "teal" },
];

export const taskStatuses = [
  { id: "backlog", label: "To do", color: "slate" },
  { id: "in-progress", label: "In progress", color: "blue" },
  { id: "review", label: "In review", color: "amber" },
  { id: "done", label: "Done", color: "green" },
] as const;

export const seedTasks: ProjectTask[] = [
  { id: "task-1", title: "Map the onboarding journey", project: "Website refresh", status: "backlog", priority: "High", dueDate: "2026-12-10", assignees: [members[0], members[2]] },
  { id: "task-2", title: "Write launch email sequence", project: "Q4 launch", status: "backlog", priority: "Medium", dueDate: "2026-12-12", assignees: [members[1]] },
  { id: "task-3", title: "Design the new workspace switcher", project: "Product design", status: "in-progress", priority: "High", dueDate: "2026-12-09", assignees: [members[0], members[3]] },
  { id: "task-4", title: "Audit mobile navigation states", project: "Website refresh", status: "in-progress", priority: "Low", dueDate: "2026-12-11", assignees: [members[4]] },
  { id: "task-5", title: "Review component handoff", project: "Product design", status: "review", priority: "Medium", dueDate: "2026-12-08", assignees: [members[2], members[3]] },
  { id: "task-6", title: "Publish the customer story", project: "Q4 launch", status: "done", priority: "Low", dueDate: "2026-12-05", assignees: [members[1], members[4]] },
];

export const velocity = [
  { week: "Nov 10", planned: 54, completed: 38 },
  { week: "Nov 17", planned: 68, completed: 52 },
  { week: "Nov 24", planned: 48, completed: 43 },
  { week: "Dec 01", planned: 78, completed: 64 },
  { week: "Dec 08", planned: 64, completed: 57 },
  { week: "Dec 15", planned: 88, completed: 72 },
  { week: "Dec 22", planned: 72, completed: 60 },
];

export const activity = [
  { id: "a1", name: "Leo Park", initials: "LP", color: "blue", action: "moved", subject: "Launch email sequence", time: "12 min ago", tone: "blue" },
  { id: "a2", name: "Amara Okafor", initials: "AO", color: "amber", action: "commented on", subject: "Workspace switcher", time: "38 min ago", tone: "amber" },
  { id: "a3", name: "Maya Chen", initials: "MC", color: "rose", action: "completed", subject: "Customer story draft", time: "1 hr ago", tone: "green" },
  { id: "a4", name: "Sofia Alvarez", initials: "SA", color: "teal", action: "uploaded a file to", subject: "Mobile navigation", time: "2 hrs ago", tone: "violet" },
];

export const projects = ["Website refresh", "Q4 launch", "Product design", "Customer research"];