const express = require("express");
const router = express.Router({ mergeParams: true });
const boardController = require("../controllers/board.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

// Semua route memerlukan autentikasi + membership workspace
router.use(auth);

// ── Board List & Create ─────────────────────────────
router.get("/", workspaceMember(), boardController.listBoards);
router.post(
  "/",
  requirePermission("createBoard"),
  boardController.createBoard,
);

// ── Board Detail ────────────────────────────────
router.get("/:boardId", workspaceMember(), boardController.getBoard);
router.put(
  "/:boardId",
  requirePermission("manageBoards"),
  boardController.updateBoard,
);
router.delete(
  "/:boardId",
  requirePermission("manageBoards"),
  boardController.deleteBoard,
);

// ── Board Duplicate ─────────────────────────────────
router.post(
  "/:boardId/duplicate",
  requirePermission("createBoard"),
  boardController.duplicateBoard,
);

// ── Widgets ─────────────────────────────────
router.post(
  "/:boardId/widgets",
  requirePermission("manageBoards"),
  boardController.addWidget,
);
router.put(
  "/:boardId/widgets/:widgetId",
  requirePermission("manageBoards"),
  boardController.updateWidget,
);
router.delete(
  "/:boardId/widgets/:widgetId",
  requirePermission("manageBoards"),
  boardController.deleteWidget,
);

// ── Connections ─────────────────────────────
router.post(
  "/:boardId/connections",
  requirePermission("manageBoards"),
  boardController.addConnection,
);
router.put(
  "/:boardId/connections/:connId",
  requirePermission("manageBoards"),
  boardController.updateConnection,
);
router.delete(
  "/:boardId/connections/:connId",
  requirePermission("manageBoards"),
  boardController.deleteConnection,
);

module.exports = router;
