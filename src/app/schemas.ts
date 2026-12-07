import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().trim().min(3, "Add a task title with at least 3 characters.").max(90),
  project: z.string().min(1, "Choose a project."),
  assignee: z.string().min(1, "Choose a teammate."),
  priority: z.enum(["Low", "Medium", "High"]),
  dueDate: z.string().min(1, "Choose a due date."),
});

export type TaskFormValues = z.infer<typeof taskSchema>;