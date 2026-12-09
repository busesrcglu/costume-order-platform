import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ALTER COLUMN "footer_group" SET DATA TYPE text;
  ALTER TABLE "pages" ALTER COLUMN "footer_group" SET DEFAULT 'kurumsal'::text;
  DROP TYPE "public"."enum_pages_footer_group";
  CREATE TYPE "public"."enum_pages_footer_group" AS ENUM('kurumsal', 'siparis', 'yok');
  ALTER TABLE "pages" ALTER COLUMN "footer_group" SET DEFAULT 'kurumsal'::"public"."enum_pages_footer_group";
  ALTER TABLE "pages" ALTER COLUMN "footer_group" SET DATA TYPE "public"."enum_pages_footer_group" USING "footer_group"::"public"."enum_pages_footer_group";
  ALTER TABLE "orders" DROP COLUMN "consents_pre_info_accepted_at";
  ALTER TABLE "orders" DROP COLUMN "consents_contract_accepted_at";
  ALTER TABLE "orders" DROP COLUMN "consents_kvkk_accepted_at";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_pages_footer_group" ADD VALUE 'yasal' BEFORE 'yok';
  ALTER TABLE "orders" ADD COLUMN "consents_pre_info_accepted_at" timestamp(3) with time zone NOT NULL;
  ALTER TABLE "orders" ADD COLUMN "consents_contract_accepted_at" timestamp(3) with time zone NOT NULL;
  ALTER TABLE "orders" ADD COLUMN "consents_kvkk_accepted_at" timestamp(3) with time zone NOT NULL;`)
}
