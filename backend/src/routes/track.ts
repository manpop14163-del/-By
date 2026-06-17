import { Router } from "express";
import { db, repairsTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";

const router = Router();

// GET /api/track?q=<jobNumber or phone>
router.get("/", async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  if (!q) return res.json([]);

  const pattern = `%${q}%`;
  const rows = await db
    .select()
    .from(repairsTable)
    .where(
      or(
        ilike(repairsTable.jobNumber, pattern),
        ilike(repairsTable.customerPhone ?? "", pattern)
      )
    );

  const publicRows = rows.map((r) => ({
    jobNumber: r.jobNumber,
    customerName: r.customerName,
    phoneModel: r.phoneModel,
    symptoms: r.symptoms,
    parts: r.parts ?? null,
    repairDetail: r.repairDetail ?? null,
    status: r.status,
    price: r.price ? parseFloat(r.price) : null,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt ? r.updatedAt.toISOString() : null,
  }));

  return res.json(publicRows);
});

export default router;
