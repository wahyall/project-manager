const express = require("express");
const router = express.Router({ mergeParams: true });
const eventController = require("../controllers/event.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

// Semua route memerlukan autentikasi + membership workspace
router.use(auth);

// ── List & Create ───────────────────────────────────
router.get("/", workspaceMember(), eventController.listEvents);
router.post(
  "/",
  requirePermission("createEvent"),
  eventController.createEvent,
);

// ── Event detail ────────────────────────────────
router.get("/:eventId", workspaceMember(), eventController.getEvent);
router.put(
  "/:eventId",
  requirePermission("manageEvents"),
  eventController.updateEvent,
);
router.delete(
  "/:eventId",
  requirePermission("manageEvents"),
  eventController.deleteEvent,
);

// ── Event Tasks & Spreadsheet ───────────────────────
router.get("/:eventId/tasks", workspaceMember(), eventController.getEventTasks);
router.post(
  "/:eventId/google-sheet",
  requirePermission("manageEvents"),
  eventController.createEventGoogleSpreadsheet
);

// ── Spreadsheet (sub-router) ────────────────────────
router.use("/:eventId/sheets", require("./spreadsheet.routes"));

module.exports = router;
