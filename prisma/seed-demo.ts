// AdoreU — Realistic Demo Seed
// 50 customers, 20 services, 6 staff, 30 appointments, visits, invoices, payments
// Run: npx tsx prisma/seed-demo.ts

import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"

const adapter = new PrismaPg({
  connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
})
const db = new PrismaClient({ adapter })

// ─── Data ─────────────────────────────────────────────────────

const CUSTOMER_NAMES = [
  "Priya Sharma", "Ananya Gupta", "Kavya Reddy", "Meera Patel", "Shreya Iyer",
  "Divya Nair", "Ritu Singh", "Neha Kapoor", "Aisha Khan", "Pooja Menon",
  "Tanvi Desai", "Simran Kaur", "Vidya Rao", "Sakshi Joshi", "Aditi Verma",
  "Nandini Hegde", "Swati Kulkarni", "Pallavi Das", "Ishita Bose", "Mira Chatterjee",
  "Radhika Malhotra", "Anjali Tiwari", "Sonali Mukherjee", "Deepika Saxena", "Kiara Mehta",
  "Zara Siddiqui", "Lavanya Pillai", "Aarti Agarwal", "Rhea Banerjee", "Sanjana Mishra",
  "Trisha Srinivasan", "Yamini Rajan", "Bhumika Choudhary", "Charulata Sen", "Devika Menon",
  "Esha Prasad", "Falguni Shah", "Gauri Pandey", "Harini Kumar", "Indira Naik",
  "Janani Venkat", "Kriti Bhatt", "Lakshmi Suresh", "Madhavi Deshpande", "Nalini Iyengar",
  "Oorvashi Ranganathan", "Padma Sundaram", "Rachana Agnihotri", "Sneha Thakur", "Varsha Goyal",
]

const PHONES = CUSTOMER_NAMES.map((_, i) => `+91 ${98700 + i * 11} ${10000 + i * 37}`.replace(/(\d{5})(\d{5})/, "$1 $2"))

const CATEGORIES = [
  { name: "Hair", sort: 0 },
  { name: "Skin", sort: 1 },
  { name: "Nails", sort: 2 },
  { name: "Spa & Body", sort: 3 },
  { name: "Bridal", sort: 4 },
]

const SERVICES = [
  { name: "Haircut & Style", cat: "Hair", duration: 45, price: 800 },
  { name: "Hair Wash & Blow Dry", cat: "Hair", duration: 30, price: 500 },
  { name: "Hair Colour", cat: "Hair", duration: 90, price: 3500 },
  { name: "Highlights", cat: "Hair", duration: 120, price: 5000 },
  { name: "Keratin Treatment", cat: "Hair", duration: 180, price: 8000 },
  { name: "Classic Facial", cat: "Skin", duration: 60, price: 1500 },
  { name: "Gold Facial", cat: "Skin", duration: 75, price: 2500 },
  { name: "Cleanup", cat: "Skin", duration: 30, price: 800 },
  { name: "Threading (Full Face)", cat: "Skin", duration: 20, price: 300 },
  { name: "Waxing (Arms)", cat: "Skin", duration: 30, price: 600 },
  { name: "Waxing (Full Body)", cat: "Skin", duration: 90, price: 3000 },
  { name: "Manicure", cat: "Nails", duration: 45, price: 700 },
  { name: "Pedicure", cat: "Nails", duration: 45, price: 800 },
  { name: "Gel Nails", cat: "Nails", duration: 60, price: 1500 },
  { name: "Nail Art", cat: "Nails", duration: 45, price: 1200 },
  { name: "Swedish Massage", cat: "Spa & Body", duration: 60, price: 2000 },
  { name: "Aromatherapy", cat: "Spa & Body", duration: 75, price: 2500 },
  { name: "Body Scrub", cat: "Spa & Body", duration: 45, price: 1800 },
  { name: "Bridal Makeup", cat: "Bridal", duration: 120, price: 15000 },
  { name: "Pre-Bridal Package", cat: "Bridal", duration: 180, price: 12000 },
]

const STAFF_EXTRA = { fullName: "Lily", role: "professional" as const }

const HEALTH_STATES = ["healthy", "healthy", "healthy", "active", "active", "at_risk", "overdue"] as const
const SOURCES = ["walk_in", "referral", "online", "social"] as const
const PAY_METHODS = ["cash", "card", "upi"] as const

async function seedDemo() {
  console.log("🌱 Seeding realistic demo data...\n")

  // Find workspace
  const workspace = await db.workspace.findFirst({ where: { slug: "puzzles-salon" } })
  if (!workspace) { console.error("❌ Run base seed first (npx prisma db seed)"); process.exit(1) }
  const wId = workspace.id

  // ─── 6th Staff Member ─────────────────────────────────────
  await db.teamMember.upsert({
    where: { id: `staff-lily-${wId}` },
    update: {},
    create: { id: `staff-lily-${wId}`, workspaceId: wId, fullName: STAFF_EXTRA.fullName, roleLegacy: STAFF_EXTRA.role as any, status: "active" },
  })
  console.log("  ✓ Added 6th staff: Lily")

  const allStaff = await db.teamMember.findMany({ where: { workspaceId: wId, status: "active" } })
  const professionals = allStaff.filter(s => s.roleLegacy === "professional" || s.roleLegacy === "owner")
  console.log(`  ✓ Staff count: ${professionals.length}`)

  // ─── Service Categories ──────────────────────────────────
  const categoryMap: Record<string, string> = {}
  for (const cat of CATEGORIES) {
    const created = await db.serviceCategory.upsert({
      where: { id: `cat-${cat.name.toLowerCase().replace(/\s+/g, "-")}` },
      update: {},
      create: { id: `cat-${cat.name.toLowerCase().replace(/\s+/g, "-")}`, workspaceId: wId, name: cat.name, sortOrder: cat.sort },
    })
    categoryMap[cat.name] = created.id
  }
  console.log(`  ✓ Categories: ${CATEGORIES.map(c => c.name).join(", ")}`)

  // ─── 20 Services ──────────────────────────────────────────
  const serviceRecords: { id: string; name: string; duration: number; price: number }[] = []
  for (let i = 0; i < SERVICES.length; i++) {
    const svc = SERVICES[i]
    const service = await db.service.upsert({
      where: { id: `svc-${i}` },
      update: {},
      create: {
        id: `svc-${i}`,
        workspaceId: wId,
        categoryId: categoryMap[svc.cat],
        name: svc.name,
        durationMinutes: svc.duration,
        price: svc.price,
        isActive: true,
        sortOrder: i,
      },
    })
    serviceRecords.push({ id: service.id, name: svc.name, duration: svc.duration, price: svc.price })
  }
  console.log(`  ✓ Services: ${SERVICES.length}`)

  // ─── 50 Customers ──────────────────────────────────────────
  const customerIds: string[] = []
  for (let i = 0; i < 50; i++) {
    const health = HEALTH_STATES[i % HEALTH_STATES.length]
    const source = SOURCES[i % SOURCES.length]
    const visits = Math.floor(Math.random() * 20) + 1
    const ltv = visits * (800 + Math.floor(Math.random() * 3000))
    const customer = await db.customer.upsert({
      where: { id: `cust-${i}` },
      update: {},
      create: {
        id: `cust-${i}`,
        workspaceId: wId,
        fullName: CUSTOMER_NAMES[i],
        phone: PHONES[i],
        email: i < 20 ? `${CUSTOMER_NAMES[i].split(" ")[0].toLowerCase()}@gmail.com` : null,
        gender: "female",
        source: source as never,
        isVip: i < 5, // Top 5 are VIP
        relationshipHealth: health as never,
        totalVisits: visits,
        lifetimeValue: ltv,
        lastVisitDate: i < 30 ? new Date(Date.now() - Math.random() * 30 * 86400000) : null,
        status: "active",
      },
    })
    customerIds.push(customer.id)
  }
  console.log(`  ✓ Customers: 50 (5 VIP)`)

  // ─── 30 Appointments (today + recent) ─────────────────────
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Get the owner user for createdBy
  const ownerUser = await db.user.findFirst({ where: { email: "nisha@puzzles.salon" } })
  const createdById = ownerUser?.id || "dev-seed-auth-001"

  const appointmentIds: string[] = []
  const statuses = [
    "booked", "booked", "confirmed", "confirmed", "confirmed",
    "checked_in", "checked_in", "in_service", "in_service",
    "checked_out", "checked_out", "checked_out", "checked_out", "checked_out",
    "checked_out", "checked_out", "checked_out", "checked_out", "checked_out",
    "cancelled", "no_show",
    "booked", "confirmed", "booked", "confirmed",
    "booked", "booked", "confirmed", "booked", "confirmed",
  ]

  for (let i = 0; i < 30; i++) {
    const staffMember = professionals[i % professionals.length]
    const customer = customerIds[i % customerIds.length]
    const svc = serviceRecords[i % serviceRecords.length]
    const hour = 9 + Math.floor(i / professionals.length)
    const startsAt = new Date(today)
    startsAt.setHours(hour, (i % 2) * 30, 0, 0)
    const endsAt = new Date(startsAt.getTime() + svc.duration * 60000)
    const status = statuses[i] || "booked"
    const apptId = `appt-${i}`

    // Delete all dependents first (FK cascade)
    const existingInvoices = await db.invoice.findMany({ where: { appointmentId: apptId }, select: { id: true } })
    for (const inv of existingInvoices) {
      await db.payment.deleteMany({ where: { invoiceId: inv.id } })
      await db.invoiceItem.deleteMany({ where: { invoiceId: inv.id } })
    }
    await db.invoice.deleteMany({ where: { appointmentId: apptId } })
    await db.serviceNote.deleteMany({ where: { appointmentId: apptId } })
    await db.feedback.deleteMany({ where: { appointmentId: apptId } })
    await db.appointmentService.deleteMany({ where: { appointmentId: apptId } })
    await db.appointment.deleteMany({ where: { id: apptId } })

    const appt = await db.appointment.create({
      data: {
        id: apptId,
        workspace: { connect: { id: wId } },
        customer: { connect: { id: customer } },
        primaryStaff: { connect: { id: staffMember.id } },
        status: status as never,
        startsAt,
        endsAt,
        estimatedDurationMinutes: svc.duration,
        type: i < 25 ? "scheduled" : ("walk_in" as never),
        checkedInAt: ["checked_in", "in_service", "checked_out"].includes(status) ? new Date(startsAt.getTime() - 5 * 60000) : null,
        serviceStartedAt: ["in_service", "checked_out"].includes(status) ? startsAt : null,
        completedAt: status === "checked_out" ? endsAt : null,
        cancelledAt: status === "cancelled" ? new Date() : null,
        cancellationReason: status === "cancelled" ? "Customer rescheduled" : null,
        createdBy: createdById,
      },
    })

    // Create appointment service
    await db.appointmentService.create({
      data: {
        workspace: { connect: { id: wId } },
        appointment: { connect: { id: appt.id } },
        service: { connect: { id: svc.id } },
        staff: {
          create: {
            staff: { connect: { id: staffMember.id } }
          }
        },
        durationMinutes: svc.duration,
        price: svc.price,
        sortOrder: 0,
      },
    })

    appointmentIds.push(appt.id)
  }
  console.log(`  ✓ Appointments: 30 (today)`)

  // ─── Visits for completed appointments ────────────────────
  const completedAppts = (await db.appointment.findMany({
    where: { workspaceId: wId, status: "checked_out", id: { in: appointmentIds } },
    include: { appointmentServices: true },
  })) as any[]

  let visitCount = 0
  for (const appt of completedAppts) {
    const totalAmount = appt.appointmentServices.reduce((sum: number, s: any) => sum + Number(s.price), 0)
    const visitId = `visit-${appt.id}`
    await db.visit.deleteMany({ where: { id: visitId } })
    await db.visit.create({
      data: {
        id: visitId,
        workspace: { connect: { id: wId } },
        customer: { connect: { id: appt.customerId! } },
        totalAmount,
        serviceCount: appt.appointmentServices.length,
        visitDate: appt.completedAt || new Date(),
      },
    })
    visitCount++
  }
  console.log(`  ✓ Visits: ${visitCount}`)

  // ─── Invoices + Payments for completed appointments ───────
  let invoiceCount = 0
  let paymentCount = 0
  for (const appt of completedAppts) {
    const totalAmount = appt.appointmentServices.reduce((sum: number, s: any) => sum + Number(s.price), 0)
    const invoiceNumber = `INV-${String(invoiceCount + 1).padStart(5, "0")}`
    const invId = `inv-${appt.id}`
    const payId = `pay-${appt.id}`

    // Clean up existing
    await db.payment.deleteMany({ where: { id: payId } })
    await db.invoiceItem.deleteMany({ where: { invoiceId: invId } })
    await db.invoice.deleteMany({ where: { id: invId } })

    const invoice = await db.invoice.create({
      data: {
        id: invId,
        workspace: { connect: { id: wId } },
        customer: { connect: { id: appt.customerId! } },
        appointment: { connect: { id: appt.id } },
        invoiceNumber,
        subtotal: totalAmount,
        discountAmount: 0,
        taxAmount: 0,
        totalAmount,
        amountPaid: totalAmount,
        balanceDue: 0,
        status: "paid",
        finalizedAt: appt.completedAt,
      },
    })

    // Invoice items
    for (const as of appt.appointmentServices) {
      await db.invoiceItem.create({
        data: {
          workspace: { connect: { id: wId } },
          invoice: { connect: { id: invoice.id } },
          itemType: "service" as never,
          itemId: as.serviceId,
          itemName: SERVICES.find(s => `svc-${SERVICES.indexOf(s)}` === as.serviceId)?.name || "Service",
          quantity: 1,
          unitPrice: Number(as.price),
          totalPrice: Number(as.price),
        },
      })
    }
    invoiceCount++

    // Payment
    const method = PAY_METHODS[invoiceCount % PAY_METHODS.length]
    await db.payment.create({
      data: {
        id: payId,
        workspace: { connect: { id: wId } },
        invoice: { connect: { id: invoice.id } },
        amount: totalAmount,
        method: method as never,
        status: "completed" as never,
        referenceId: method === "upi" ? `UPI${Date.now()}${invoiceCount}` : null,
      },
    })
    paymentCount++
  }
  console.log(`  ✓ Invoices: ${invoiceCount}`)
  console.log(`  ✓ Payments: ${paymentCount}`)

  // ─── Memories for VIP customers ───────────────────────────
  const memories = [
    { cust: 0, cat: "preference", content: "Prefers organic products only. Sensitive scalp.", critical: true },
    { cust: 0, cat: "life_event", content: "Daughter's wedding in August 2026.", critical: false },
    { cust: 1, cat: "sensitivity", content: "Allergic to parabens. Use paraben-free products.", critical: true },
    { cust: 1, cat: "hospitality", content: "Likes chamomile tea during wait.", critical: false },
    { cust: 2, cat: "appearance", content: "Natural curly hair — avoid excessive heat.", critical: true },
    { cust: 3, cat: "preference", content: "Always books with Stella. Do not reassign.", critical: false },
    { cust: 4, cat: "preference", content: "Tends to arrive 10-15 min late. Schedule buffer.", critical: false },
  ]

  for (let i = 0; i < memories.length; i++) {
    const m = memories[i]
    const memId = `mem-${i}`
    await db.relationshipMemory.deleteMany({ where: { id: memId } })
    await db.relationshipMemory.create({
      data: {
        id: memId,
        workspace: { connect: { id: wId } },
        customer: { connect: { id: `cust-${m.cust}` } },
        category: m.cat as never,
        title: "Seed Memory",
        content: m.content,
        importance: m.critical ? "critical" : "contextual",
        source: "manual",
      },
    })
  }
  console.log(`  ✓ Memories: ${memories.length} (for VIP customers)`)

  console.log("\n✅ Demo data seeded successfully.")
  console.log(`   ${professionals.length} staff · 50 customers · 20 services · 30 appointments`)
}

seedDemo()
  .catch((e) => { console.error("❌ Seed failed:", e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })


