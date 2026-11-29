import { MigrationInterface, QueryRunner } from 'typeorm';

const COLUMNS: Array<[string, string]> = [
  ['destination_blockchain_memo', 'VARCHAR(64) NULL'],
  ['return_address', 'VARCHAR(256) NULL'],
  ['return_memo', 'VARCHAR(64) NULL'],
];

export class AddStellarMemoFields1731000000002 implements MigrationInterface {
  name = 'AddStellarMemoFields1731000000002';

  async up(queryRunner: QueryRunner): Promise<void> {
    for (const [column, definition] of COLUMNS) {
      const existing: Array<{ COLUMN_NAME?: string }> = await queryRunner.query(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'transfers' AND COLUMN_NAME = ?`,
        [column],
      );
      if (existing.length > 0) continue;
      await queryRunner.query(`ALTER TABLE transfers ADD COLUMN ${column} ${definition}`);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    for (const [column] of [...COLUMNS].reverse()) {
      await queryRunner.query(`ALTER TABLE transfers DROP COLUMN ${column}`);
    }
  }
}
