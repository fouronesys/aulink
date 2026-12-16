import { seedCurriculum } from "@workspace/db";

const reset = process.argv.includes("--reset");
seedCurriculum({ reset })
  .then((res) => {
    if (!res.seeded) {
      console.log("Seed skipped: data already exists.");
    } else {
      console.log(
        `Aulink Bloque 01 seed completed: ${res.topics} temas, ${res.modules} módulos, ${res.items} hitos, ${res.assignments} evaluaciones.`,
      );
    }
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
