import { asc } from 'drizzle-orm';

import { models } from '~~/server/database/schema';
import { useDatabase } from '~~/server/utils/database';
import type { TaskStateModel } from '~~/shared/types/task.js';

export default defineEventHandler(async (): Promise<TaskStateModel[]> => {
  const rows = await useDatabase().select().from(models).orderBy(asc(models.createdAt));

  return rows.map((model) => ({
    id: model.id,
    name: model.name ?? undefined,
    states: model.states,
    startState: model.startState ?? undefined,
    logic: model.logic,
    edges: model.edges,
    nodes: model.nodes
  }));
});
