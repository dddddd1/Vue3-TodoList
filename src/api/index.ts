import { TodoItem, ArchiveItem, Priority } from "@/type";

const STORAGE_KEY = "vue3-todo-list-db";

type DB = {
  version: number;
  todoId: number;
  todo: TodoItem[];
  archiveId: number;
  archive: ArchiveItem[];
};

const defaultDb: DB = {
  version: 1,
  todoId: 2,
  todo: [
    {
      id: 1,
      title: "小郡肝串串 🍢",
      createTime: 1610182276778,
      priority: "high",
      deadline: Date.now() + 86400000 * 3
    },
    {
      id: 2,
      title: "学会 Vue3.0 😎",
      createTime: 1610182286778,
      priority: "medium",
      deadline: Date.now() + 86400000 * 7
    }
  ],
  archiveId: 1,
  archive: [
    {
      id: 1,
      sourceId: 3,
      title: "Docker 从入门到放弃 😒",
      createTime: 1610182176778,
      priority: "low",
      deadline: null
    }
  ]
};

const storage = localStorage.getItem(STORAGE_KEY);
let db = defaultDb;
if (!storage) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultDb));
} else {
  db = JSON.parse(storage);
}

const proxy = (cb: () => void, timeout = 300) => {
  setTimeout(() => {
    cb();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }, timeout);
};

export const getTodo = () =>
  new Promise<{ todo: TodoItem[]; archive: ArchiveItem[] }>(r => {
    proxy(() => r({ todo: db.todo, archive: db.archive }));
  });

export const createTodo = (
  title: string,
  priority: Priority = "medium",
  deadline: number | null = null
) =>
  new Promise<{ status: true }>(r => {
    proxy(() => {
      db.todo.unshift({
        id: ++db.todoId,
        title,
        createTime: Date.now(),
        priority,
        deadline
      });
      r({ status: true });
    });
  });

export const updateTodo = (
  id: number,
  updates: Partial<Pick<TodoItem, "title" | "priority" | "deadline">>
) =>
  new Promise<{ status: true }>(r => {
    proxy(() => {
      db.todo = db.todo.map(i => {
        if (i.id === id) {
          const updated: TodoItem = { ...i };
          if (updates.title !== undefined) updated.title = updates.title;
          if (updates.priority !== undefined)
            updated.priority = updates.priority;
          if ("deadline" in updates)
            updated.deadline = updates.deadline ?? null;
          return updated;
        }
        return i;
      });
      r({ status: true });
    }, 400);
  });

export const deleteTodo = (id: number) =>
  new Promise<{ status: true }>(r => {
    proxy(() => {
      db.todo = db.todo.filter(i => i.id !== id);
      r({ status: true });
    });
  });

export const createArchive = (archive: TodoItem) =>
  new Promise<{ status: true }>(r => {
    proxy(() => {
      db.archive.unshift({
        ...archive,
        sourceId: archive.id,
        id: ++db.archiveId
      });
      r({ status: true });
    });
  });

export const deleteArchive = (id: number) =>
  new Promise<{ status: true }>(r => {
    proxy(() => {
      db.archive = db.archive.filter(i => i.id !== id);
      r({ status: true });
    });
  });

export const backArchive = (id: number) =>
  new Promise<{ status: true }>(r => {
    proxy(() => {
      db.archive = db.archive.filter(r => {
        if (r.id === id) {
          db.todo.unshift({
            id: r.sourceId,
            title: r.title,
            createTime: r.createTime,
            priority: r.priority,
            deadline: r.deadline
          });
          return false;
        }
        return true;
      });

      r({ status: true });
    });
  });
