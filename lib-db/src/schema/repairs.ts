import { pgTable, serial, text, numeric, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const repairsTable = pgTable("repairs", {
  id: serial("id").primaryKey(),
  jobNumber: text("job_number").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone"),
  phoneModel: text("phone_model").notNull(),
  imei: text("imei"),
  lockCode: text("lock_code"),
  lockType: text("lock_type").default("none"), // pin | pattern | none
  symptoms: text("symptoms").notNull(),
  parts: text("parts"),
  repairDetail: text("repair_detail"),
  cost: numeric("cost", { precision: 10, scale: 2 }),
  price: numeric("price", { precision: 10, scale: 2 }),
  profit: numeric("profit", { precision: 10, scale: 2 }),
  status: text("status").notNull().default("received"),
  technicianNote: text("technician_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertRepairSchema = createInsertSchema(repairsTable).omit({
  id: true,
  jobNumber: true,
  profit: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertRepair = z.infer<typeof insertRepairSchema>;
export type Repair = typeof repairsTable.$inferSelect;

export const jobCounterTable = pgTable("job_counter", {
  id: serial("id").primaryKey(),
  year: integer("year").notNull(),
  count: integer("count").notNull().default(0),
});
