import { Router } from "express";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { db } from "@workspace/db";
import { appSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD_ENV = process.env.ADMIN_PASSWORD || "";

declare module "express-session" {
  interface SessionData {
    isAdmin: boolean;
    username: string;
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const hash = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${hash.toString("hex")}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const hashBuffer = Buffer.from(hash, "hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  if (derived.length !== hashBuffer.length) return false;
  return timingSafeEqual(hashBuffer, derived);
}

async function getAdminPasswordHash(): Promise<string | null> {
  try {
    const row = await db
      .select()
      .from(appSettingsTable)
      .where(eq(appSettingsTable.key, "admin_password_hash"))
      .limit(1);
    return row[0]?.value ?? null;
  } catch {
    return null;
  }
}

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    return res.status(400).json({ error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" });
  }

  if (username !== ADMIN_USERNAME) {
    return res.status(401).json({ error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" });
  }

  // Check DB hash first
  const storedHash = await getAdminPasswordHash();
  let valid = false;
  if (storedHash) {
    valid = await verifyPassword(password, storedHash);
  } else {
    // Fallback to env var (plain compare)
    valid = password === ADMIN_PASSWORD_ENV;
  }

  if (!valid) {
    return res.status(401).json({ error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" });
  }

  req.session.isAdmin = true;
  req.session.username = username;
  return res.json({ ok: true, username });
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

// GET /api/auth/me
router.get("/me", (req, res) => {
  if (req.session.isAdmin) {
    return res.json({ isAdmin: true, username: req.session.username });
  }
  return res.status(401).json({ isAdmin: false });
});

// POST /api/auth/change-password  (protected)
router.post("/change-password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword?: string;
    newPassword?: string;
  };

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "กรุณากรอกข้อมูลให้ครบ" });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร" });
  }

  // Verify current password
  const storedHash = await getAdminPasswordHash();
  let currentValid = false;
  if (storedHash) {
    currentValid = await verifyPassword(currentPassword, storedHash);
  } else {
    currentValid = currentPassword === ADMIN_PASSWORD_ENV;
  }

  if (!currentValid) {
    return res.status(401).json({ error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" });
  }

  // Hash and save new password
  const newHash = await hashPassword(newPassword);
  await db
    .insert(appSettingsTable)
    .values({ key: "admin_password_hash", value: newHash })
    .onConflictDoUpdate({
      target: appSettingsTable.key,
      set: { value: newHash, updatedAt: new Date() },
    });

  return res.json({ ok: true });
});

export default router;
