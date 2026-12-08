CREATE TABLE IF NOT EXISTS "rate_limits" (
	"bucket" text NOT NULL,
	"actor_key" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"hits" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "rate_limits_bucket_actor_key_window_start_pk" PRIMARY KEY("bucket","actor_key","window_start")
);