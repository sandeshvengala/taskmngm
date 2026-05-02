import Link from 'next/link';
import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/session';

const highlights = [
  {
    title: 'Authentication first',
    description: 'Create accounts, sign in, and keep data scoped to the current user.',
  },
  {
    title: 'Task CRUD',
    description: 'Add, edit, delete, and filter tasks through JSON API routes.',
  },
  {
    title: 'Responsive by design',
    description: 'The layout adapts to phones, tablets, and larger screens without extra setup.',
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();

  if (user) {
    redirect('/dashboard');
  }

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <section className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-100">
            Build, track, and ship your tasks from one dashboard.
          </div>
          <div>
            <h1 className="max-w-3xl text-5xl font-semibold leading-tight text-white sm:text-6xl">
              A focused task manager for full-stack practice.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              TaskFlow demonstrates authentication, protected API routes, CRUD operations, and a responsive dashboard in a single app.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/register" className="rounded-full bg-cyan-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300">
              Create account
            </Link>
            <Link href="/login" className="rounded-full border border-white/10 bg-white/5 px-6 py-3 font-semibold text-slate-100 transition hover:border-cyan-400/30 hover:bg-cyan-400/10">
              Sign in
            </Link>
          </div>
        </div>

        <div className="panel rounded-[2rem] p-6 sm:p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-200/70">What you get</p>
          <div className="mt-6 space-y-4">
            {highlights.map((item) => (
              <article key={item.title} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <h2 className="text-lg font-semibold text-white">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
