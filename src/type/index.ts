export type Priority = "low" | "medium" | "high";

export type TodoItem = {
  id: number;
  title: string;
  createTime: number;
  priority: Priority;
  completeTime?: number;
};

export type ArchiveItem = TodoItem & { sourceId: number };
