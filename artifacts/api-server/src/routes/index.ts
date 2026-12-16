import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import storageRouter from "./storage";
import dashboardRouter from "./dashboard";
import topicsRouter from "./topics";
import studyPlanRouter from "./studyPlan";
import assignmentsRouter from "./assignments";
import { requireAuth } from "../middlewares/authMiddleware";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(storageRouter);
router.use(requireAuth, dashboardRouter);
router.use(requireAuth, topicsRouter);
router.use(requireAuth, studyPlanRouter);
router.use(requireAuth, assignmentsRouter);

export default router;
