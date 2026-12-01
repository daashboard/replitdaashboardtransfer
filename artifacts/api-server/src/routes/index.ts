import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dbRouter from "./db";
import fnRouter from "./functions";
import rpcRouter from "./rpc";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/db", dbRouter);
router.use("/fn", fnRouter);
router.use("/rpc", rpcRouter);
router.use("/storage", storageRouter);

export default router;
