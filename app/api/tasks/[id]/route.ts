import { NextRequest, NextResponse } from 'next/server';
import { updateTask, deleteTask } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const task = updateTask(Number(id), {
    title: body.title?.trim(),
    description: body.description?.trim() || null,
    status: body.status,
    priority: body.priority,
    due_date: body.due_date || null,
  });

  if (!task) {
    return NextResponse.json({ error: 'Tugas tidak dijumpai.' }, { status: 404 });
  }

  return NextResponse.json(task);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const success = deleteTask(Number(id));

  if (!success) {
    return NextResponse.json({ error: 'Tugas tidak dijumpai.' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
