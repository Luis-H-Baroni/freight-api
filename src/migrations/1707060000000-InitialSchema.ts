import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1707060000000 implements MigrationInterface {
  name = 'InitialSchema1707060000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."user_role_enum" AS ENUM('user', 'manager', 'delivery')`
    );
    await queryRunner.query(
      `CREATE TYPE "public"."order_status_enum" AS ENUM('pending', 'confirmed', 'paid', 'shipped', 'delivered', 'cancelled')`
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payment_method_enum" AS ENUM('credit_card', 'debit_card', 'pix')`
    );
    await queryRunner.query(
      `CREATE TYPE "public"."freight_type_enum" AS ENUM('Normal', 'Sedex', 'Sedex10')`
    );
    await queryRunner.query(`CREATE TYPE "public"."time_clock_type_enum" AS ENUM('entry', 'exit')`);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" SERIAL NOT NULL,
        "name" character varying NOT NULL,
        "phone" character varying NOT NULL,
        "email" character varying NOT NULL,
        "password" character varying NOT NULL,
        "role" "public"."user_role_enum" NOT NULL DEFAULT 'user',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "orders" (
        "id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "origin_zip_code" character varying NOT NULL,
        "destination_zip_code" character varying NOT NULL,
        "weight" decimal(10,2) NOT NULL,
        "freight_type" "public"."freight_type_enum" NOT NULL,
        "distance" integer NOT NULL,
        "price" decimal(10,2) NOT NULL,
        "status" "public"."order_status_enum" NOT NULL DEFAULT 'pending',
        "payment_method" "public"."payment_method_enum",
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_orders_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_orders_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "time_clock" (
        "id" SERIAL NOT NULL,
        "employee_id" integer NOT NULL,
        "type" "public"."time_clock_type_enum" NOT NULL,
        "timestamp" TIMESTAMP NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "FK_time_clock_employee_id" FOREIGN KEY ("employee_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT "PK_time_clock_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX "IDX_orders_user_id" ON "orders" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_orders_status" ON "orders" ("status")`);
    await queryRunner.query(`CREATE INDEX "IDX_orders_created_at" ON "orders" ("created_at" DESC)`);
    await queryRunner.query(
      `CREATE INDEX "IDX_time_clock_employee_id" ON "time_clock" ("employee_id")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_time_clock_timestamp" ON "time_clock" ("timestamp" DESC)`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_time_clock_timestamp"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_time_clock_employee_id"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_orders_created_at"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_orders_status"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_orders_user_id"`);
    await queryRunner.query(`DROP TABLE "public"."time_clock"`);
    await queryRunner.query(`DROP TABLE "public"."orders"`);
    await queryRunner.query(`DROP TABLE "public"."freights"`);
    await queryRunner.query(`DROP TABLE "public"."users"`);
    await queryRunner.query(`DROP TYPE "public"."time_clock_type_enum"`);
    await queryRunner.query(`DROP TYPE "public"."freight_type_enum"`);
    await queryRunner.query(`DROP TYPE "public"."payment_method_enum"`);
    await queryRunner.query(`DROP TYPE "public"."order_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."user_role_enum"`);
  }
}
