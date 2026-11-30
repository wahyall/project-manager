const express = require("express");
const router = express.Router({ mergeParams: true });
const labelController = require("../controllers/label.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

// Semua route memerlukan autentikasi + membership workspace
router.use(auth);

// ── List & Create ───────────────────────────────────
router.get("/", workspaceMember(), labelController.listLabels);
router.post(
  "/",
  requirePermission("createLabels"),
  labelController.createLabel,
);

// ── Update & Delete ─────────────────────────────────
router.put(
  "/:labelId",
  requirePermission("createLabels"),
  labelController.updateLabel,
);
router.delete(
  "/:labelId",
  requirePermission("manageLabels"),
  labelController.deleteLabel,
);

module.exports = router;
