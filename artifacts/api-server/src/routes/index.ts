import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import collectionsRouter from "./collections.js";
import walletRouter from "./wallet.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(collectionsRouter);
router.use(walletRouter);

export default router;
