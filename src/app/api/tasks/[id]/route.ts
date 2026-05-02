import { NextResponse } from 'next/server';

import { getCurrentUserId } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { taskUpdateSchema } from '@/lib/validators';

function normalizeText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const existingTask = await prisma.task.findFirst({
    where: { id, userId },
  });

  if (!existingTask) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = taskUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid task details' },
      { status: 400 },
    );
  }

  const updatedTask = await prisma.task.update({
    where: { id },
    data: {
      title: parsed.data.title?.trim(),
      description: parsed.data.description === undefined ? undefined : normalizeText(parsed.data.description),
      status: parsed.data.status,
    },
  });

  return NextResponse.json({ task: updatedTask });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const existingTask = await prisma.task.findFirst({
    where: { id, userId },
  });

  if (!existingTask) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  await prisma.task.delete({
    where: { id },
  });

  return NextResponse.json({ ok: true });
}
