const express = require("express");
const router = express.Router({ mergeParams: true });
const exportController = require("../controllers/export.controller");
const auth = require("../middlewares/auth");
const { requirePermission } = require("../middlewares/rbac");

// All routes require authentication + workspace membership
router.use(auth);

const canExport = requirePermission("exportData");

// ── Task Exports ────────────────────────────────────
router.post("/tasks/csv", canExport, exportController.exportTaskCSV);
router.post("/tasks/xlsx", canExport, exportController.exportTaskXLSX);
router.post("/tasks/pdf", canExport, exportController.exportTaskPDF);

// ── Event Exports ───────────────────────────────────
router.post("/events/:eventId/pdf", canExport, exportController.exportEventPDF);

module.exports = router;
