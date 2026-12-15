import { Router, type IRouter } from "express";
import healthRouter from "./health";
import savingsReportRouter from "./savings-report";
import assessmentReportRouter from "./assessment-report";
import contactRouter from "./contact";
import echoRouter from "./echo";
import presentationsRouter from "./presentations";
import internalTeamRouter from "./internal-team";
import pilotsRouter from "./pilots";
import echoPilotRequestsRouter from "./echo-pilot-requests";
import partnerApplicationsRouter from "./partner-applications";
import personaliseRouter from "./personalise";
import outboundRouter from "./outbound";
import partnerLinksRouter from "./partner-links";
import lookupsRouter from "./lookups";

const router: IRouter = Router();

router.use(healthRouter);
router.use(savingsReportRouter);
router.use(assessmentReportRouter);
router.use(contactRouter);
router.use(echoRouter);
router.use(presentationsRouter);
router.use(internalTeamRouter);
router.use(pilotsRouter);
router.use(echoPilotRequestsRouter);
router.use(partnerApplicationsRouter);
router.use(personaliseRouter);
router.use(outboundRouter);
router.use(partnerLinksRouter);
router.use(lookupsRouter);

export default router;
