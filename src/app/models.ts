export type TaskStatus = "backlog" | "in-progress" | "review" | "done";
export type TaskPriority = "Low" | "Medium" | "High";

export type Member = {
  id: string;
  name: string;
  initials: string;
  color: string;
};

export type ProjectTask = {
  id: string;
  title: string;
  project: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assignees: Member[];
};

export type Workspace = {
  id: string;
  name: string;
  initials: string;
  color: string;
};