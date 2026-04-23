import { TodoItem, ArchiveItem, Priority } from "@/type";

export interface CompletionRate {
  total: number;
  completed: number;
  pending: number;
  completionRate: number;
}

export interface PriorityDistribution {
  priority: Priority;
  count: number;
  percentage: number;
}

export interface TimeStatistics {
  period: string;
  count: number;
}

export interface TaskStatistics {
  completionRate: CompletionRate;
  priorityDistribution: PriorityDistribution[];
  timeStatistics: {
    byDay: TimeStatistics[];
    byWeek: TimeStatistics[];
    byMonth: TimeStatistics[];
  };
  avgCompletionTime: number;
}

export type ChartType = "pie" | "bar" | "line" | "doughnut";
export type DataCategory = "completion" | "priority" | "time";

const priorityOrder: Priority[] = ["low", "medium", "high"];
const priorityLabels: Record<Priority, string> = {
  low: "低优先级",
  medium: "中优先级",
  high: "高优先级"
};

export function getPriorityLabel(priority: Priority): string {
  return priorityLabels[priority];
}

export function calculateCompletionRate(
  todo: TodoItem[],
  archive: ArchiveItem[]
): CompletionRate {
  const total = todo.length + archive.length;
  const completed = archive.length;
  const pending = todo.length;
  const completionRate = total > 0 ? (completed / total) * 100 : 0;

  return {
    total,
    completed,
    pending,
    completionRate
  };
}

export function calculatePriorityDistribution(
  todo: TodoItem[],
  archive: ArchiveItem[]
): PriorityDistribution[] {
  const allItems = [...todo, ...archive];
  const counts: Record<Priority, number> = { low: 0, medium: 0, high: 0 };

  allItems.forEach(item => {
    counts[item.priority] = (counts[item.priority] || 0) + 1;
  });

  const total = allItems.length;
  return priorityOrder.map(priority => ({
    priority,
    count: counts[priority],
    percentage: total > 0 ? (counts[priority] / total) * 100 : 0
  }));
}

function formatDate(
  timestamp: number,
  format: "day" | "week" | "month"
): string {
  const date = new Date(timestamp);
  switch (format) {
    case "day":
      return `${date.getMonth() + 1}/${date.getDate()}`;
    case "week": {
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      return `${weekStart.getMonth() + 1}/${weekStart.getDate()}周`;
    }
    case "month":
      return `${date.getFullYear()}/${date.getMonth() + 1}`;
  }
}

export function calculateTimeStatistics(
  todo: TodoItem[],
  archive: ArchiveItem[]
): {
  byDay: TimeStatistics[];
  byWeek: TimeStatistics[];
  byMonth: TimeStatistics[];
} {
  const allItems = [...todo, ...archive];

  function groupByFormat(format: "day" | "week" | "month"): TimeStatistics[] {
    const groups: Record<string, number> = {};

    allItems.forEach(item => {
      const key = formatDate(item.createTime, format);
      groups[key] = (groups[key] || 0) + 1;
    });

    return Object.entries(groups)
      .map(([period, count]) => ({ period, count }))
      .slice(-7);
  }

  return {
    byDay: groupByFormat("day"),
    byWeek: groupByFormat("week"),
    byMonth: groupByFormat("month")
  };
}

export function calculateAvgCompletionTime(archive: ArchiveItem[]): number {
  if (archive.length === 0) return 0;

  const totalTime = archive.reduce((sum, item) => {
    if (item.completeTime) {
      return sum + (item.completeTime - item.createTime);
    }
    return sum;
  }, 0);

  const completedWithTime = archive.filter(item => item.completeTime).length;
  if (completedWithTime === 0) return 0;

  return totalTime / completedWithTime;
}

export function calculateAllStatistics(
  todo: TodoItem[],
  archive: ArchiveItem[]
): TaskStatistics {
  return {
    completionRate: calculateCompletionRate(todo, archive),
    priorityDistribution: calculatePriorityDistribution(todo, archive),
    timeStatistics: calculateTimeStatistics(todo, archive),
    avgCompletionTime: calculateAvgCompletionTime(archive)
  };
}

export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}天`;
  if (hours > 0) return `${hours}小时`;
  if (minutes > 0) return `${minutes}分钟`;
  return `${seconds}秒`;
}
