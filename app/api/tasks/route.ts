import { NextRequest, NextResponse } from 'next/server';
import { getAllTasks, createTask } from '@/lib/db';

export async function GET() {
  const tasks = getAllTasks();
  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.title?.trim()) {
    return NextResponse.json({ error: 'Tajuk tugas diperlukan.' }, { status: 400 });
  }

  const task = createTask({
    title: body.title.trim(),
    description: body.description?.trim() || null,
    status: body.status || 'todo',
    priority: body.priority || 'medium',
    due_date: body.due_date || null,
  });

  return NextResponse.json(task, { status: 201 });
}
