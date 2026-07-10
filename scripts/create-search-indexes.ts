import "dotenv/config"
import { db as prisma } from "../src/lib/db"
async function main() {
  console.log("Creating Full-Text Search Indexes...")

  try {
    // Customers
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS customers_search_idx 
      ON customers USING GIN (to_tsvector('english', full_name || ' ' || coalesce(phone, '') || ' ' || coalesce(email, '') || ' ' || coalesce(notes, '')));
    `
    console.log("✅ Created index on customers")

    // Services
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS services_search_idx 
      ON services USING GIN (to_tsvector('english', name || ' ' || coalesce(description, '')));
    `
    console.log("✅ Created index on services")

    // Team Members
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS team_members_search_idx 
      ON team_members USING GIN (to_tsvector('english', full_name));
    `
    console.log("✅ Created index on team_members")

    // Products
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS products_search_idx 
      ON products USING GIN (to_tsvector('english', name || ' ' || coalesce(sku, '')));
    `
    console.log("✅ Created index on products")

  } catch (error) {
    console.error("Failed to create search indexes:", error)
  }

  console.log("Done.")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
