import * as z from 'zod';

import { projects } from '~~/server/database/schema';
import { useDatabase } from '~~/server/utils/database';
import type { Project } from '~~/shared/types/project.js';

const projectSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(250),
  model: z.string().uuid(),
  description: z.string().optional()
});

export default defineEventHandler(async (event): Promise<Project> => {
  const project = projectSchema.parse(await readBody(event));
  const [savedProject] = await useDatabase()
    .insert(projects)
    .values({ ...project, description: project.description ?? null })
    .onConflictDoUpdate({
      target: projects.id,
      set: {
        name: project.name,
        model: project.model,
        description: project.description ?? null,
        updatedAt: new Date()
      }
    })
    .returning();

  return {
    id: savedProject!.id,
    name: savedProject!.name,
    model: savedProject!.model,
    ...(savedProject!.description
      ? { description: savedProject!.description }
      : {})
  };
});
