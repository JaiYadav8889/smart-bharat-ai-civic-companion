import { Router, type IRouter } from "express";
import healthRouter from "./health";
import chatRouter from "./chat";
import schemesRouter from "./schemes";
import documentsRouter from "./documents";
import complaintsRouter from "./complaints";

const router: IRouter = Router();

router.use(healthRouter);
router.use(chatRouter);
router.use(schemesRouter);
router.use(documentsRouter);
router.use(complaintsRouter);

export default router;
