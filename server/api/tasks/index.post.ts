import * as z from 'zod';
import type { Task } from '~~/shared/types/task.js';
import { tasks } from '~~/server/database/schema';
import { useDatabase } from '~~/server/utils/database';

const taskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(250),
  description: z.string().optional(),
  state: z.string().optional(),
  project: z.string().uuid()
});

export default defineEventHandler(async (event): Promise<Task> => {
  const task = await readValidatedBody(event, taskSchema.safeParse);
  if (!task.success) {
    throw createError({ statusCode: 400, statusMessage: 'Tâche invalide.' });
  }

  const database = useDatabase();
  const [savedTask] = await database
    .insert(tasks)
    .values({
      id: task.data.id,
      title: task.data.title,
      description: task.data.description ?? null,
      state: task.data.state ?? null,
      project: task.data.project
    })
    .onConflictDoUpdate({
      target: tasks.id,
      set: {
        title: task.data.title,
        description: task.data.description ?? null,
        state: task.data.state ?? null,
        project: task.data.project,
        updatedAt: new Date()
      }
    })
    .returning();

  return {
    id: savedTask!.id,
    title: savedTask!.title,
    project: savedTask!.project,
    ...(savedTask!.description
      ? { description: savedTask!.description }
      : {}),
    ...(savedTask!.state ? { state: savedTask!.state } : {})
  };
});
