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

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: varchar('email', { length: 254 }).notNull().unique(),
    passwordHash: varchar('password_hash', { length: 512 }).notNull(),
    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
);

export const sessions = pgTable(
  'sessions',
  {
    tokenHash: varchar('token_hash', { length: 64 }).primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', {
      withTimezone: true,
    }).notNull(),
    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  table => [
    index('sessions_user_id_idx').on(table.userId),
    index('sessions_expires_at_idx').on(table.expiresAt),
  ],
);

export const experiments = pgTable(
  'experiments',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    ownerId: uuid('owner_id')
      .references(() => users.id, { onDelete: 'restrict' }),

    workspaceHash: varchar('workspace_hash', {
      length: 64,
    }),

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
    index('experiments_owner_id_idx').on(table.ownerId),
    index('experiments_workspace_hash_idx')
      .on(table.workspaceHash),
    index('experiments_created_at_idx')
      .on(table.createdAt),
    index('experiments_status_idx')
      .on(table.status),
  ],
);

export type Experiment = typeof experiments.$inferSelect;
export type NewExperiment = typeof experiments.$inferInsert;
