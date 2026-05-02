import { NextResponse } from 'next/server';

import { getCurrentUserId } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { taskCreateSchema } from '@/lib/validators';

function normalizeText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ tasks });
}

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = taskCreateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid task details' },
      { status: 400 },
    );
  }

  const task = await prisma.task.create({
    data: {
      userId,
      title: parsed.data.title.trim(),
      description: normalizeText(parsed.data.description),
      status: parsed.data.status,
    },
  });

  return NextResponse.json({ task }, { status: 201 });
}
