const express = require("express");
const router = express.Router({ mergeParams: true });
const divisionCongregantController = require("../controllers/divisionCongregant.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

router.use(auth);

router.get("/", workspaceMember(), divisionCongregantController.listCongregants);
router.post("/", requirePermission("manageDivisionFinance"), divisionCongregantController.createCongregant);
router.put("/:congregantId", requirePermission("manageDivisionFinance"), divisionCongregantController.updateCongregant);
router.delete("/:congregantId", requirePermission("manageDivisionFinance"), divisionCongregantController.deleteCongregant);

module.exports = router;
