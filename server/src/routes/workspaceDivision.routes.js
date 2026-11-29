const express = require("express");
const router = express.Router({ mergeParams: true });
const divisionController = require("../controllers/workspaceDivision.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

router.use(auth);

// ── List & Create — Divisi Workspace ────────────────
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

// ── Division Google Spreadsheet ─────────────────────
router.post(
  "/:divisionId/google-sheet",
  requirePermission("manageDivisions"),
  divisionController.createDivisionGoogleSpreadsheet,
);
router.post(
  "/:divisionId/google-sheet/sync",
  requirePermission("manageDivisions"),
  divisionController.syncDivisionGoogleSpreadsheet,
);

module.exports = router;
