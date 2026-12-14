import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  jsonb,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';

export const experimentKind = pgEnum(
  'experiment_kind',
  ['simulation', 'research'],
);

export const experimentStatus = pgEnum(
  'experiment_status',
  ['draft', 'queued', 'running', 'completed', 'failed', 'cancelled'],
);

export const experiments = pgTable(
  'experiments',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    name: varchar('name', { length: 160 }).notNull(),

    kind: experimentKind('kind').notNull(),

    status: experimentStatus('status')
      .default('draft')
      .notNull(),

    configuration: jsonb('configuration')
      .$type<Record<string, unknown>>()
      .notNull(),

    result: jsonb('result')
      .$type<Record<string, unknown>>(),

    engineVersion: varchar('engine_version', {
      length: 64,
    }).notNull(),

    errorMessage: varchar('error_message', {
      length: 1000,
    }),

    startedAt: timestamp('started_at', {
      withTimezone: true,
    }),

    completedAt: timestamp('completed_at', {
      withTimezone: true,
    }),

    provenance: jsonb('provenance')
      .$type<Record<string, unknown>>(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  table => [
    index('experiments_created_at_idx')
      .on(table.createdAt),
    index('experiments_status_idx')
      .on(table.status),
  ],
);

export type Experiment = typeof experiments.$inferSelect;
export type NewExperiment = typeof experiments.$inferInsert;
