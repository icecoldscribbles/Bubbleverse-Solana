import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import collectionsRouter from "./collections.js";
import tokensRouter from "./tokens.js";
import memecoinsRouter from "./memecoins.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(collectionsRouter);
router.use(tokensRouter);
router.use(memecoinsRouter);

export default router;
