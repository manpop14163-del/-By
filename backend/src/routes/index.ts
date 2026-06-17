import { Router, type IRouter } from "express";
import healthRouter from "./health";
import repairsRouter from "./repairs";
import trackRouter from "./track";
import authRouter from "./auth";
import { requireAuth } from "../middleware/requireAuth";

const router: IRouter = Router();

router.use(healthRouter);

// Auth routes — public
router.use("/auth", authRouter);

// Public customer tracking
router.use("/track", trackRouter);

// Protected management routes
router.use("/repairs", requireAuth, repairsRouter);

export default router;
