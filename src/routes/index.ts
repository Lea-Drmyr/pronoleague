import { Router } from "express";
import { healthRouter } from "./health.routes.js";
import { matchesRouter } from "./matches.routes.js";

export const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use(matchesRouter);