const express = require("express");
const router = express.Router({ mergeParams: true });
const divisionMonthlyReportController = require("../controllers/divisionMonthlyReport.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

router.use(auth);

router.get("/", workspaceMember(), divisionMonthlyReportController.listMonthlyReports);
router.post("/", requirePermission("manageDivisionFinance"), divisionMonthlyReportController.createMonthlyReport);
router.get("/:reportId", workspaceMember(), divisionMonthlyReportController.getMonthlyReport);
router.delete("/:reportId", requirePermission("manageDivisionFinance"), divisionMonthlyReportController.deleteMonthlyReport);

module.exports = router;
