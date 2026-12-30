import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_programmes_colour" AS ENUM('teal', 'amber', 'coral', 'purple', 'green', 'orange', 'navy');
  CREATE TYPE "public"."enum_posts_category" AS ENUM('Community', 'Advice', 'Skills', 'Families', 'Wellbeing', 'Volunteering', 'News');
  CREATE TYPE "public"."enum_reports_kind" AS ENUM('report', 'policy');
  CREATE TYPE "public"."enum_brand_assets_kind" AS ENUM('resource', 'photo');
  CREATE TYPE "public"."enum_volunteer_applications_availability" AS ENUM('weekday-daytimes', 'weekday-evenings', 'weekends');
  ALTER TYPE "public"."enum_team_members_group" ADD VALUE 'leadership' BEFORE 'staff';
  ALTER TYPE "public"."enum_team_members_colour" ADD VALUE 'orange' BEFORE 'navy';
  ALTER TYPE "public"."enum_about_page_values_colour" ADD VALUE 'orange' BEFORE 'navy';
  ALTER TYPE "public"."enum_about_page_timeline_colour" ADD VALUE 'orange' BEFORE 'navy';
  CREATE TABLE "programmes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"schedule" varchar,
  	"colour" "enum_programmes_colour" DEFAULT 'teal' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar,
  	"category" "enum_posts_category" NOT NULL,
  	"published_at" timestamp(3) with time zone NOT NULL,
  	"featured" boolean,
  	"excerpt" varchar NOT NULL,
  	"image_id" integer,
  	"image_caption" varchar,
  	"body" jsonb NOT NULL,
  	"read_minutes" numeric,
  	"author" varchar,
  	"author_role" varchar,
  	"author_bio" varchar,
  	"callout_title" varchar,
  	"callout_text" varchar,
  	"callout_link_label" varchar,
  	"callout_link_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "vacancies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"hours" varchar,
  	"summary" varchar,
  	"closing_date" timestamp(3) with time zone,
  	"url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "press_releases" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"summary" varchar NOT NULL,
  	"url" varchar,
  	"file_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "coverage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"outlet" varchar NOT NULL,
  	"outlet_type" varchar,
  	"headline" varchar NOT NULL,
  	"date" timestamp(3) with time zone,
  	"url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "brand_assets" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"kind" "enum_brand_assets_kind" DEFAULT 'resource' NOT NULL,
  	"title" varchar NOT NULL,
  	"details" varchar,
  	"file_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "volunteer_applications_availability" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_volunteer_applications_availability",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "volunteer_applications_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"programmes_id" integer
  );
  
  CREATE TABLE "home_page_approach" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_volunteer_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "about_page_at_a_glance" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"value" varchar NOT NULL
  );
  
  CREATE TABLE "media_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"boilerplate" varchar,
  	"media_kit_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "sessions_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sessions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "support_needs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "volunteer_roles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_slides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "donations_amounts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "donations" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "sessions_days" CASCADE;
  DROP TABLE "sessions" CASCADE;
  DROP TABLE "support_needs" CASCADE;
  DROP TABLE "volunteer_roles" CASCADE;
  DROP TABLE "home_page_slides" CASCADE;
  DROP TABLE "home_page_steps" CASCADE;
  DROP TABLE "donations_amounts" CASCADE;
  DROP TABLE "donations" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_sessions_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_support_needs_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_volunteer_roles_fk";
  
  ALTER TABLE "home_page" DROP CONSTRAINT IF EXISTS "home_page_visit_image_id_media_id_fk";
  
  ALTER TABLE "about_page" DROP CONSTRAINT IF EXISTS "about_page_story_image_id_media_id_fk";
  
  ALTER TABLE "events" ALTER COLUMN "category" SET DATA TYPE text;
  ALTER TABLE "events" ALTER COLUMN "category" SET DEFAULT 'Community'::text;
  DROP TYPE "public"."enum_events_category";
  CREATE TYPE "public"."enum_events_category" AS ENUM('Community', 'Skills', 'Family', 'Wellbeing', 'Partner briefing');
  ALTER TABLE "events" ALTER COLUMN "category" SET DEFAULT 'Community'::"public"."enum_events_category";
  ALTER TABLE "events" ALTER COLUMN "category" SET DATA TYPE "public"."enum_events_category" USING "category"::"public"."enum_events_category";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_sessions_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_support_needs_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_volunteer_roles_id_idx";
  DROP INDEX IF EXISTS "home_page_visit_image_idx";
  DROP INDEX IF EXISTS "about_page_story_image_idx";
  ALTER TABLE "about_page_values" ALTER COLUMN "description" DROP NOT NULL;
  ALTER TABLE "site_settings" ALTER COLUMN "people_supported" SET DEFAULT '[0,000]';
  ALTER TABLE "site_settings" ALTER COLUMN "volunteers" SET DEFAULT '[000]';
  ALTER TABLE "events" ADD COLUMN "cost" varchar;
  ALTER TABLE "events" ADD COLUMN "registration_url" varchar;
  ALTER TABLE "team_members" ADD COLUMN "area" varchar;
  ALTER TABLE "team_members" ADD COLUMN "email" varchar;
  ALTER TABLE "reports" ADD COLUMN "kind" "enum_reports_kind" DEFAULT 'report' NOT NULL;
  ALTER TABLE "volunteer_applications" ADD COLUMN "postcode" varchar;
  ALTER TABLE "volunteer_applications" ADD COLUMN "any_role" boolean DEFAULT false;
  ALTER TABLE "volunteer_applications" ADD COLUMN "consent" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "programmes_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "posts_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "vacancies_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "press_releases_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "coverage_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "brand_assets_id" integer;
  -- A live site already has a home page row, so required columns need a value for it:
  -- start from the seed's hero copy, then drop the default (the schema has none).
  ALTER TABLE "home_page" ADD COLUMN "hero_eyebrow" varchar DEFAULT 'Community hub · Community Interest Company' NOT NULL;
  ALTER TABLE "home_page" ADD COLUMN "hero_title" varchar DEFAULT 'Practical support, delivered by and for our community.' NOT NULL;
  ALTER TABLE "home_page" ADD COLUMN "hero_body" varchar DEFAULT 'TWCShub brings local people, volunteers and partner organisations together to provide advice, skills and wellbeing support, with every surplus reinvested in the community we serve.' NOT NULL;
  ALTER TABLE "home_page" ALTER COLUMN "hero_eyebrow" DROP DEFAULT;
  ALTER TABLE "home_page" ALTER COLUMN "hero_title" DROP DEFAULT;
  ALTER TABLE "home_page" ALTER COLUMN "hero_body" DROP DEFAULT;
  ALTER TABLE "home_page" ADD COLUMN "hero_image_id" integer;
  ALTER TABLE "home_page" ADD COLUMN "approach_image_id" integer;
  ALTER TABLE "home_page" ADD COLUMN "quote_text" varchar;
  ALTER TABLE "home_page" ADD COLUMN "quote_name" varchar;
  ALTER TABLE "home_page" ADD COLUMN "quote_role" varchar;
  ALTER TABLE "about_page" ADD COLUMN "governance" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "figures_year" varchar DEFAULT '[year]';
  ALTER TABLE "site_settings" ADD COLUMN "partner_organisations" varchar DEFAULT '[00]';
  ALTER TABLE "site_settings" ADD COLUMN "surplus_reinvested" varchar DEFAULT '100%';
  ALTER TABLE "site_settings" ADD COLUMN "press_name" varchar DEFAULT '[Full name]';
  ALTER TABLE "site_settings" ADD COLUMN "press_role" varchar DEFAULT '[Communications role]';
  ALTER TABLE "site_settings" ADD COLUMN "press_email" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "press_phone" varchar DEFAULT '[phone number]';
  ALTER TABLE "site_settings" ADD COLUMN "press_out_of_hours" varchar DEFAULT '[mobile number]';
  ALTER TABLE "site_settings" ADD COLUMN "hire_rates" varchar DEFAULT 'Rates from [amount] per [hour].';
  ALTER TABLE "site_settings" ADD COLUMN "rate_card_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "summary" varchar;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "press_releases" ADD CONSTRAINT "press_releases_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "brand_assets" ADD CONSTRAINT "brand_assets_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "volunteer_applications_availability" ADD CONSTRAINT "volunteer_applications_availability_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."volunteer_applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "volunteer_applications_rels" ADD CONSTRAINT "volunteer_applications_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."volunteer_applications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "volunteer_applications_rels" ADD CONSTRAINT "volunteer_applications_rels_programmes_fk" FOREIGN KEY ("programmes_id") REFERENCES "public"."programmes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_approach" ADD CONSTRAINT "home_page_approach_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_volunteer_benefits" ADD CONSTRAINT "home_page_volunteer_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page_at_a_glance" ADD CONSTRAINT "about_page_at_a_glance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_page" ADD CONSTRAINT "media_page_media_kit_id_media_id_fk" FOREIGN KEY ("media_kit_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "programmes__order_idx" ON "programmes" USING btree ("_order");
  CREATE INDEX "programmes_updated_at_idx" ON "programmes" USING btree ("updated_at");
  CREATE INDEX "programmes_created_at_idx" ON "programmes" USING btree ("created_at");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "posts" USING btree ("slug");
  CREATE INDEX "posts_image_idx" ON "posts" USING btree ("image_id");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE INDEX "vacancies_updated_at_idx" ON "vacancies" USING btree ("updated_at");
  CREATE INDEX "vacancies_created_at_idx" ON "vacancies" USING btree ("created_at");
  CREATE INDEX "press_releases_file_idx" ON "press_releases" USING btree ("file_id");
  CREATE INDEX "press_releases_updated_at_idx" ON "press_releases" USING btree ("updated_at");
  CREATE INDEX "press_releases_created_at_idx" ON "press_releases" USING btree ("created_at");
  CREATE INDEX "coverage_updated_at_idx" ON "coverage" USING btree ("updated_at");
  CREATE INDEX "coverage_created_at_idx" ON "coverage" USING btree ("created_at");
  CREATE INDEX "brand_assets__order_idx" ON "brand_assets" USING btree ("_order");
  CREATE INDEX "brand_assets_file_idx" ON "brand_assets" USING btree ("file_id");
  CREATE INDEX "brand_assets_updated_at_idx" ON "brand_assets" USING btree ("updated_at");
  CREATE INDEX "brand_assets_created_at_idx" ON "brand_assets" USING btree ("created_at");
  CREATE INDEX "volunteer_applications_availability_order_idx" ON "volunteer_applications_availability" USING btree ("order");
  CREATE INDEX "volunteer_applications_availability_parent_idx" ON "volunteer_applications_availability" USING btree ("parent_id");
  CREATE INDEX "volunteer_applications_rels_order_idx" ON "volunteer_applications_rels" USING btree ("order");
  CREATE INDEX "volunteer_applications_rels_parent_idx" ON "volunteer_applications_rels" USING btree ("parent_id");
  CREATE INDEX "volunteer_applications_rels_path_idx" ON "volunteer_applications_rels" USING btree ("path");
  CREATE INDEX "volunteer_applications_rels_programmes_id_idx" ON "volunteer_applications_rels" USING btree ("programmes_id");
  CREATE INDEX "home_page_approach_order_idx" ON "home_page_approach" USING btree ("_order");
  CREATE INDEX "home_page_approach_parent_id_idx" ON "home_page_approach" USING btree ("_parent_id");
  CREATE INDEX "home_page_volunteer_benefits_order_idx" ON "home_page_volunteer_benefits" USING btree ("_order");
  CREATE INDEX "home_page_volunteer_benefits_parent_id_idx" ON "home_page_volunteer_benefits" USING btree ("_parent_id");
  CREATE INDEX "about_page_at_a_glance_order_idx" ON "about_page_at_a_glance" USING btree ("_order");
  CREATE INDEX "about_page_at_a_glance_parent_id_idx" ON "about_page_at_a_glance" USING btree ("_parent_id");
  CREATE INDEX "media_page_media_kit_idx" ON "media_page" USING btree ("media_kit_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_programmes_fk" FOREIGN KEY ("programmes_id") REFERENCES "public"."programmes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_vacancies_fk" FOREIGN KEY ("vacancies_id") REFERENCES "public"."vacancies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_press_releases_fk" FOREIGN KEY ("press_releases_id") REFERENCES "public"."press_releases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_coverage_fk" FOREIGN KEY ("coverage_id") REFERENCES "public"."coverage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_brand_assets_fk" FOREIGN KEY ("brand_assets_id") REFERENCES "public"."brand_assets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_approach_image_id_media_id_fk" FOREIGN KEY ("approach_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_rate_card_id_media_id_fk" FOREIGN KEY ("rate_card_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_programmes_id_idx" ON "payload_locked_documents_rels" USING btree ("programmes_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_vacancies_id_idx" ON "payload_locked_documents_rels" USING btree ("vacancies_id");
  CREATE INDEX "payload_locked_documents_rels_press_releases_id_idx" ON "payload_locked_documents_rels" USING btree ("press_releases_id");
  CREATE INDEX "payload_locked_documents_rels_coverage_id_idx" ON "payload_locked_documents_rels" USING btree ("coverage_id");
  CREATE INDEX "payload_locked_documents_rels_brand_assets_id_idx" ON "payload_locked_documents_rels" USING btree ("brand_assets_id");
  CREATE INDEX "home_page_hero_image_idx" ON "home_page" USING btree ("hero_image_id");
  CREATE INDEX "home_page_approach_image_idx" ON "home_page" USING btree ("approach_image_id");
  CREATE INDEX "site_settings_rate_card_idx" ON "site_settings" USING btree ("rate_card_id");
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "sessions_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "support_needs_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "volunteer_roles_id";
  ALTER TABLE "home_page" DROP COLUMN "autoplay_seconds";
  ALTER TABLE "home_page" DROP COLUMN "visit_image_id";
  ALTER TABLE "about_page" DROP COLUMN "story_image_id";
  ALTER TABLE "site_settings" DROP COLUMN "volunteer_hours";
  DROP TYPE "public"."enum_sessions_days";
  DROP TYPE "public"."enum_sessions_colour";
  DROP TYPE "public"."enum_support_needs_day";
  DROP TYPE "public"."enum_support_needs_colour";
  DROP TYPE "public"."enum_volunteer_roles_colour";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_sessions_days" AS ENUM('mon', 'tue', 'wed', 'thu', 'fri', 'sat');
  CREATE TYPE "public"."enum_sessions_colour" AS ENUM('teal', 'amber', 'coral', 'purple', 'green', 'navy');
  CREATE TYPE "public"."enum_support_needs_day" AS ENUM('mon', 'tue', 'wed', 'thu', 'fri', 'sat');
  CREATE TYPE "public"."enum_support_needs_colour" AS ENUM('teal', 'amber', 'coral', 'purple', 'green', 'navy');
  CREATE TYPE "public"."enum_volunteer_roles_colour" AS ENUM('teal', 'amber', 'coral', 'purple', 'green', 'navy');
  CREATE TABLE "sessions_days" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_sessions_days",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "sessions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"start_time" varchar NOT NULL,
  	"end_time" varchar NOT NULL,
  	"colour" "enum_sessions_colour" DEFAULT 'teal' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "support_needs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"label" varchar NOT NULL,
  	"service" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"when" varchar NOT NULL,
  	"day" "enum_support_needs_day" DEFAULT 'mon' NOT NULL,
  	"colour" "enum_support_needs_colour" DEFAULT 'teal' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "volunteer_roles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"commitment" varchar,
  	"colour" "enum_volunteer_roles_colour" DEFAULT 'teal' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "home_page_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL,
  	"image_id" integer NOT NULL
  );
  
  CREATE TABLE "home_page_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"body" varchar NOT NULL
  );
  
  CREATE TABLE "donations_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"impact" varchar NOT NULL
  );
  
  CREATE TABLE "donations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"monthly_url" varchar,
  	"one_off_url" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "programmes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "posts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "vacancies" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "press_releases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "coverage" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "brand_assets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "volunteer_applications_availability" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "volunteer_applications_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_approach" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_page_volunteer_benefits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_page_at_a_glance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "media_page" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "programmes" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "vacancies" CASCADE;
  DROP TABLE "press_releases" CASCADE;
  DROP TABLE "coverage" CASCADE;
  DROP TABLE "brand_assets" CASCADE;
  DROP TABLE "volunteer_applications_availability" CASCADE;
  DROP TABLE "volunteer_applications_rels" CASCADE;
  DROP TABLE "home_page_approach" CASCADE;
  DROP TABLE "home_page_volunteer_benefits" CASCADE;
  DROP TABLE "about_page_at_a_glance" CASCADE;
  DROP TABLE "media_page" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_programmes_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_posts_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_vacancies_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_press_releases_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_coverage_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_brand_assets_fk";
  
  ALTER TABLE "home_page" DROP CONSTRAINT "home_page_hero_image_id_media_id_fk";
  
  ALTER TABLE "home_page" DROP CONSTRAINT "home_page_approach_image_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_rate_card_id_media_id_fk";
  
  ALTER TABLE "events" ALTER COLUMN "category" SET DATA TYPE text;
  ALTER TABLE "events" ALTER COLUMN "category" SET DEFAULT 'Community'::text;
  DROP TYPE "public"."enum_events_category";
  CREATE TYPE "public"."enum_events_category" AS ENUM('Community', 'Family', 'Wellbeing', 'Skills');
  ALTER TABLE "events" ALTER COLUMN "category" SET DEFAULT 'Community'::"public"."enum_events_category";
  ALTER TABLE "events" ALTER COLUMN "category" SET DATA TYPE "public"."enum_events_category" USING "category"::"public"."enum_events_category";
  ALTER TABLE "team_members" ALTER COLUMN "group" SET DATA TYPE text;
  ALTER TABLE "team_members" ALTER COLUMN "group" SET DEFAULT 'staff'::text;
  DROP TYPE "public"."enum_team_members_group";
  CREATE TYPE "public"."enum_team_members_group" AS ENUM('staff', 'board');
  ALTER TABLE "team_members" ALTER COLUMN "group" SET DEFAULT 'staff'::"public"."enum_team_members_group";
  ALTER TABLE "team_members" ALTER COLUMN "group" SET DATA TYPE "public"."enum_team_members_group" USING "group"::"public"."enum_team_members_group";
  ALTER TABLE "team_members" ALTER COLUMN "colour" SET DATA TYPE text;
  ALTER TABLE "team_members" ALTER COLUMN "colour" SET DEFAULT 'teal'::text;
  DROP TYPE "public"."enum_team_members_colour";
  CREATE TYPE "public"."enum_team_members_colour" AS ENUM('teal', 'amber', 'coral', 'purple', 'green', 'navy');
  ALTER TABLE "team_members" ALTER COLUMN "colour" SET DEFAULT 'teal'::"public"."enum_team_members_colour";
  ALTER TABLE "team_members" ALTER COLUMN "colour" SET DATA TYPE "public"."enum_team_members_colour" USING "colour"::"public"."enum_team_members_colour";
  ALTER TABLE "about_page_values" ALTER COLUMN "colour" SET DATA TYPE text;
  ALTER TABLE "about_page_values" ALTER COLUMN "colour" SET DEFAULT 'teal'::text;
  DROP TYPE "public"."enum_about_page_values_colour";
  CREATE TYPE "public"."enum_about_page_values_colour" AS ENUM('teal', 'amber', 'coral', 'purple', 'green', 'navy');
  ALTER TABLE "about_page_values" ALTER COLUMN "colour" SET DEFAULT 'teal'::"public"."enum_about_page_values_colour";
  ALTER TABLE "about_page_values" ALTER COLUMN "colour" SET DATA TYPE "public"."enum_about_page_values_colour" USING "colour"::"public"."enum_about_page_values_colour";
  ALTER TABLE "about_page_timeline" ALTER COLUMN "colour" SET DATA TYPE text;
  ALTER TABLE "about_page_timeline" ALTER COLUMN "colour" SET DEFAULT 'teal'::text;
  DROP TYPE "public"."enum_about_page_timeline_colour";
  CREATE TYPE "public"."enum_about_page_timeline_colour" AS ENUM('teal', 'amber', 'coral', 'purple', 'green', 'navy');
  ALTER TABLE "about_page_timeline" ALTER COLUMN "colour" SET DEFAULT 'teal'::"public"."enum_about_page_timeline_colour";
  ALTER TABLE "about_page_timeline" ALTER COLUMN "colour" SET DATA TYPE "public"."enum_about_page_timeline_colour" USING "colour"::"public"."enum_about_page_timeline_colour";
  DROP INDEX "payload_locked_documents_rels_programmes_id_idx";
  DROP INDEX "payload_locked_documents_rels_posts_id_idx";
  DROP INDEX "payload_locked_documents_rels_vacancies_id_idx";
  DROP INDEX "payload_locked_documents_rels_press_releases_id_idx";
  DROP INDEX "payload_locked_documents_rels_coverage_id_idx";
  DROP INDEX "payload_locked_documents_rels_brand_assets_id_idx";
  DROP INDEX "home_page_hero_image_idx";
  DROP INDEX "home_page_approach_image_idx";
  DROP INDEX "site_settings_rate_card_idx";
  ALTER TABLE "about_page_values" ALTER COLUMN "description" SET NOT NULL;
  ALTER TABLE "site_settings" ALTER COLUMN "people_supported" SET DEFAULT '[000]';
  ALTER TABLE "site_settings" ALTER COLUMN "volunteers" SET DEFAULT '[00]';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "sessions_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "support_needs_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "volunteer_roles_id" integer;
  ALTER TABLE "home_page" ADD COLUMN "autoplay_seconds" numeric DEFAULT 6;
  ALTER TABLE "home_page" ADD COLUMN "visit_image_id" integer;
  ALTER TABLE "about_page" ADD COLUMN "story_image_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "volunteer_hours" varchar DEFAULT '[000]';
  ALTER TABLE "sessions_days" ADD CONSTRAINT "sessions_days_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_slides" ADD CONSTRAINT "home_page_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_slides" ADD CONSTRAINT "home_page_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_steps" ADD CONSTRAINT "home_page_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "donations_amounts" ADD CONSTRAINT "donations_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."donations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "sessions_days_order_idx" ON "sessions_days" USING btree ("order");
  CREATE INDEX "sessions_days_parent_idx" ON "sessions_days" USING btree ("parent_id");
  CREATE INDEX "sessions_updated_at_idx" ON "sessions" USING btree ("updated_at");
  CREATE INDEX "sessions_created_at_idx" ON "sessions" USING btree ("created_at");
  CREATE INDEX "support_needs__order_idx" ON "support_needs" USING btree ("_order");
  CREATE INDEX "support_needs_updated_at_idx" ON "support_needs" USING btree ("updated_at");
  CREATE INDEX "support_needs_created_at_idx" ON "support_needs" USING btree ("created_at");
  CREATE INDEX "volunteer_roles__order_idx" ON "volunteer_roles" USING btree ("_order");
  CREATE INDEX "volunteer_roles_updated_at_idx" ON "volunteer_roles" USING btree ("updated_at");
  CREATE INDEX "volunteer_roles_created_at_idx" ON "volunteer_roles" USING btree ("created_at");
  CREATE INDEX "home_page_slides_order_idx" ON "home_page_slides" USING btree ("_order");
  CREATE INDEX "home_page_slides_parent_id_idx" ON "home_page_slides" USING btree ("_parent_id");
  CREATE INDEX "home_page_slides_image_idx" ON "home_page_slides" USING btree ("image_id");
  CREATE INDEX "home_page_steps_order_idx" ON "home_page_steps" USING btree ("_order");
  CREATE INDEX "home_page_steps_parent_id_idx" ON "home_page_steps" USING btree ("_parent_id");
  CREATE INDEX "donations_amounts_order_idx" ON "donations_amounts" USING btree ("_order");
  CREATE INDEX "donations_amounts_parent_id_idx" ON "donations_amounts" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sessions_fk" FOREIGN KEY ("sessions_id") REFERENCES "public"."sessions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_support_needs_fk" FOREIGN KEY ("support_needs_id") REFERENCES "public"."support_needs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_volunteer_roles_fk" FOREIGN KEY ("volunteer_roles_id") REFERENCES "public"."volunteer_roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_visit_image_id_media_id_fk" FOREIGN KEY ("visit_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_story_image_id_media_id_fk" FOREIGN KEY ("story_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_sessions_id_idx" ON "payload_locked_documents_rels" USING btree ("sessions_id");
  CREATE INDEX "payload_locked_documents_rels_support_needs_id_idx" ON "payload_locked_documents_rels" USING btree ("support_needs_id");
  CREATE INDEX "payload_locked_documents_rels_volunteer_roles_id_idx" ON "payload_locked_documents_rels" USING btree ("volunteer_roles_id");
  CREATE INDEX "home_page_visit_image_idx" ON "home_page" USING btree ("visit_image_id");
  CREATE INDEX "about_page_story_image_idx" ON "about_page" USING btree ("story_image_id");
  ALTER TABLE "events" DROP COLUMN "cost";
  ALTER TABLE "events" DROP COLUMN "registration_url";
  ALTER TABLE "team_members" DROP COLUMN "area";
  ALTER TABLE "team_members" DROP COLUMN "email";
  ALTER TABLE "reports" DROP COLUMN "kind";
  ALTER TABLE "volunteer_applications" DROP COLUMN "postcode";
  ALTER TABLE "volunteer_applications" DROP COLUMN "any_role";
  ALTER TABLE "volunteer_applications" DROP COLUMN "consent";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "programmes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "posts_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "vacancies_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "press_releases_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "coverage_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "brand_assets_id";
  ALTER TABLE "home_page" DROP COLUMN "hero_eyebrow";
  ALTER TABLE "home_page" DROP COLUMN "hero_title";
  ALTER TABLE "home_page" DROP COLUMN "hero_body";
  ALTER TABLE "home_page" DROP COLUMN "hero_image_id";
  ALTER TABLE "home_page" DROP COLUMN "approach_image_id";
  ALTER TABLE "home_page" DROP COLUMN "quote_text";
  ALTER TABLE "home_page" DROP COLUMN "quote_name";
  ALTER TABLE "home_page" DROP COLUMN "quote_role";
  ALTER TABLE "about_page" DROP COLUMN "governance";
  ALTER TABLE "site_settings" DROP COLUMN "figures_year";
  ALTER TABLE "site_settings" DROP COLUMN "partner_organisations";
  ALTER TABLE "site_settings" DROP COLUMN "surplus_reinvested";
  ALTER TABLE "site_settings" DROP COLUMN "press_name";
  ALTER TABLE "site_settings" DROP COLUMN "press_role";
  ALTER TABLE "site_settings" DROP COLUMN "press_email";
  ALTER TABLE "site_settings" DROP COLUMN "press_phone";
  ALTER TABLE "site_settings" DROP COLUMN "press_out_of_hours";
  ALTER TABLE "site_settings" DROP COLUMN "hire_rates";
  ALTER TABLE "site_settings" DROP COLUMN "rate_card_id";
  ALTER TABLE "site_settings" DROP COLUMN "summary";
  DROP TYPE "public"."enum_programmes_colour";
  DROP TYPE "public"."enum_posts_category";
  DROP TYPE "public"."enum_reports_kind";
  DROP TYPE "public"."enum_brand_assets_kind";
  DROP TYPE "public"."enum_volunteer_applications_availability";`)
}
