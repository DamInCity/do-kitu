import { createDb, categories } from "./index";

const CATEGORIES = [
  { name: "Design & Graphics", slug: "design", icon: "Palette" },
  { name: "Web Development", slug: "web-development", icon: "Code" },
  { name: "Mobile Development", slug: "mobile-development", icon: "Smartphone" },
  { name: "Writing & Translation", slug: "writing", icon: "PenTool" },
  { name: "Video & Animation", slug: "video", icon: "Video" },
  { name: "Music & Audio", slug: "music", icon: "Music" },
  { name: "Digital Marketing", slug: "marketing", icon: "Megaphone" },
  { name: "Data Entry & Admin", slug: "data-entry", icon: "Database" },
  { name: "Virtual Assistant", slug: "virtual-assistant", icon: "Headphones" },
  { name: "Other", slug: "other", icon: "MoreHorizontal" },
];

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }

  const db = createDb(databaseUrl);

  console.log("🌱 Seeding categories...");

  for (const category of CATEGORIES) {
    await db
      .insert(categories)
      .values(category)
      .onConflictDoNothing({ target: categories.slug });
  }

  console.log(`✅ Seeded ${CATEGORIES.length} categories`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
