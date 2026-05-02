import { cookies } from 'next/headers';

import { prisma } from '@/lib/prisma';
import { sessionCookieName, verifySessionToken } from '@/lib/auth';

export type SessionUser = {
  id: string;
  name: string;
  email: string;
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (!token) {
    return null;
  }

  const userId = verifySessionToken(token);
  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  return user;
}

export async function getCurrentUserId() {
  return (await getCurrentUser())?.id ?? null;
}
