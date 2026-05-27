import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import collectionsRouter from "./collections.js";
import tokensRouter from "./tokens.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(collectionsRouter);
router.use(tokensRouter);

export default router;
