import Link from 'next/link';

import { getCurrentUser } from '@/lib/session';

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/30 bg-cyan-400/10 text-lg font-bold text-cyan-200 shadow-glow transition-transform duration-300 group-hover:-translate-y-0.5">
            T
          </span>
          <span>
            <span className="block text-sm uppercase tracking-[0.35em] text-cyan-200/70">TaskFlow</span>
            <span className="block text-lg font-semibold text-white">Focus your work</span>
          </span>
        </Link>

        <nav className="flex items-center gap-3 text-sm font-medium text-slate-300">
          {user ? (
            <>
              <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-2 text-slate-200 sm:inline-flex">
                {user.name}
              </span>
              <Link
                href="/dashboard"
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-white"
              >
                Dashboard
              </Link>
              <form action="/api/auth/logout" method="post">
                <button
                  type="submit"
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-slate-200 transition hover:border-rose-400/40 hover:bg-rose-400/10 hover:text-white"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-white"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-cyan-400 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                Create account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
