import * as fs from 'fs';

let content = fs.readFileSync('src/domains/team/actions/payroll.actions.ts', 'utf8');

// Imports
content = content.replace(
  'import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format } from "date-fns"',
  'import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, format } from "date-fns"\nimport { requireCapability } from "@/lib/capability"\nimport { ok, fail } from "@/lib/action-result"\nimport { serializeClient } from "@/lib/serialize"\nimport { z } from "zod"'
);

// Helper for ok/fail
content = content.replace(/return \{ success: true, data: ([^}]+) \}/g, 'return ok(serializeClient($1))');
content = content.replace(/return \{ success: true \}/g, 'return ok(true)');
content = content.replace(/return \{ success: false, error: ([^}]+) \}/g, 'return fail(new Error($1))');
content = content.replace(/if \(!session\) return fail\(new Error\("Unauthorized"\)\)/g, ''); // Will be handled by loadSession/requireCapability

// List Shifts
content = content.replace(
  /export async function listShiftsAction\([\s\S]*?const where: any = \{ workspaceId: session.workspace.id \}/,
  `export async function listShiftsAction(filters: { startDate?: string; endDate?: string; staffId?: string }) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:shift.view" })

    const where: any = { workspaceId: session.workspace.id }`
);

// Create Shift
content = content.replace(
  /export async function createShiftAction\([\s\S]*?data: \{[\s\S]*?workspaceId: session.workspace.id,/,
  `const createShiftSchema = z.object({
  teamMemberId: z.string().min(1),
  date: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  breakMinutes: z.number().optional(),
  shiftType: z.string().optional(),
  notes: z.string().optional()
})

export async function createShiftAction(data: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:shift.edit" })

    const parsed = createShiftSchema.parse(data)

    const shift = await prisma.shift.create({
      data: {
        workspaceId: session.workspace.id,
        teamMemberId: parsed.teamMemberId,
        date: new Date(parsed.date),
        startTime: new Date(\`\${parsed.date}T\${parsed.startTime}\`),
        endTime: new Date(\`\${parsed.date}T\${parsed.endTime}\`),
        breakMinutes: parsed.breakMinutes || 0,
        shiftType: parsed.shiftType || "regular",
        notes: parsed.notes,`
);
content = content.replace(
  /teamMemberId: data.teamMemberId,\s*date: new Date\(data.date\),\s*startTime: new Date\(`\$\{data.date\}T\$\{data.startTime\}`\),\s*endTime: new Date\(`\$\{data.date\}T\$\{data.endTime\}`\),\s*breakMinutes: data.breakMinutes \|\| 0,\s*shiftType: data.shiftType \|\| "regular",\s*notes: data.notes,/,
  '' // Clean up old data bindings since I replaced them in the create block
);

// Delete Shift
content = content.replace(
  /export async function deleteShiftAction\([\s\S]*?const shift = await prisma.shift.findFirst/,
  `export async function deleteShiftAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:shift.delete" })
    const shift = await prisma.shift.findFirst`
);

// List Timesheets
content = content.replace(
  /export async function listTimesheetsAction\([\s\S]*?const where: any = \{ workspaceId: session.workspace.id \}/,
  `export async function listTimesheetsAction(filters: { startDate?: string; endDate?: string; staffId?: string; status?: string }) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:timesheet.view" })

    const where: any = { workspaceId: session.workspace.id }`
);

// Clock In
content = content.replace(
  /export async function clockInAction\([\s\S]*?const today = new Date\(\)/,
  `export async function clockInAction(teamMemberId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:timesheet.edit" })

    const today = new Date()`
);

// Clock Out
content = content.replace(
  /export async function clockOutAction\([\s\S]*?const ts = await prisma.timesheet.findFirst/,
  `export async function clockOutAction(timesheetId: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:timesheet.edit" })

    const ts = await prisma.timesheet.findFirst`
);

// Approve Timesheet
content = content.replace(
  /export async function approveTimesheetAction\([\s\S]*?const updated = await prisma.timesheet.update/,
  `export async function approveTimesheetAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "team:timesheet.approve" })
    const updated = await prisma.timesheet.update`
);

// List Pay Runs
content = content.replace(
  /export async function listPayRunsAction\([\s\S]*?const payRuns = await prisma.payRun.findMany/,
  `export async function listPayRunsAction() {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.view" })

    const payRuns = await prisma.payRun.findMany`
);

// Create Pay Run
content = content.replace(
  /export async function createPayRunAction\([\s\S]*?\/\/ Get all staff with approved timesheets in the period/,
  `const createPayRunSchema = z.object({
  periodStart: z.string().min(1),
  periodEnd: z.string().min(1)
})

export async function createPayRunAction(data: any) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.edit" })
    
    const parsed = createPayRunSchema.parse(data)

    // Get all staff with approved timesheets in the period`
);
content = content.replace(/data\.periodStart/g, 'parsed.periodStart');
content = content.replace(/data\.periodEnd/g, 'parsed.periodEnd');

// Approve Pay Run
content = content.replace(
  /export async function approvePayRunAction\([\s\S]*?const updated = await prisma.payRun.update/,
  `export async function approvePayRunAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.approve" })
    const updated = await prisma.payRun.update`
);

// Mark Pay Run Paid
content = content.replace(
  /export async function markPayRunPaidAction\([\s\S]*?\/\/ Run all state transitions in a transaction to prevent double payments/,
  `export async function markPayRunPaidAction(id: string) {
  try {
    const session = await loadSession()
    await requireCapability({ workspaceId: session.workspace.id, userId: session.user.id, capabilityCode: "revenue:payroll.approve" })
    
    // Run all state transitions in a transaction to prevent double payments`
);

fs.writeFileSync('src/domains/team/actions/payroll.actions.ts', content);
