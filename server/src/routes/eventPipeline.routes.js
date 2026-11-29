const express = require("express");
const router = express.Router({ mergeParams: true });
const pipelineController = require("../controllers/eventPipeline.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

router.use(auth);

router.get("/", workspaceMember(), pipelineController.listPipeline);

router.post(
  "/tasks",
  requirePermission("createTask"),
  pipelineController.createPipelineTask,
);

router.post(
  "/apply-template",
  requirePermission("manageEvents"),
  pipelineController.applyTemplate,
);

router.post(
  "/save-as-template",
  requirePermission("manageEvents"),
  pipelineController.saveAsTemplate,
);

module.exports = router;
