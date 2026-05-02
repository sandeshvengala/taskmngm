import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AuthForm } from '@/components/auth-form';
import { getCurrentUser } from '@/lib/session';

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect('/dashboard');
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-20">
      <section className="space-y-6">
        <div className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
          Welcome back
        </div>
        <h1 className="max-w-xl text-4xl font-semibold text-white sm:text-5xl">Sign in to continue organizing your tasks.</h1>
        <p className="max-w-xl text-lg leading-8 text-slate-300">
          The dashboard keeps your data private and loads from API routes so you can see the full request flow.
        </p>
        <p className="text-sm text-slate-400">
          New here?{' '}
          <Link href="/register" className="text-cyan-200 underline decoration-cyan-400/40 underline-offset-4">
            Create an account
          </Link>
        </p>
      </section>

      <div>
        <AuthForm mode="login" />
      </div>
    </main>
  );
}
