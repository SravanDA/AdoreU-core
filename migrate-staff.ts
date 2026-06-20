import { db } from './src/lib/db'

async function main() {
  console.log('Migrating staff IDs...')
  const services = await db.$queryRaw`SELECT id, staff_id FROM appointment_services WHERE staff_id IS NOT NULL;`
  
  const castedServices = services as any[];
  
  for (const svc of castedServices) {
    if (svc.staff_id) {
      await db.$executeRaw`
        INSERT INTO appointment_service_staff (id, appointment_service_id, staff_id)
        VALUES (gen_random_uuid(), ${svc.id}, ${svc.staff_id})
        ON CONFLICT DO NOTHING;
      `
    }
  }
  
  console.log(`Migrated ${castedServices.length} records.`)
}

main().catch(console.error).finally(() => process.exit(0))
