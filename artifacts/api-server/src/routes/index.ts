import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import storageRouter from "./storage";
import dashboardRouter from "./dashboard";
import topicsRouter from "./topics";
import studyPlanRouter from "./studyPlan";
import assignmentsRouter from "./assignments";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(storageRouter);
router.use(dashboardRouter);
router.use(topicsRouter);
router.use(studyPlanRouter);
router.use(assignmentsRouter);

export default router;
