const express = require("express");
const router = express.Router({ mergeParams: true });
const divisionIssueController = require("../controllers/divisionIssue.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

router.use(auth);

router.get("/", workspaceMember(), divisionIssueController.listIssues);
router.post("/", requirePermission("manageDivisionFinance"), divisionIssueController.createIssue);
router.put("/:issueId", requirePermission("manageDivisionFinance"), divisionIssueController.updateIssue);
router.delete("/:issueId", requirePermission("manageDivisionFinance"), divisionIssueController.deleteIssue);

module.exports = router;
