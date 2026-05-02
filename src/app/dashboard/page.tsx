import { redirect } from 'next/navigation';

import { TaskBoard } from '@/components/task-board';
import { getCurrentUser } from '@/lib/session';

export default async function DashboardPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect('/login');
  }

  const authenticatedUser = currentUser!;
  return <TaskBoard user={authenticatedUser} />;
}
