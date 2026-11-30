const express = require("express");
const router = express.Router({ mergeParams: true });
const taskController = require("../controllers/task.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");
const { handleUpload } = require("../middlewares/upload");

// Semua route memerlukan autentikasi + membership workspace
// Guest tidak bisa CRUD task (hanya bisa lihat via workspace)
router.use(auth);

// ── List & Create ───────────────────────────────────
router.get("/", workspaceMember(), taskController.listTasks);
router.post(
  "/",
  requirePermission("createTask"),
  taskController.createTask,
);

// ── Bulk archive done ───────────────────────────────
router.post(
  "/archive-done",
  requirePermission("manageTasks"),
  taskController.bulkArchiveDone,
);

// ── Task detail ─────────────────────────────────────
router.get("/:taskId", workspaceMember(), taskController.getTask);
router.put(
  "/:taskId",
  requirePermission("manageTasks"),
  taskController.updateTask,
);
router.delete(
  "/:taskId",
  requirePermission("manageTasks"),
  taskController.deleteTask,
);

// ── Archive / Unarchive ─────────────────────────────
router.post(
  "/:taskId/archive",
  requirePermission("manageTasks"),
  taskController.archiveTask,
);
router.post(
  "/:taskId/unarchive",
  requirePermission("manageTasks"),
  taskController.unarchiveTask,
);

// ── Watch / Unwatch ─────────────────────────────────
router.post(
  "/:taskId/watch",
  requirePermission("viewTasks"),
  taskController.watchTask,
);
router.delete(
  "/:taskId/watch",
  requirePermission("viewTasks"),
  taskController.unwatchTask,
);

// ── Attachments ─────────────────────────────────────
router.post(
  "/:taskId/attachments",
  requirePermission("manageTasks"),
  handleUpload,
  taskController.uploadAttachment,
);
router.delete(
  "/:taskId/attachments/:attachmentId",
  requirePermission("manageTasks"),
  taskController.deleteAttachment,
);

module.exports = router;
