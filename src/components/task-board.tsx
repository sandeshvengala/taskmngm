'use client';

import { useEffect, useMemo, useState } from 'react';

const statusLabels = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
} as const;

const statusBadgeStyles = {
  TODO: 'border-white/10 bg-white/5 text-slate-200',
  IN_PROGRESS: 'border-amber-400/20 bg-amber-400/10 text-amber-100',
  DONE: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-100',
} as const;

type TaskStatus = keyof typeof statusLabels;

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
};

type TaskDraft = {
  title: string;
  description: string;
  status: TaskStatus;
};

const emptyDraft: TaskDraft = {
  title: '',
  description: '',
  status: 'TODO',
};

export function TaskBoard({ user }: { user: { id: string; name: string; email: string } }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState<TaskDraft>(emptyDraft);
  const [editingDraft, setEditingDraft] = useState<TaskDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<TaskStatus | 'ALL'>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadTasks() {
    setLoading(true);
    setError(null);

    const response = await fetch('/api/tasks', { cache: 'no-store' });
    const data = (await response.json().catch(() => null)) as { tasks?: Task[]; error?: string } | null;

    if (!response.ok) {
      setError(data?.error ?? 'Unable to load tasks');
      setTasks([]);
      setLoading(false);
      return;
    }

    setTasks(data?.tasks ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void loadTasks();
  }, []);

  const filteredTasks = useMemo(() => {
    if (filter === 'ALL') {
      return tasks;
    }

    return tasks.filter((task) => task.status === filter);
  }, [filter, tasks]);

  const counts = useMemo(() => {
    return tasks.reduce(
      (accumulator, task) => {
        accumulator[task.status] += 1;
        accumulator.all += 1;
        return accumulator;
      },
      { TODO: 0, IN_PROGRESS: 0, DONE: 0, all: 0 },
    );
  }, [tasks]);

  async function createTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTask),
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      setError(data?.error ?? 'Unable to create task');
      return;
    }

    setNewTask(emptyDraft);
    await loadTasks();
  }

  function startEditing(task: Task) {
    setEditingId(task.id);
    setEditingDraft({
      title: task.title,
      description: task.description ?? '',
      status: task.status,
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setEditingDraft(emptyDraft);
  }

  async function saveTask(taskId: string) {
    setError(null);
    setSavingId(taskId);

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingDraft),
      });

      const data = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        setError(data?.error ?? 'Unable to update task');
        return;
      }

      cancelEditing();
      await loadTasks();
    } finally {
      setSavingId(null);
    }
  }

  async function removeTask(taskId: string) {
    const confirmed = window.confirm('Delete this task?');
    if (!confirmed) {
      return;
    }

    setError(null);

    const response = await fetch(`/api/tasks/${taskId}`, {
      method: 'DELETE',
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      setError(data?.error ?? 'Unable to delete task');
      return;
    }

    if (editingId === taskId) {
      cancelEditing();
    }

    await loadTasks();
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="panel rounded-[2rem] p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-200/70">Workspace</p>
                <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Good to see you, {user.name}.</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                  Create tasks, update progress, and keep ownership clear through the API-backed dashboard.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                <p className="font-medium text-white">Signed in as</p>
                <p>{user.email}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              {[
                ['All', counts.all],
                ['To do', counts.TODO],
                ['In progress', counts.IN_PROGRESS],
                ['Done', counts.DONE],
              ].map(([label, value]) => (
                <div key={label} className="rounded-3xl border border-white/10 bg-slate-950/40 px-4 py-4">
                  <p className="text-sm text-slate-400">{label}</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="panel rounded-[2rem] p-6 sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-white">Task list</h2>
                <p className="mt-1 text-sm text-slate-400">Filter, edit, and remove tasks from the same screen.</p>
              </div>

              <div className="flex flex-wrap gap-2 text-sm">
                {(['ALL', 'TODO', 'IN_PROGRESS', 'DONE'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilter(status)}
                    className={`rounded-full border px-4 py-2 transition ${
                      filter === status
                        ? 'border-cyan-400/40 bg-cyan-400/15 text-cyan-100'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {status === 'ALL' ? 'All tasks' : statusLabels[status]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {loading ? <p className="text-sm text-slate-400">Loading tasks...</p> : null}
              {!loading && filteredTasks.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/10 bg-white/3 p-8 text-center text-sm text-slate-400">
                  No tasks in this view yet.
                </div>
              ) : null}

              {filteredTasks.map((task) => {
                const isEditing = editingId === task.id;
                return (
                  <article key={task.id} className="rounded-[1.75rem] border border-white/10 bg-slate-950/50 p-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <div className="space-y-3">
                            <input
                              value={editingDraft.title}
                              onChange={(event) => setEditingDraft((current) => ({ ...current, title: event.target.value }))}
                              aria-label="Task title"
                              title="Task title"
                              placeholder="Task title"
                              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/60"
                            />
                            <textarea
                              value={editingDraft.description}
                              onChange={(event) => setEditingDraft((current) => ({ ...current, description: event.target.value }))}
                              rows={3}
                              placeholder="Add more detail"
                              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/60"
                            />
                            <select
                              value={editingDraft.status}
                              onChange={(event) => setEditingDraft((current) => ({ ...current, status: event.target.value as TaskStatus }))}
                              aria-label="Task status"
                              title="Task status"
                              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/60"
                            >
                              <option value="TODO">To do</option>
                              <option value="IN_PROGRESS">In progress</option>
                              <option value="DONE">Done</option>
                            </select>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="text-lg font-semibold text-white">{task.title}</h3>
                              <span className={`rounded-full border px-3 py-1 text-xs font-medium ${statusBadgeStyles[task.status]}`}>
                                {statusLabels[task.status]}
                              </span>
                            </div>
                            {task.description ? <p className="mt-3 text-sm leading-6 text-slate-300">{task.description}</p> : null}
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 md:justify-end">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void saveTask(task.id)}
                              disabled={savingId === task.id}
                              className="rounded-2xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-70"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={cancelEditing}
                              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:border-white/20 hover:text-white"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEditing(task)}
                              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:border-cyan-400/30 hover:text-white"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => void removeTask(task.id)}
                              className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-2 text-sm text-rose-100 transition hover:bg-rose-400/20"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span>Created {new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(task.createdAt))}</span>
                      <span>Updated {new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(task.updatedAt))}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="panel h-fit rounded-[2rem] p-6 sm:p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-200/70">Create task</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Capture the next action</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">A quick entry form for tasks that you can refine later from the list.</p>

          <form onSubmit={(event) => void createTask(event)} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-slate-200">
              Title
              <input
                value={newTask.title}
                onChange={(event) => setNewTask((current) => ({ ...current, title: event.target.value }))}
                placeholder="Ship the onboarding flow"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/60"
                required
                minLength={2}
              />
            </label>

            <label className="block text-sm font-medium text-slate-200">
              Description
              <textarea
                value={newTask.description}
                onChange={(event) => setNewTask((current) => ({ ...current, description: event.target.value }))}
                placeholder="Add context, blockers, or the expected result"
                rows={5}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/60"
              />
            </label>

            <label className="block text-sm font-medium text-slate-200">
              Status
              <select
                value={newTask.status}
                onChange={(event) => setNewTask((current) => ({ ...current, status: event.target.value as TaskStatus }))}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-cyan-400/60"
              >
                <option value="TODO">To do</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="DONE">Done</option>
              </select>
            </label>

            {error ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p> : null}

            <button
              type="submit"
              className="w-full rounded-2xl bg-cyan-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300"
            >
              Add task
            </button>
          </form>
        </aside>
      </div>
    </section>
  );
}
