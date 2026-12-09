import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_pages_footer_group" ADD VALUE 'yasal' BEFORE 'yok';
  ALTER TABLE "orders" ALTER COLUMN "shipping_carrier" SET DEFAULT 'Yurtiçi Kargo';
  ALTER TABLE "orders" ADD COLUMN "consents_pre_info_accepted_at" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "consents_contract_accepted_at" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "consents_kvkk_accepted_at" timestamp(3) with time zone;
  -- Elle eklendi: bir önceki migration bu kolonları silmişti. O siparişler onay kutuları formdayken
  -- verildiği için onay zamanı = sipariş zamanı. Boş veritabanında (yayın) hiçbir satırı etkilemez.
  UPDATE "orders" SET
    "consents_pre_info_accepted_at" = "created_at",
    "consents_contract_accepted_at" = "created_at",
    "consents_kvkk_accepted_at" = "created_at";
  ALTER TABLE "orders" ALTER COLUMN "consents_pre_info_accepted_at" SET NOT NULL;
  ALTER TABLE "orders" ALTER COLUMN "consents_contract_accepted_at" SET NOT NULL;
  ALTER TABLE "orders" ALTER COLUMN "consents_kvkk_accepted_at" SET NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ALTER COLUMN "footer_group" SET DATA TYPE text;
  ALTER TABLE "pages" ALTER COLUMN "footer_group" SET DEFAULT 'kurumsal'::text;
  DROP TYPE "public"."enum_pages_footer_group";
  CREATE TYPE "public"."enum_pages_footer_group" AS ENUM('kurumsal', 'siparis', 'yok');
  ALTER TABLE "pages" ALTER COLUMN "footer_group" SET DEFAULT 'kurumsal'::"public"."enum_pages_footer_group";
  ALTER TABLE "pages" ALTER COLUMN "footer_group" SET DATA TYPE "public"."enum_pages_footer_group" USING "footer_group"::"public"."enum_pages_footer_group";
  ALTER TABLE "orders" ALTER COLUMN "shipping_carrier" DROP DEFAULT;
  ALTER TABLE "orders" DROP COLUMN "consents_pre_info_accepted_at";
  ALTER TABLE "orders" DROP COLUMN "consents_contract_accepted_at";
  ALTER TABLE "orders" DROP COLUMN "consents_kvkk_accepted_at";`)
}
