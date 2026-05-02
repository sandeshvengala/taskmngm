import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';

import { sessionCookieName, sessionCookieOptions, signSessionToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { registerSchema } from '@/lib/validators';

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid registration details' },
      { status: 400 },
    );
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });

  if (existingUser) {
    return NextResponse.json({ error: 'Email is already in use' }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name.trim(),
      email: parsed.data.email.toLowerCase(),
      passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  const response = NextResponse.json({ user }, { status: 201 });
  response.cookies.set(sessionCookieName, signSessionToken(user.id), sessionCookieOptions());
  return response;
}
