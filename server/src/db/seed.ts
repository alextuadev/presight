import { faker } from "@faker-js/faker";
import { env } from "../config/env";
import { closeDb, getDb } from "./connection";
import { migrate } from "./schema";
import { HOBBIES, NATIONALITIES } from "./vocab";

// Distribution for "how many hobbies does a user have" (0..10). Biased toward
// 2–6 so most cards show hobbies while still covering the 0 and 10 extremes.
const HOBBY_COUNT_DIST = [
  { weight: 4, value: 0 },
  { weight: 7, value: 1 },
  { weight: 13, value: 2 },
  { weight: 15, value: 3 },
  { weight: 14, value: 4 },
  { weight: 12, value: 5 },
  { weight: 9, value: 6 },
  { weight: 7, value: 7 },
  { weight: 5, value: 8 },
  { weight: 3, value: 9 },
  { weight: 2, value: 10 },
];

const avatarFor = (id: number) =>
  `https://api.dicebear.com/9.x/thumbs/svg?seed=${id}`;

/**
 * Idempotent seed: drops + recreates the schema and repopulates inside a single
 * transaction, so running it twice yields the same clean state. Deterministic
 * (faker is seeded) so counts are reproducible.
 */
export function seedDatabase(count = env.seedCount): void {
  faker.seed(20260606);
  const db = getDb();

  // Build weighted {weight, value:id} choices once (ids match insertion order).
  const natChoices = NATIONALITIES.map((n, i) => ({
    weight: n.weight,
    value: i + 1,
  }));
  const hobbyChoices = HOBBIES.map((h, i) => ({
    weight: h.weight,
    value: i + 1,
  }));

  const run = db.transaction((n: number) => {
    // Drop child → parent to respect FKs, then recreate everything.
    db.exec(`
      DROP TABLE IF EXISTS user_hobbies;
      DROP TABLE IF EXISTS users;
      DROP TABLE IF EXISTS hobbies;
      DROP TABLE IF EXISTS nationalities;
    `);
    migrate(db);

    const insNat = db.prepare(
      "INSERT INTO nationalities (id, name) VALUES (?, ?)",
    );
    NATIONALITIES.forEach((nat, i) => insNat.run(i + 1, nat.name));

    const insHobby = db.prepare("INSERT INTO hobbies (id, name) VALUES (?, ?)");
    HOBBIES.forEach((hobby, i) => insHobby.run(i + 1, hobby.name));

    const insUser = db.prepare(
      `INSERT INTO users (id, avatar, first_name, last_name, age, nationality_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    const insUserHobby = db.prepare(
      "INSERT INTO user_hobbies (user_id, hobby_id) VALUES (?, ?)",
    );

    for (let id = 1; id <= n; id++) {
      insUser.run(
        id,
        avatarFor(id),
        faker.person.firstName(),
        faker.person.lastName(),
        faker.number.int({ min: 18, max: 80 }),
        faker.helpers.weightedArrayElement(natChoices),
      );

      const target = faker.helpers.weightedArrayElement(HOBBY_COUNT_DIST);
      if (target > 0) {
        // Pick `target` DISTINCT hobbies, weighted by popularity.
        const chosen = new Set<number>();
        let guard = 0;
        while (chosen.size < target && guard++ < 100) {
          chosen.add(faker.helpers.weightedArrayElement(hobbyChoices));
        }
        for (const hobbyId of chosen) insUserHobby.run(id, hobbyId);
      }
    }
  });

  run(count);
}

interface CountRow {
  c: number;
}

/** Logs a quick summary so the seed is verifiable at a glance. */
function printSummary(): void {
  const db = getDb();
  const one = (sql: string) => (db.prepare(sql).get() as CountRow).c;

  const users = one("SELECT COUNT(*) c FROM users");
  const nationalities = one("SELECT COUNT(*) c FROM nationalities");
  const hobbies = one("SELECT COUNT(*) c FROM hobbies");
  const links = one("SELECT COUNT(*) c FROM user_hobbies");
  const noHobbies = one(
    "SELECT COUNT(*) c FROM users u WHERE NOT EXISTS (SELECT 1 FROM user_hobbies uh WHERE uh.user_id = u.id)",
  );
  const maxHobbies = one(
    "SELECT COALESCE(MAX(cnt), 0) c FROM (SELECT COUNT(*) cnt FROM user_hobbies GROUP BY user_id)",
  );

  const topNat = db
    .prepare(
      `SELECT n.name AS value, COUNT(*) AS count
       FROM users u JOIN nationalities n ON n.id = u.nationality_id
       GROUP BY n.id ORDER BY count DESC, value ASC LIMIT 5`,
    )
    .all() as { value: string; count: number }[];

  const topHobbies = db
    .prepare(
      `SELECT h.name AS value, COUNT(*) AS count
       FROM user_hobbies uh JOIN hobbies h ON h.id = uh.hobby_id
       GROUP BY h.id ORDER BY count DESC, value ASC LIMIT 5`,
    )
    .all() as { value: string; count: number }[];

  console.log("[seed] done:");
  console.log(`  users=${users}  nationalities=${nationalities}  hobbies=${hobbies}  user_hobbies=${links}`);
  console.log(`  users with 0 hobbies=${noHobbies}  max hobbies/user=${maxHobbies}  avg=${(links / users).toFixed(2)}`);
  console.log(`  top nationalities: ${topNat.map((r) => `${r.value}(${r.count})`).join(", ")}`);
  console.log(`  top hobbies: ${topHobbies.map((r) => `${r.value}(${r.count})`).join(", ")}`);
}

// CLI entry: `yarn seed [count]`
if (require.main === module) {
  const arg = Number(process.argv[2]);
  const count = Number.isInteger(arg) && arg > 0 ? arg : env.seedCount;

  const startedAt = process.hrtime.bigint();
  console.log(`[seed] seeding ${count} users into ${env.dbPath} …`);
  seedDatabase(count);
  const ms = Number(process.hrtime.bigint() - startedAt) / 1e6;

  printSummary();
  console.log(`[seed] completed in ${ms.toFixed(0)}ms`);
  closeDb();
}
