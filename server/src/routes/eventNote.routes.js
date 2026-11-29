const express = require("express");
const router = express.Router({ mergeParams: true });
const eventNoteController = require("../controllers/eventNote.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

router.use(auth);

router.get("/", workspaceMember(), eventNoteController.listNotes);
router.post(
  "/",
  requirePermission("manageEvents"),
  eventNoteController.createNote,
);

router.get("/:noteId", workspaceMember(), eventNoteController.getNote);
router.put(
  "/:noteId",
  requirePermission("manageEvents"),
  eventNoteController.updateNote,
);
router.delete(
  "/:noteId",
  requirePermission("manageEvents"),
  eventNoteController.deleteNote,
);

module.exports = router;
