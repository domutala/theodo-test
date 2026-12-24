import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar
} from 'drizzle-orm/pg-core';

import type { TaskStateModel } from '~~/shared/types/task';

export const tasks = pgTable(
  'tasks',
  {
    id: uuid('id').primaryKey(),
    title: varchar('title', { length: 250 }).notNull(),
    description: text('description'),
    state: varchar('state', { length: 255 }),
    project: uuid('project').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [index('tasks_project_idx').on(table.project)]
);

export const models = pgTable('models', {
  id: uuid('id').primaryKey(),
  name: varchar('name', { length: 250 }),
  states: jsonb('states').$type<TaskStateModel['states']>().notNull(),
  startState: varchar('start_state', { length: 255 }),
  logic: jsonb('logic').$type<TaskStateModel['logic']>().notNull(),
  edges: jsonb('edges').$type<TaskStateModel['edges']>().notNull(),
  nodes: jsonb('nodes').$type<TaskStateModel['nodes']>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull()
});

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey(),
    name: varchar('name', { length: 250 }).notNull(),
    model: uuid('model').notNull(),
    description: text('description'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  (table) => [index('projects_model_idx').on(table.model)]
);
