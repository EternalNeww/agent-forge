CREATE TABLE "agent_links" (
	"from_agent_id" uuid NOT NULL,
	"to_slug" text NOT NULL,
	CONSTRAINT "agent_links_from_agent_id_to_slug_pk" PRIMARY KEY("from_agent_id","to_slug")
);
--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "category" text;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "notes" text;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "agents_spec" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "integrations" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "connections" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "schedule" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "workflow" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "setup" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "example_run" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "completeness_score" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "agent_links" ADD CONSTRAINT "agent_links_from_agent_id_agents_id_fk" FOREIGN KEY ("from_agent_id") REFERENCES "public"."agents"("id") ON DELETE cascade ON UPDATE no action;