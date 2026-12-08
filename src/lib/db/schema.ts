import { sql } from "drizzle-orm";
import {
  boolean,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { BuildAgent, Connection, ExampleRun, Integration, Routine, Schedule, SetupSpec, Skill, WorkflowStep } from "@/lib/build-spec";
import type { AgentTool } from "@/lib/data/types";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  githubId: text("github_id").notNull().unique(),
  username: text("username").notNull().unique(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const agents = pgTable(
  "agents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    content: text("content").notNull(),
    contentHash: text("content_hash").notNull(),
    tags: text("tags").array().notNull().default(sql`'{}'::text[]`),
    tools: jsonb("tools").$type<AgentTool[]>().notNull().default(sql`'[]'::jsonb`),
    models: text("models").array().notNull().default(sql`'{}'::text[]`),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    copiesCount: integer("copies_count").notNull().default(0),
    forksCount: integer("forks_count").notNull().default(0),
    likesCount: integer("likes_count").notNull().default(0),
    views: integer("views").notNull().default(0),
    verified: boolean("verified").notNull().default(false),
    suspicious: boolean("suspicious").notNull().default(false),
    license: text("license"),
    version: text("version").notNull().default("0.1.0"),
    category: text("category"),
    notes: text("notes"),
    agentsSpec: jsonb("agents_spec").$type<BuildAgent[]>().notNull().default(sql`'[]'::jsonb`),
    integrations: jsonb("integrations").$type<Integration[]>().notNull().default(sql`'[]'::jsonb`),
    connections: jsonb("connections").$type<Connection[]>().notNull().default(sql`'[]'::jsonb`),
    schedule: jsonb("schedule").$type<Schedule>().notNull().default(sql`'{}'::jsonb`),
    workflow: jsonb("workflow").$type<WorkflowStep[]>().notNull().default(sql`'[]'::jsonb`),
    setup: jsonb("setup").$type<SetupSpec>().notNull().default(sql`'{}'::jsonb`),
    exampleRun: jsonb("example_run").$type<ExampleRun>().notNull().default(sql`'{}'::jsonb`),
    skills: jsonb("skills").$type<Skill[]>().notNull().default(sql`'[]'::jsonb`),
    routines: jsonb("routines").$type<Routine[]>().notNull().default(sql`'[]'::jsonb`),
    completenessScore: integer("completeness_score").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    foreignKey({
      columns: [table.parentId],
      foreignColumns: [table.id],
      name: "agents_parent_id_fkey",
    }).onDelete("set null"),
    index("agents_author_id_idx").on(table.authorId),
    index("agents_likes_idx").on(table.likesCount),
    index("agents_copies_idx").on(table.copiesCount),
  ],
);

export const agentLinks = pgTable(
  "agent_links",
  {
    fromAgentId: uuid("from_agent_id")
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
    toSlug: text("to_slug").notNull(),
  },
  (table) => [primaryKey({ columns: [table.fromAgentId, table.toSlug] })],
);

export const likes = pgTable(
  "likes",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    agentId: uuid("agent_id")
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.agentId] }),
    index("likes_agent_created_idx").on(table.agentId, table.createdAt),
  ],
);

export const copyEvents = pgTable(
  "copy_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    agentId: uuid("agent_id")
      .notNull()
      .references(() => agents.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    ipHash: text("ip_hash"),
  },
  (table) => [index("copy_events_agent_created_idx").on(table.agentId, table.createdAt)],
);

export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  agentId: uuid("agent_id")
    .notNull()
    .references(() => agents.id, { onDelete: "cascade" }),
  reporterId: uuid("reporter_id").references(() => users.id, { onDelete: "set null" }),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const rateLimits = pgTable(
  "rate_limits",
  {
    bucket: text("bucket").notNull(),
    actorKey: text("actor_key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    hits: integer("hits").notNull().default(1),
  },
  (table) => [primaryKey({ columns: [table.bucket, table.actorKey, table.windowStart] })],
);

export const drafts = pgTable(
  "drafts",
  {
    id: text("id").primaryKey(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    claimedAt: timestamp("claimed_at", { withTimezone: true }),
    claimedBy: uuid("claimed_by").references(() => users.id, { onDelete: "set null" }),
    ipHash: text("ip_hash"),
  },
  (table) => [index("drafts_expires_at_idx").on(table.expiresAt)],
);
