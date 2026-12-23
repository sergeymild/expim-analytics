import type {MigrationInterface, QueryRunner} from 'typeorm'

export class InitialSchema1798024567230 implements MigrationInterface {
  name = 'InitialSchema1798024567230'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "marketplaces" ("id" text PRIMARY KEY NOT NULL, "name" text NOT NULL)`
    )
    await queryRunner.query(
      `CREATE TABLE "products" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sku" text NOT NULL, "name" text NOT NULL, "normalized_name" text NOT NULL, CONSTRAINT "UQ_77c1ab032308b47c2467e3f2a80" UNIQUE ("normalized_name"), CONSTRAINT "UQ_c44ac33a05b144dd0d9ddcf9327" UNIQUE ("sku"))`
    )
    await queryRunner.query(
      `CREATE TABLE "sales" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "product_id" integer NOT NULL, "marketplace_id" text NOT NULL, "external_id" text, "date" text NOT NULL, "quantity" integer NOT NULL, "unit_price" integer NOT NULL, CONSTRAINT "UQ_a0e40f228b6ee5f255a67c2c013" UNIQUE ("marketplace_id", "external_id"), CONSTRAINT "CHK_78225e9d0c4f42ae85fc1255ca" CHECK (unit_price >= 0), CONSTRAINT "CHK_89356178ffddc48bafe083b4c8" CHECK (quantity > 0))`
    )
    await queryRunner.query(`CREATE INDEX "sales_date" ON "sales" ("date") `)
    await queryRunner.query(
      `CREATE INDEX "sales_marketplace" ON "sales" ("marketplace_id") `
    )
    await queryRunner.query(
      `CREATE INDEX "sales_product_date" ON "sales" ("product_id", "date") `
    )
    await queryRunner.query(
      `CREATE TABLE "expenses" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sale_id" integer NOT NULL, "type" text NOT NULL, "amount" integer NOT NULL, CONSTRAINT "CHK_aec08395185cc52809bf5555ff" CHECK (amount >= 0), CONSTRAINT "CHK_d7824a86527c8290aee292ca55" CHECK (type IN ('commission', 'logistics', 'ads')))`
    )
    await queryRunner.query(
      `CREATE INDEX "expenses_sale" ON "expenses" ("sale_id", "type", "amount") `
    )
    await queryRunner.query(
      `CREATE TABLE "purchases" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "product_id" integer NOT NULL, "date" text NOT NULL, "quantity" integer NOT NULL, "unit_cost" integer NOT NULL, CONSTRAINT "CHK_5ca4986c36d05a1f917c73feae" CHECK (unit_cost >= 0), CONSTRAINT "CHK_508e95e3faebd0ad47651e5d48" CHECK (quantity > 0))`
    )
    await queryRunner.query(
      `CREATE INDEX "purchases_date" ON "purchases" ("date") `
    )
    await queryRunner.query(
      `CREATE INDEX "purchases_product_date" ON "purchases" ("product_id", "date") `
    )
    await queryRunner.query(
      `CREATE TABLE "fifo_allocations" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sale_id" integer NOT NULL, "purchase_id" integer NOT NULL, "quantity" integer NOT NULL, "unit_cost" integer NOT NULL, CONSTRAINT "CHK_62bfe56a51adfe42882de08112" CHECK (unit_cost >= 0), CONSTRAINT "CHK_e58d9ae7134c55384417058f3f" CHECK (quantity > 0))`
    )
    await queryRunner.query(
      `CREATE INDEX "fifo_allocations_purchase" ON "fifo_allocations" ("purchase_id", "sale_id", "quantity") `
    )
    await queryRunner.query(
      `CREATE INDEX "fifo_allocations_sale" ON "fifo_allocations" ("sale_id") `
    )
    await queryRunner.query(
      `CREATE TABLE "product_listings" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "product_id" integer NOT NULL, "marketplace_id" text NOT NULL, "external_id" text NOT NULL, CONSTRAINT "UQ_8033907ab8f563e1c3bacf96817" UNIQUE ("marketplace_id", "external_id"))`
    )
    await queryRunner.query(
      `CREATE INDEX "product_listings_product" ON "product_listings" ("product_id") `
    )
    await queryRunner.query(
      `CREATE TABLE "returns" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sale_id" integer NOT NULL, "external_id" text, "date" text NOT NULL, "quantity" integer NOT NULL, "amount" integer NOT NULL, CONSTRAINT "CHK_f23d85ec7e7721c22107657ccd" CHECK (amount >= 0), CONSTRAINT "CHK_98823ae75b2e468e0d78ffc8bf" CHECK (quantity > 0))`
    )
    await queryRunner.query(
      `CREATE INDEX "returns_date" ON "returns" ("date") `
    )
    await queryRunner.query(
      `CREATE INDEX "returns_sale" ON "returns" ("sale_id") `
    )
    await queryRunner.query(`DROP INDEX "sales_date"`)
    await queryRunner.query(`DROP INDEX "sales_marketplace"`)
    await queryRunner.query(`DROP INDEX "sales_product_date"`)
    await queryRunner.query(
      `CREATE TABLE "temporary_sales" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "product_id" integer NOT NULL, "marketplace_id" text NOT NULL, "external_id" text, "date" text NOT NULL, "quantity" integer NOT NULL, "unit_price" integer NOT NULL, CONSTRAINT "UQ_a0e40f228b6ee5f255a67c2c013" UNIQUE ("marketplace_id", "external_id"), CONSTRAINT "CHK_78225e9d0c4f42ae85fc1255ca" CHECK (unit_price >= 0), CONSTRAINT "CHK_89356178ffddc48bafe083b4c8" CHECK (quantity > 0), CONSTRAINT "FK_5015e2759303d7baaf47fc53cc8" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION, CONSTRAINT "FK_76e7bc7ccfc99927d2020cd6307" FOREIGN KEY ("marketplace_id") REFERENCES "marketplaces" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`
    )
    await queryRunner.query(
      `INSERT INTO "temporary_sales"("id", "product_id", "marketplace_id", "external_id", "date", "quantity", "unit_price") SELECT "id", "product_id", "marketplace_id", "external_id", "date", "quantity", "unit_price" FROM "sales"`
    )
    await queryRunner.query(`DROP TABLE "sales"`)
    await queryRunner.query(`ALTER TABLE "temporary_sales" RENAME TO "sales"`)
    await queryRunner.query(`CREATE INDEX "sales_date" ON "sales" ("date") `)
    await queryRunner.query(
      `CREATE INDEX "sales_marketplace" ON "sales" ("marketplace_id") `
    )
    await queryRunner.query(
      `CREATE INDEX "sales_product_date" ON "sales" ("product_id", "date") `
    )
    await queryRunner.query(`DROP INDEX "expenses_sale"`)
    await queryRunner.query(
      `CREATE TABLE "temporary_expenses" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sale_id" integer NOT NULL, "type" text NOT NULL, "amount" integer NOT NULL, CONSTRAINT "CHK_aec08395185cc52809bf5555ff" CHECK (amount >= 0), CONSTRAINT "CHK_d7824a86527c8290aee292ca55" CHECK (type IN ('commission', 'logistics', 'ads')), CONSTRAINT "FK_dec0f271e9e8561bb05efee4140" FOREIGN KEY ("sale_id") REFERENCES "sales" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`
    )
    await queryRunner.query(
      `INSERT INTO "temporary_expenses"("id", "sale_id", "type", "amount") SELECT "id", "sale_id", "type", "amount" FROM "expenses"`
    )
    await queryRunner.query(`DROP TABLE "expenses"`)
    await queryRunner.query(
      `ALTER TABLE "temporary_expenses" RENAME TO "expenses"`
    )
    await queryRunner.query(
      `CREATE INDEX "expenses_sale" ON "expenses" ("sale_id", "type", "amount") `
    )
    await queryRunner.query(`DROP INDEX "purchases_date"`)
    await queryRunner.query(`DROP INDEX "purchases_product_date"`)
    await queryRunner.query(
      `CREATE TABLE "temporary_purchases" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "product_id" integer NOT NULL, "date" text NOT NULL, "quantity" integer NOT NULL, "unit_cost" integer NOT NULL, CONSTRAINT "CHK_5ca4986c36d05a1f917c73feae" CHECK (unit_cost >= 0), CONSTRAINT "CHK_508e95e3faebd0ad47651e5d48" CHECK (quantity > 0), CONSTRAINT "FK_1ce91bd87ddfcecde930deeaab9" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`
    )
    await queryRunner.query(
      `INSERT INTO "temporary_purchases"("id", "product_id", "date", "quantity", "unit_cost") SELECT "id", "product_id", "date", "quantity", "unit_cost" FROM "purchases"`
    )
    await queryRunner.query(`DROP TABLE "purchases"`)
    await queryRunner.query(
      `ALTER TABLE "temporary_purchases" RENAME TO "purchases"`
    )
    await queryRunner.query(
      `CREATE INDEX "purchases_date" ON "purchases" ("date") `
    )
    await queryRunner.query(
      `CREATE INDEX "purchases_product_date" ON "purchases" ("product_id", "date") `
    )
    await queryRunner.query(`DROP INDEX "fifo_allocations_purchase"`)
    await queryRunner.query(`DROP INDEX "fifo_allocations_sale"`)
    await queryRunner.query(
      `CREATE TABLE "temporary_fifo_allocations" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sale_id" integer NOT NULL, "purchase_id" integer NOT NULL, "quantity" integer NOT NULL, "unit_cost" integer NOT NULL, CONSTRAINT "CHK_62bfe56a51adfe42882de08112" CHECK (unit_cost >= 0), CONSTRAINT "CHK_e58d9ae7134c55384417058f3f" CHECK (quantity > 0), CONSTRAINT "FK_37097a3806f0043efe94342e997" FOREIGN KEY ("sale_id") REFERENCES "sales" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION, CONSTRAINT "FK_abc2f3339bbbbfddc3e57d79a93" FOREIGN KEY ("purchase_id") REFERENCES "purchases" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`
    )
    await queryRunner.query(
      `INSERT INTO "temporary_fifo_allocations"("id", "sale_id", "purchase_id", "quantity", "unit_cost") SELECT "id", "sale_id", "purchase_id", "quantity", "unit_cost" FROM "fifo_allocations"`
    )
    await queryRunner.query(`DROP TABLE "fifo_allocations"`)
    await queryRunner.query(
      `ALTER TABLE "temporary_fifo_allocations" RENAME TO "fifo_allocations"`
    )
    await queryRunner.query(
      `CREATE INDEX "fifo_allocations_purchase" ON "fifo_allocations" ("purchase_id", "sale_id", "quantity") `
    )
    await queryRunner.query(
      `CREATE INDEX "fifo_allocations_sale" ON "fifo_allocations" ("sale_id") `
    )
    await queryRunner.query(`DROP INDEX "product_listings_product"`)
    await queryRunner.query(
      `CREATE TABLE "temporary_product_listings" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "product_id" integer NOT NULL, "marketplace_id" text NOT NULL, "external_id" text NOT NULL, CONSTRAINT "UQ_8033907ab8f563e1c3bacf96817" UNIQUE ("marketplace_id", "external_id"), CONSTRAINT "FK_418796745219fa7a9b26459e91a" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION, CONSTRAINT "FK_6eecd68e4a027bae7e9e17b53b6" FOREIGN KEY ("marketplace_id") REFERENCES "marketplaces" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`
    )
    await queryRunner.query(
      `INSERT INTO "temporary_product_listings"("id", "product_id", "marketplace_id", "external_id") SELECT "id", "product_id", "marketplace_id", "external_id" FROM "product_listings"`
    )
    await queryRunner.query(`DROP TABLE "product_listings"`)
    await queryRunner.query(
      `ALTER TABLE "temporary_product_listings" RENAME TO "product_listings"`
    )
    await queryRunner.query(
      `CREATE INDEX "product_listings_product" ON "product_listings" ("product_id") `
    )
    await queryRunner.query(`DROP INDEX "returns_date"`)
    await queryRunner.query(`DROP INDEX "returns_sale"`)
    await queryRunner.query(
      `CREATE TABLE "temporary_returns" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sale_id" integer NOT NULL, "external_id" text, "date" text NOT NULL, "quantity" integer NOT NULL, "amount" integer NOT NULL, CONSTRAINT "CHK_f23d85ec7e7721c22107657ccd" CHECK (amount >= 0), CONSTRAINT "CHK_98823ae75b2e468e0d78ffc8bf" CHECK (quantity > 0), CONSTRAINT "FK_c804e81f1fc1a339ab4982c0179" FOREIGN KEY ("sale_id") REFERENCES "sales" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`
    )
    await queryRunner.query(
      `INSERT INTO "temporary_returns"("id", "sale_id", "external_id", "date", "quantity", "amount") SELECT "id", "sale_id", "external_id", "date", "quantity", "amount" FROM "returns"`
    )
    await queryRunner.query(`DROP TABLE "returns"`)
    await queryRunner.query(
      `ALTER TABLE "temporary_returns" RENAME TO "returns"`
    )
    await queryRunner.query(
      `CREATE INDEX "returns_date" ON "returns" ("date") `
    )
    await queryRunner.query(
      `CREATE INDEX "returns_sale" ON "returns" ("sale_id") `
    )
    await queryRunner.query(
      `CREATE VIEW "sale_metrics" AS SELECT "sale"."id" AS "id", "sale"."date" AS "date", "sale"."product_id" AS "product_id", "sale"."marketplace_id" AS "marketplace_id", "sale"."unit_price" AS "unit_price", "sale"."quantity" AS "quantity", "sale"."quantity" * "sale"."unit_price" AS "revenue", (SELECT COALESCE(SUM("allocation"."quantity" * "allocation"."unit_cost"), 0) FROM "fifo_allocations" "allocation" WHERE "allocation"."sale_id" = "sale"."id") AS "cogs", (SELECT COALESCE(SUM("expense"."amount"), 0) FROM "expenses" "expense" WHERE "expense"."sale_id" = "sale"."id" AND "expense"."type" = 'commission') AS "commission", (SELECT COALESCE(SUM("expense"."amount"), 0) FROM "expenses" "expense" WHERE "expense"."sale_id" = "sale"."id" AND "expense"."type" = 'logistics') AS "logistics", (SELECT COALESCE(SUM("expense"."amount"), 0) FROM "expenses" "expense" WHERE "expense"."sale_id" = "sale"."id" AND "expense"."type" = 'ads') AS "ads" FROM "sales" "sale"`
    )
    await queryRunner.query(
      `INSERT INTO "typeorm_metadata"("database", "schema", "table", "type", "name", "value") VALUES (NULL, NULL, NULL, ?, ?, ?)`,
      [
        'VIEW',
        'sale_metrics',
        'SELECT "sale"."id" AS "id", "sale"."date" AS "date", "sale"."product_id" AS "product_id", "sale"."marketplace_id" AS "marketplace_id", "sale"."unit_price" AS "unit_price", "sale"."quantity" AS "quantity", "sale"."quantity" * "sale"."unit_price" AS "revenue", (SELECT COALESCE(SUM("allocation"."quantity" * "allocation"."unit_cost"), 0) FROM "fifo_allocations" "allocation" WHERE "allocation"."sale_id" = "sale"."id") AS "cogs", (SELECT COALESCE(SUM("expense"."amount"), 0) FROM "expenses" "expense" WHERE "expense"."sale_id" = "sale"."id" AND "expense"."type" = \'commission\') AS "commission", (SELECT COALESCE(SUM("expense"."amount"), 0) FROM "expenses" "expense" WHERE "expense"."sale_id" = "sale"."id" AND "expense"."type" = \'logistics\') AS "logistics", (SELECT COALESCE(SUM("expense"."amount"), 0) FROM "expenses" "expense" WHERE "expense"."sale_id" = "sale"."id" AND "expense"."type" = \'ads\') AS "ads" FROM "sales" "sale"'
      ]
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM "typeorm_metadata" WHERE "type" = ? AND "name" = ?`,
      ['VIEW', 'sale_metrics']
    )
    await queryRunner.query(`DROP VIEW "sale_metrics"`)
    await queryRunner.query(`DROP INDEX "returns_sale"`)
    await queryRunner.query(`DROP INDEX "returns_date"`)
    await queryRunner.query(
      `ALTER TABLE "returns" RENAME TO "temporary_returns"`
    )
    await queryRunner.query(
      `CREATE TABLE "returns" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sale_id" integer NOT NULL, "external_id" text, "date" text NOT NULL, "quantity" integer NOT NULL, "amount" integer NOT NULL, CONSTRAINT "CHK_f23d85ec7e7721c22107657ccd" CHECK (amount >= 0), CONSTRAINT "CHK_98823ae75b2e468e0d78ffc8bf" CHECK (quantity > 0))`
    )
    await queryRunner.query(
      `INSERT INTO "returns"("id", "sale_id", "external_id", "date", "quantity", "amount") SELECT "id", "sale_id", "external_id", "date", "quantity", "amount" FROM "temporary_returns"`
    )
    await queryRunner.query(`DROP TABLE "temporary_returns"`)
    await queryRunner.query(
      `CREATE INDEX "returns_sale" ON "returns" ("sale_id") `
    )
    await queryRunner.query(
      `CREATE INDEX "returns_date" ON "returns" ("date") `
    )
    await queryRunner.query(`DROP INDEX "product_listings_product"`)
    await queryRunner.query(
      `ALTER TABLE "product_listings" RENAME TO "temporary_product_listings"`
    )
    await queryRunner.query(
      `CREATE TABLE "product_listings" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "product_id" integer NOT NULL, "marketplace_id" text NOT NULL, "external_id" text NOT NULL, CONSTRAINT "UQ_8033907ab8f563e1c3bacf96817" UNIQUE ("marketplace_id", "external_id"))`
    )
    await queryRunner.query(
      `INSERT INTO "product_listings"("id", "product_id", "marketplace_id", "external_id") SELECT "id", "product_id", "marketplace_id", "external_id" FROM "temporary_product_listings"`
    )
    await queryRunner.query(`DROP TABLE "temporary_product_listings"`)
    await queryRunner.query(
      `CREATE INDEX "product_listings_product" ON "product_listings" ("product_id") `
    )
    await queryRunner.query(`DROP INDEX "fifo_allocations_sale"`)
    await queryRunner.query(`DROP INDEX "fifo_allocations_purchase"`)
    await queryRunner.query(
      `ALTER TABLE "fifo_allocations" RENAME TO "temporary_fifo_allocations"`
    )
    await queryRunner.query(
      `CREATE TABLE "fifo_allocations" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sale_id" integer NOT NULL, "purchase_id" integer NOT NULL, "quantity" integer NOT NULL, "unit_cost" integer NOT NULL, CONSTRAINT "CHK_62bfe56a51adfe42882de08112" CHECK (unit_cost >= 0), CONSTRAINT "CHK_e58d9ae7134c55384417058f3f" CHECK (quantity > 0))`
    )
    await queryRunner.query(
      `INSERT INTO "fifo_allocations"("id", "sale_id", "purchase_id", "quantity", "unit_cost") SELECT "id", "sale_id", "purchase_id", "quantity", "unit_cost" FROM "temporary_fifo_allocations"`
    )
    await queryRunner.query(`DROP TABLE "temporary_fifo_allocations"`)
    await queryRunner.query(
      `CREATE INDEX "fifo_allocations_sale" ON "fifo_allocations" ("sale_id") `
    )
    await queryRunner.query(
      `CREATE INDEX "fifo_allocations_purchase" ON "fifo_allocations" ("purchase_id", "sale_id", "quantity") `
    )
    await queryRunner.query(`DROP INDEX "purchases_product_date"`)
    await queryRunner.query(`DROP INDEX "purchases_date"`)
    await queryRunner.query(
      `ALTER TABLE "purchases" RENAME TO "temporary_purchases"`
    )
    await queryRunner.query(
      `CREATE TABLE "purchases" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "product_id" integer NOT NULL, "date" text NOT NULL, "quantity" integer NOT NULL, "unit_cost" integer NOT NULL, CONSTRAINT "CHK_5ca4986c36d05a1f917c73feae" CHECK (unit_cost >= 0), CONSTRAINT "CHK_508e95e3faebd0ad47651e5d48" CHECK (quantity > 0))`
    )
    await queryRunner.query(
      `INSERT INTO "purchases"("id", "product_id", "date", "quantity", "unit_cost") SELECT "id", "product_id", "date", "quantity", "unit_cost" FROM "temporary_purchases"`
    )
    await queryRunner.query(`DROP TABLE "temporary_purchases"`)
    await queryRunner.query(
      `CREATE INDEX "purchases_product_date" ON "purchases" ("product_id", "date") `
    )
    await queryRunner.query(
      `CREATE INDEX "purchases_date" ON "purchases" ("date") `
    )
    await queryRunner.query(`DROP INDEX "expenses_sale"`)
    await queryRunner.query(
      `ALTER TABLE "expenses" RENAME TO "temporary_expenses"`
    )
    await queryRunner.query(
      `CREATE TABLE "expenses" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "sale_id" integer NOT NULL, "type" text NOT NULL, "amount" integer NOT NULL, CONSTRAINT "CHK_aec08395185cc52809bf5555ff" CHECK (amount >= 0), CONSTRAINT "CHK_d7824a86527c8290aee292ca55" CHECK (type IN ('commission', 'logistics', 'ads')))`
    )
    await queryRunner.query(
      `INSERT INTO "expenses"("id", "sale_id", "type", "amount") SELECT "id", "sale_id", "type", "amount" FROM "temporary_expenses"`
    )
    await queryRunner.query(`DROP TABLE "temporary_expenses"`)
    await queryRunner.query(
      `CREATE INDEX "expenses_sale" ON "expenses" ("sale_id", "type", "amount") `
    )
    await queryRunner.query(`DROP INDEX "sales_product_date"`)
    await queryRunner.query(`DROP INDEX "sales_marketplace"`)
    await queryRunner.query(`DROP INDEX "sales_date"`)
    await queryRunner.query(`ALTER TABLE "sales" RENAME TO "temporary_sales"`)
    await queryRunner.query(
      `CREATE TABLE "sales" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "product_id" integer NOT NULL, "marketplace_id" text NOT NULL, "external_id" text, "date" text NOT NULL, "quantity" integer NOT NULL, "unit_price" integer NOT NULL, CONSTRAINT "UQ_a0e40f228b6ee5f255a67c2c013" UNIQUE ("marketplace_id", "external_id"), CONSTRAINT "CHK_78225e9d0c4f42ae85fc1255ca" CHECK (unit_price >= 0), CONSTRAINT "CHK_89356178ffddc48bafe083b4c8" CHECK (quantity > 0))`
    )
    await queryRunner.query(
      `INSERT INTO "sales"("id", "product_id", "marketplace_id", "external_id", "date", "quantity", "unit_price") SELECT "id", "product_id", "marketplace_id", "external_id", "date", "quantity", "unit_price" FROM "temporary_sales"`
    )
    await queryRunner.query(`DROP TABLE "temporary_sales"`)
    await queryRunner.query(
      `CREATE INDEX "sales_product_date" ON "sales" ("product_id", "date") `
    )
    await queryRunner.query(
      `CREATE INDEX "sales_marketplace" ON "sales" ("marketplace_id") `
    )
    await queryRunner.query(`CREATE INDEX "sales_date" ON "sales" ("date") `)
    await queryRunner.query(`DROP INDEX "returns_sale"`)
    await queryRunner.query(`DROP INDEX "returns_date"`)
    await queryRunner.query(`DROP TABLE "returns"`)
    await queryRunner.query(`DROP INDEX "product_listings_product"`)
    await queryRunner.query(`DROP TABLE "product_listings"`)
    await queryRunner.query(`DROP INDEX "fifo_allocations_sale"`)
    await queryRunner.query(`DROP INDEX "fifo_allocations_purchase"`)
    await queryRunner.query(`DROP TABLE "fifo_allocations"`)
    await queryRunner.query(`DROP INDEX "purchases_product_date"`)
    await queryRunner.query(`DROP INDEX "purchases_date"`)
    await queryRunner.query(`DROP TABLE "purchases"`)
    await queryRunner.query(`DROP INDEX "expenses_sale"`)
    await queryRunner.query(`DROP TABLE "expenses"`)
    await queryRunner.query(`DROP INDEX "sales_product_date"`)
    await queryRunner.query(`DROP INDEX "sales_marketplace"`)
    await queryRunner.query(`DROP INDEX "sales_date"`)
    await queryRunner.query(`DROP TABLE "sales"`)
    await queryRunner.query(`DROP TABLE "products"`)
    await queryRunner.query(`DROP TABLE "marketplaces"`)
  }
}
