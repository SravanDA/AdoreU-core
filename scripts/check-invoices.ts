import { db } from "../src/lib/db";

async function main() {
  const count = await db.invoice.count();
  const byStatus = await db.invoice.groupBy({
    by: ['status'],
    _count: { status: true }
  });
  console.log("Total Invoices:", count);
  console.log("By Status:", byStatus);
  process.exit(0);
}
main();
