import * as z from 'zod';

import { models } from '~~/server/database/schema';
import { useDatabase } from '~~/server/utils/database';
import type { TaskStateModel } from '~~/shared/types/task.js';

export default defineEventHandler(async (event): Promise<TaskStateModel> => {
  const model = await readBody<TaskStateModel>(event);

  if (
    !model?.id ||
    !model.states ||
    !model.logic ||
    !model.edges ||
    !model.nodes
  ) {
    throw createError({ statusCode: 400, statusMessage: 'Modèle invalide.' });
  }

  z.uuid().parse(model.id);

  const [savedModel] = await useDatabase()
    .insert(models)
    .values({
      id: model.id,
      name: model.name ?? null,
      states: model.states,
      startState: model.startState ?? null,
      logic: model.logic,
      edges: model.edges,
      nodes: model.nodes
    })
    .onConflictDoUpdate({
      target: models.id,
      set: {
        name: model.name ?? null,
        states: model.states,
        startState: model.startState ?? null,
        logic: model.logic,
        edges: model.edges,
        nodes: model.nodes,
        updatedAt: new Date()
      }
    })
    .returning();

  return {
    id: savedModel!.id,
    name: savedModel!.name ?? undefined,
    states: savedModel!.states,
    startState: savedModel!.startState ?? undefined,
    logic: savedModel!.logic,
    edges: savedModel!.edges,
    nodes: savedModel!.nodes
  };
});
