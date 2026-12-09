import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   -- Elle eklendi: numarası boş kayıt varsa NOT NULL'dan önce en sona sırayla numara ver
  UPDATE "categories" c SET "order" = x.n FROM (SELECT id, (SELECT COALESCE(MAX("order"), 0) FROM "categories") + ROW_NUMBER() OVER (ORDER BY id) AS n FROM "categories" WHERE "order" IS NULL) x WHERE c.id = x.id;
  UPDATE "age_groups" a SET "order" = x.n FROM (SELECT id, (SELECT COALESCE(MAX("order"), 0) FROM "age_groups") + ROW_NUMBER() OVER (ORDER BY id) AS n FROM "age_groups" WHERE "order" IS NULL) x WHERE a.id = x.id;
  UPDATE "pages" p SET "footer_order" = x.n FROM (SELECT id, (SELECT COALESCE(MAX("footer_order"), 0) FROM "pages") + ROW_NUMBER() OVER (ORDER BY id) AS n FROM "pages" WHERE "footer_order" IS NULL) x WHERE p.id = x.id;
   ALTER TABLE "categories" ALTER COLUMN "order" DROP DEFAULT;
  ALTER TABLE "categories" ALTER COLUMN "order" SET NOT NULL;
  ALTER TABLE "age_groups" ALTER COLUMN "order" DROP DEFAULT;
  ALTER TABLE "pages" ALTER COLUMN "footer_order" DROP DEFAULT;
  ALTER TABLE "pages" ALTER COLUMN "footer_order" SET NOT NULL;
  CREATE INDEX "categories_order_idx" ON "categories" USING btree ("order");
  CREATE INDEX "age_groups_order_idx" ON "age_groups" USING btree ("order");
  CREATE INDEX "pages_footer_order_idx" ON "pages" USING btree ("footer_order");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "categories_order_idx";
  DROP INDEX "age_groups_order_idx";
  DROP INDEX "pages_footer_order_idx";
  ALTER TABLE "categories" ALTER COLUMN "order" SET DEFAULT 10;
  ALTER TABLE "categories" ALTER COLUMN "order" DROP NOT NULL;
  ALTER TABLE "age_groups" ALTER COLUMN "order" SET DEFAULT 10;
  ALTER TABLE "pages" ALTER COLUMN "footer_order" SET DEFAULT 10;
  ALTER TABLE "pages" ALTER COLUMN "footer_order" DROP NOT NULL;`)
}
