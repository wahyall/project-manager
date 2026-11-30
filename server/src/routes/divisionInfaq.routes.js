const express = require("express");
const router = express.Router({ mergeParams: true });
const divisionInfaqController = require("../controllers/divisionInfaq.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

router.use(auth);

router.get("/", workspaceMember(), divisionInfaqController.getInfaqRecords);
router.post("/", requirePermission("manageDivisionFinance"), divisionInfaqController.recordInfaq);

module.exports = router;
