import { asc } from 'drizzle-orm';

import { projects } from '~~/server/database/schema';
import { useDatabase } from '~~/server/utils/database';
import type { Project } from '~~/shared/types/project.js';

export default defineEventHandler(async (): Promise<Project[]> => {
  const rows = await useDatabase()
    .select()
    .from(projects)
    .orderBy(asc(projects.createdAt));

  return rows.map((project) => ({
    id: project.id,
    name: project.name,
    model: project.model,
    ...(project.description ? { description: project.description } : {})
  }));
});
