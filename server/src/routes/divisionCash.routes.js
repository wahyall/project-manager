const express = require("express");
const router = express.Router({ mergeParams: true });
const divisionCashController = require("../controllers/divisionCash.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

router.use(auth);

// Cash transactions
router.get("/", workspaceMember(), divisionCashController.getCashSummaryAndList);
router.post("/", requirePermission("manageDivisionFinance"), divisionCashController.createTransaction);
router.put("/:transactionId", requirePermission("manageDivisionFinance"), divisionCashController.updateTransaction);
router.delete("/:transactionId", requirePermission("manageDivisionFinance"), divisionCashController.deleteTransaction);

module.exports = router;
