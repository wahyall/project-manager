const express = require("express");
const router = express.Router({ mergeParams: true });
const roleController = require("../controllers/role.controller");
const auth = require("../middlewares/auth");
const { workspaceMember, requirePermission } = require("../middlewares/rbac");

// Semua route memerlukan autentikasi
router.use(auth);

// ── Katalog permission (lihat oleh semua member) ────────────
router.get("/catalog", workspaceMember(), roleController.getPermissionCatalog);

// ── Daftar role (lihat oleh semua member, ala Discord) ──────
router.get("/", workspaceMember(), roleController.listRoles);

// ── CRUD Role — butuh permission "manageRoles" ──────────────
router.post("/", requirePermission("manageRoles"), roleController.createRole);
router.put(
  "/reorder",
  requirePermission("manageRoles"),
  roleController.reorderRoles,
);
router.put(
  "/members/:userId",
  requirePermission("manageRoles"),
  roleController.setMemberRoles,
);
router.put(
  "/:roleId",
  requirePermission("manageRoles"),
  roleController.updateRole,
);
router.delete(
  "/:roleId",
  requirePermission("manageRoles"),
  roleController.deleteRole,
);

module.exports = router;
