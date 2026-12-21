import { prisma } from "@/lib/prisma";

let ensurePromise: Promise<void> | null = null;

/**
 * Safely ensures the nullable `categories` TEXT column exists on `Package`
 * so deployments never fail if the SQL migration has not been manually applied yet.
 */
export function ensurePackageCategoriesColumn(): Promise<void> {
  if (!ensurePromise) {
    ensurePromise = (async () => {
      try {
        await prisma.$executeRawUnsafe(
          "ALTER TABLE `Package` ADD COLUMN `categories` TEXT NULL"
        );
      } catch (err: any) {
        const msg = String(err?.message || "");
        // Ignore "Duplicate column name" (MySQL error 1060) or already-exists errors
        if (
          msg.includes("Duplicate column") ||
          msg.includes("1060") ||
          msg.toLowerCase().includes("already exists")
        ) {
          return;
        }
        // Reset so a transient DB error can retry on next request
        ensurePromise = null;
      }
    })();
  }
  return ensurePromise;
}
