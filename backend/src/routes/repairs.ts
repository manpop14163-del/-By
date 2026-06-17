import { Router } from "express";
import { db, repairsTable, jobCounterTable } from "@workspace/db";
import { eq, desc, ilike, or, and, sql } from "drizzle-orm";
import {
  CreateRepairBody,
  UpdateRepairBody,
  ListRepairsQueryParams,
  GetRepairParams,
  UpdateRepairParams,
  DeleteRepairParams,
  GetDailySummaryQueryParams,
  GetMonthlySummaryQueryParams,
  GetYearlySummaryQueryParams,
} from "@workspace/api-zod";

const router = Router();

async function generateJobNumber(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();

  const existing = await db
    .select()
    .from(jobCounterTable)
    .where(eq(jobCounterTable.year, year))
    .limit(1);

  let newCount: number;
  if (existing.length === 0) {
    await db.insert(jobCounterTable).values({ year, count: 1 });
    newCount = 1;
  } else {
    newCount = existing[0].count + 1;
    await db
      .update(jobCounterTable)
      .set({ count: newCount })
      .where(eq(jobCounterTable.year, year));
  }

  const padded = String(newCount).padStart(4, "0");
  return `JOB${year}${padded}`;
}

function calcProfit(price: string | null | undefined, cost: string | null | undefined): string | null {
  const p = parseFloat(price ?? "0");
  const c = parseFloat(cost ?? "0");
  if (isNaN(p) && isNaN(c)) return null;
  return String((isNaN(p) ? 0 : p) - (isNaN(c) ? 0 : c));
}

function mapRepair(r: typeof repairsTable.$inferSelect) {
  return {
    id: r.id,
    jobNumber: r.jobNumber,
    customerName: r.customerName,
    customerPhone: r.customerPhone ?? null,
    phoneModel: r.phoneModel,
    imei: r.imei ?? null,
    lockCode: r.lockCode ?? null,
    lockType: r.lockType ?? "none",
    symptoms: r.symptoms,
    parts: r.parts ?? null,
    repairDetail: r.repairDetail ?? null,
    cost: r.cost ? parseFloat(r.cost) : null,
    price: r.price ? parseFloat(r.price) : null,
    profit: r.profit ? parseFloat(r.profit) : null,
    status: r.status,
    technicianNote: r.technicianNote ?? null,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt ? r.updatedAt.toISOString() : null,
  };
}

// GET /api/repairs
router.get("/", async (req, res) => {
  const query = ListRepairsQueryParams.parse(req.query);
  const conditions = [];

  if (query.status) {
    conditions.push(eq(repairsTable.status, query.status));
  }

  if (query.search) {
    const s = `%${query.search}%`;
    conditions.push(
      or(
        ilike(repairsTable.customerName, s),
        ilike(repairsTable.phoneModel, s),
        ilike(repairsTable.jobNumber, s),
        ilike(repairsTable.imei ?? "", s)
      )!
    );
  }

  const rows =
    conditions.length > 0
      ? await db
          .select()
          .from(repairsTable)
          .where(and(...conditions))
          .orderBy(desc(repairsTable.createdAt))
      : await db.select().from(repairsTable).orderBy(desc(repairsTable.createdAt));

  res.json(rows.map(mapRepair));
});

// POST /api/repairs
router.post("/", async (req, res) => {
  const body = CreateRepairBody.parse(req.body);
  const jobNumber = await generateJobNumber();
  const profitVal = calcProfit(
    body.price != null ? String(body.price) : null,
    body.cost != null ? String(body.cost) : null
  );

  const [row] = await db
    .insert(repairsTable)
    .values({
      jobNumber,
      customerName: body.customerName,
      customerPhone: body.customerPhone ?? null,
      phoneModel: body.phoneModel,
      imei: body.imei ?? null,
      lockCode: body.lockCode ?? null,
      lockType: body.lockType ?? "none",
      symptoms: body.symptoms,
      parts: body.parts ?? null,
      repairDetail: body.repairDetail ?? null,
      cost: body.cost != null ? String(body.cost) : null,
      price: body.price != null ? String(body.price) : null,
      profit: profitVal,
      status: body.status ?? "received",
      technicianNote: body.technicianNote ?? null,
    })
    .returning();

  res.status(201).json(mapRepair(row));
});

// GET /api/repairs/stats/overview
router.get("/stats/overview", async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const all = await db.select().from(repairsTable);
  const todayRows = all.filter((r) => r.createdAt >= today);

  const byStatus: Record<string, number> = {};
  for (const r of all) {
    byStatus[r.status] = (byStatus[r.status] ?? 0) + 1;
  }

  const pendingStatuses = ["received", "repairing", "claim_received", "claim_repairing"];
  const pendingCount = all.filter((r) => pendingStatuses.includes(r.status)).length;

  const todayRevenue = todayRows.reduce((sum, r) => sum + parseFloat(r.price ?? "0"), 0);

  res.json({
    total: all.length,
    byStatus,
    todayCount: todayRows.length,
    todayRevenue,
    pendingCount,
  });
});

// GET /api/repairs/summary/daily
router.get("/summary/daily", async (req, res) => {
  const query = GetDailySummaryQueryParams.parse(req.query);
  const targetDate = query.date ? new Date(query.date) : new Date();
  targetDate.setHours(0, 0, 0, 0);
  const nextDay = new Date(targetDate);
  nextDay.setDate(nextDay.getDate() + 1);

  const rows = await db
    .select()
    .from(repairsTable)
    .where(
      and(
        sql`${repairsTable.createdAt} >= ${targetDate}`,
        sql`${repairsTable.createdAt} < ${nextDay}`
      )
    );

  const totalRevenue = rows.reduce((s, r) => s + parseFloat(r.price ?? "0"), 0);
  const totalCost = rows.reduce((s, r) => s + parseFloat(r.cost ?? "0"), 0);

  res.json({
    period: targetDate.toISOString().split("T")[0],
    totalRevenue,
    totalCost,
    totalProfit: totalRevenue - totalCost,
    repairCount: rows.length,
    items: rows.map((r) => ({
      label: r.jobNumber,
      revenue: parseFloat(r.price ?? "0"),
      cost: parseFloat(r.cost ?? "0"),
      profit: parseFloat(r.profit ?? "0"),
      count: 1,
    })),
  });
});

// GET /api/repairs/summary/monthly
router.get("/summary/monthly", async (req, res) => {
  const query = GetMonthlySummaryQueryParams.parse(req.query);
  const now = new Date();
  const year = query.year ?? now.getFullYear();
  const month = query.month ?? now.getMonth() + 1;

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 1);

  const rows = await db
    .select()
    .from(repairsTable)
    .where(
      and(
        sql`${repairsTable.createdAt} >= ${startDate}`,
        sql`${repairsTable.createdAt} < ${endDate}`
      )
    );

  // Group by day
  const byDay: Record<string, { revenue: number; cost: number; profit: number; count: number }> = {};
  for (const r of rows) {
    const day = r.createdAt.toISOString().split("T")[0];
    if (!byDay[day]) byDay[day] = { revenue: 0, cost: 0, profit: 0, count: 0 };
    byDay[day].revenue += parseFloat(r.price ?? "0");
    byDay[day].cost += parseFloat(r.cost ?? "0");
    byDay[day].profit += parseFloat(r.profit ?? "0");
    byDay[day].count += 1;
  }

  const totalRevenue = rows.reduce((s, r) => s + parseFloat(r.price ?? "0"), 0);
  const totalCost = rows.reduce((s, r) => s + parseFloat(r.cost ?? "0"), 0);

  res.json({
    period: `${year}-${String(month).padStart(2, "0")}`,
    totalRevenue,
    totalCost,
    totalProfit: totalRevenue - totalCost,
    repairCount: rows.length,
    items: Object.entries(byDay).map(([label, v]) => ({ label, ...v })),
  });
});

// GET /api/repairs/summary/yearly
router.get("/summary/yearly", async (req, res) => {
  const query = GetYearlySummaryQueryParams.parse(req.query);
  const year = query.year ?? new Date().getFullYear();
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year + 1, 0, 1);

  const rows = await db
    .select()
    .from(repairsTable)
    .where(
      and(
        sql`${repairsTable.createdAt} >= ${startDate}`,
        sql`${repairsTable.createdAt} < ${endDate}`
      )
    );

  const byMonth: Record<string, { revenue: number; cost: number; profit: number; count: number }> = {};
  for (const r of rows) {
    const m = r.createdAt.toISOString().substring(0, 7);
    if (!byMonth[m]) byMonth[m] = { revenue: 0, cost: 0, profit: 0, count: 0 };
    byMonth[m].revenue += parseFloat(r.price ?? "0");
    byMonth[m].cost += parseFloat(r.cost ?? "0");
    byMonth[m].profit += parseFloat(r.profit ?? "0");
    byMonth[m].count += 1;
  }

  const totalRevenue = rows.reduce((s, r) => s + parseFloat(r.price ?? "0"), 0);
  const totalCost = rows.reduce((s, r) => s + parseFloat(r.cost ?? "0"), 0);

  res.json({
    period: String(year),
    totalRevenue,
    totalCost,
    totalProfit: totalRevenue - totalCost,
    repairCount: rows.length,
    items: Object.entries(byMonth).map(([label, v]) => ({ label, ...v })),
  });
});

// GET /api/repairs/:id
router.get("/:id", async (req, res) => {
  const { id } = GetRepairParams.parse(req.params);
  const [row] = await db.select().from(repairsTable).where(eq(repairsTable.id, id)).limit(1);
  if (!row) return res.status(404).json({ error: "Not found" });
  return res.json(mapRepair(row));
});

// PATCH /api/repairs/:id
router.patch("/:id", async (req, res) => {
  const { id } = UpdateRepairParams.parse(req.params);
  const body = UpdateRepairBody.parse(req.body);

  const existing = await db.select().from(repairsTable).where(eq(repairsTable.id, id)).limit(1);
  if (!existing.length) return res.status(404).json({ error: "Not found" });

  const updates: Partial<typeof repairsTable.$inferInsert> = {};
  if (body.customerName !== undefined) updates.customerName = body.customerName;
  if (body.customerPhone !== undefined) updates.customerPhone = body.customerPhone;
  if (body.phoneModel !== undefined) updates.phoneModel = body.phoneModel;
  if (body.imei !== undefined) updates.imei = body.imei;
  if (body.lockCode !== undefined) updates.lockCode = body.lockCode;
  if (body.lockType !== undefined) updates.lockType = body.lockType;
  if (body.symptoms !== undefined) updates.symptoms = body.symptoms;
  if (body.parts !== undefined) updates.parts = body.parts;
  if (body.repairDetail !== undefined) updates.repairDetail = body.repairDetail;
  if (body.cost !== undefined) updates.cost = body.cost != null ? String(body.cost) : null;
  if (body.price !== undefined) updates.price = body.price != null ? String(body.price) : null;
  if (body.status !== undefined) updates.status = body.status;
  if (body.technicianNote !== undefined) updates.technicianNote = body.technicianNote;

  const priceForCalc = body.price != null ? String(body.price) : existing[0].price;
  const costForCalc = body.cost != null ? String(body.cost) : existing[0].cost;
  updates.profit = calcProfit(priceForCalc, costForCalc);
  updates.updatedAt = new Date();

  const [row] = await db
    .update(repairsTable)
    .set(updates)
    .where(eq(repairsTable.id, id))
    .returning();

  return res.json(mapRepair(row));
});

// DELETE /api/repairs/:id
router.delete("/:id", async (req, res) => {
  const { id } = DeleteRepairParams.parse(req.params);
  const existing = await db.select().from(repairsTable).where(eq(repairsTable.id, id)).limit(1);
  if (!existing.length) return res.status(404).json({ error: "Not found" });
  await db.delete(repairsTable).where(eq(repairsTable.id, id));
  return res.status(204).send();
});

export default router;
