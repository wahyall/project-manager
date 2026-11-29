const express = require("express");
const router = express.Router({ mergeParams: true });
const divisionController = require("../controllers/eventDivision.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

router.use(auth);

// ── List & Create ───────────────────────────────────
router.get("/", workspaceMember(), divisionController.listDivisions);
router.post(
  "/",
  requirePermission("manageDivisions"),
  divisionController.createDivision,
);

// ── Division detail ─────────────────────────────────
router.put(
  "/:divisionId",
  requirePermission("manageDivisions"),
  divisionController.updateDivision,
);
router.delete(
  "/:divisionId",
  requirePermission("manageDivisions"),
  divisionController.deleteDivision,
);

// ── Division members ────────────────────────────────
router.post(
  "/:divisionId/members",
  requirePermission("manageDivisions"),
  divisionController.addMember,
);
router.put(
  "/:divisionId/members/:userId",
  requirePermission("manageDivisions"),
  divisionController.updateMemberRole,
);
router.delete(
  "/:divisionId/members/:userId",
  requirePermission("manageDivisions"),
  divisionController.removeMember,
);

// ── Move member between divisions ───────────────────
router.post(
  "/:divisionId/members/:userId/move",
  requirePermission("manageDivisions"),
  divisionController.moveMember,
);

module.exports = router;
