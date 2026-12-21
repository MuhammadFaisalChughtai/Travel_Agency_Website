import "dotenv/config";
import mysql from "mysql2/promise";

function inferCategories(pkg) {
  const haystack = [
    pkg.title || "",
    pkg.slug || "",
    pkg.travelDates || "",
    pkg.destination || "",
  ]
    .join(" ")
    .toLowerCase();

  const inferred = new Set();

  const isRamadanExplicit =
    /\bramadan\b|\bramdhan\b|\bramazan\b|\bashra\b/.test(haystack);
  const isEidExplicit = /\beid\b/.test(haystack);
  const isEasterExplicit = /\beaster\b|\bapril\b|\bspring\b/.test(haystack);
  const isChristmasExplicit =
    /\bchristmas\b|\bxmas\b|\bdec\b|\bdecember\b|\bfestive\b/.test(haystack);
  const isWinterExplicit =
    /\bwinter\b|\bnov\b|\bnovember\b|\bjan\b|\bjanuary\b|\bfeb\b|\bfebruary\b|\biceland\b|\bnorthern lights\b|\bswiss\b|\balps\b|\bdubai\b/.test(
      haystack
    );
  const isSummerExplicit =
    /\bsummer\b|\bjun\b|\bjune\b|\bjul\b|\bjuly\b|\baug\b|\baugust\b|\bspain\b|\bgreece\b|\bsantorini\b|\bmykonos\b|\bbahamas\b|\bbali\b|\bmaldives\b|\bistanbul\b/.test(
      haystack
    );

  if (isRamadanExplicit) {
    inferred.add("RAMADAN");
    inferred.add("EID");
  }
  if (isEidExplicit) inferred.add("EID");
  if (isEasterExplicit) inferred.add("EASTER");
  if (isChristmasExplicit) {
    inferred.add("CHRISTMAS");
    inferred.add("WINTER");
  }
  if (isWinterExplicit) inferred.add("WINTER");
  if (isSummerExplicit) inferred.add("SUMMER");

  const isFlexible =
    /\bflexible\b|\bthroughout\b|\byear[- ]?round\b|\ball year\b|\b2026\b|\b2027\b/.test(
      haystack
    ) || !(pkg.travelDates || "").trim();

  const isUmrah = pkg.type === "UMRAH" || pkg.type === "Cruise_Umrah";

  if (isFlexible && !isRamadanExplicit) {
    if (isUmrah) {
      inferred.add("EASTER");
      inferred.add("SUMMER");
      inferred.add("WINTER");
      inferred.add("CHRISTMAS");
      inferred.add("RAMADAN");
      inferred.add("EID");
    } else {
      if (inferred.size === 0) {
        inferred.add("EASTER");
        inferred.add("SUMMER");
        inferred.add("WINTER");
        inferred.add("CHRISTMAS");
        inferred.add("RAMADAN");
        inferred.add("EID");
      } else if (
        /\bdubai\b|\bsaudi\b|\bjeddah\b|\bmedina\b|\bmecca\b|\bistanbul\b|\bmaldives\b|\bbali\b/.test(
          haystack
        )
      ) {
        inferred.add("EASTER");
        inferred.add("EID");
        inferred.add("RAMADAN");
        inferred.add("WINTER");
        inferred.add("CHRISTMAS");
      } else {
        inferred.add("EASTER");
        inferred.add("EID");
      }
    }
  }

  if (inferred.size === 0) {
    inferred.add("EASTER");
    inferred.add("SUMMER");
    inferred.add("WINTER");
    inferred.add("CHRISTMAS");
    inferred.add("EID");
    if (isUmrah) inferred.add("RAMADAN");
  }

  return Array.from(inferred);
}

async function main() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  try {
    const [cols] = await conn.query(
      "SHOW COLUMNS FROM `Package` LIKE 'categories'"
    );
    if (cols.length === 0) {
      console.log("Adding `categories` column to `Package` table...");
      await conn.query("ALTER TABLE `Package` ADD COLUMN `categories` TEXT NULL");
      console.log("Column `categories` added successfully.");
    } else {
      console.log("Column `categories` already exists.");
    }

    const [rows] = await conn.query(
      "SELECT id, title, slug, type, destination, travelDates, categories FROM `Package`"
    );
    console.log(`Found ${rows.length} total packages.`);

    let updated = 0;
    const stats = {};

    for (const pkg of rows) {
      if (pkg.type === "HAJJ") continue;

      let cats = [];
      if (pkg.categories && pkg.categories.trim() && pkg.categories.trim() !== "[]") {
        try {
          cats = JSON.parse(pkg.categories);
        } catch {
          cats = [];
        }
      }

      if (cats.length === 0) {
        cats = inferCategories(pkg);
        await conn.query(
          "UPDATE `Package` SET `categories` = ? WHERE `id` = ?",
          [JSON.stringify(cats), pkg.id]
        );
        updated++;
      }

      const group = pkg.type === "HOLIDAY" ? "HOLIDAY" : "UMRAH";
      stats[group] = stats[group] || {};
      for (const c of cats) {
        stats[group][c] = (stats[group][c] || 0) + 1;
      }
    }

    console.log(`Backfilled categories on ${updated} packages.`);
    console.log("Category breakdown:", JSON.stringify(stats, null, 2));
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("Migration error:", err.message);
  process.exit(1);
});
