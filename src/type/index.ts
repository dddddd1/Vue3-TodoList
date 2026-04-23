export type Priority = "high" | "medium" | "low";

export type TodoItem = {
  id: number;
  title: string;
  createTime: number;
  priority: Priority;
  deadline: number | null;
};

export type ArchiveItem = TodoItem & { sourceId: number };
