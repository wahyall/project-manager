const WorkspaceRole = require("../models/WorkspaceRole");
const {
  ALL_PERMISSION_KEYS,
  LEGACY_PRESETS,
  LEGACY_POWER,
} = require("../config/permissions");

/**
 * ──────────────────────────────────────────────────────────────
 *  RBAC Service — resolusi permission dinamis ala Discord
 * ──────────────────────────────────────────────────────────────
 *  Permission efektif seorang member adalah UNION dari:
 *    1. Role default "@everyone" (berlaku otomatis ke semua member)
 *    2. Semua role yang ditugaskan ke member tersebut
 *    3. Preset role lama (owner/admin/member/guest) — kompatibilitas data lama
 *
 *  Owner workspace otom punya SEMUA permission (implisit).
 *  Permission "administrator" mem-bypass semua pengecekan permission,
 *  tapi TIDAK mengubah hierarki posisi (persis seperti Discord).
 */

/**
 * Resolve konteks RBAC lengkap seorang member.
 *
 * @param {Object} workspace  - dokumen Workspace
 * @param {Object} membership - dokumen WorkspaceMember
 * @returns {Object} { isOwner, hasAdministrator, permissions(Set),
 *                      roles(array dokumen), power(Number), topPosition }
 */
const resolveMemberContext = async (workspace, membership) => {
  const workspaceId = workspace._id;
  const userId = membership.userId.toString();
  const assignedRoleIds = (membership.roles || []).map((r) => r);

  // Satu query: role default + semua role yang ditugaskan
  let roleDocs = await WorkspaceRole.find({
    workspaceId,
    $or: [
      { isDefaultRole: true },
      ...(assignedRoleIds.length > 0
        ? [{ _id: { $in: assignedRoleIds } }]
        : []),
    ],
  }).lean();

  // Pastikan role default ada (auto-provision saat pertama kali)
  if (!roleDocs.some((r) => r.isDefaultRole)) {
    await WorkspaceRole.ensureDefaultRole(workspaceId);
    roleDocs = await WorkspaceRole.find({
      workspaceId,
      $or: [
        { isDefaultRole: true },
        ...(assignedRoleIds.length > 0
          ? [{ _id: { $in: assignedRoleIds } }]
          : []),
      ],
    }).lean();
  }

  const isOwner =
    workspace.ownerId?.toString() === userId ||
    membership.role === "owner";

  // Union permission
  const permissions = new Set();
  for (const role of roleDocs) {
    (role.permissions || []).forEach((p) => permissions.add(p));
  }

  // Preset legacy — menjaga perilaku lama untuk data yang belum termigrasi
  const legacyPreset = LEGACY_PRESETSString(membership.role)] || [];
  legacyPreset.forEach((p) => permissions.add(p));

  const hasAdministrator = permissions.has("administrator");

  // Hierarki: kekuatan efektif = max(power role lama, posisi role tertinggi)
  // Owner = tak terbatas.
  let power = LEGACY_POWERString(membership.role)] ?? 0;
  let topPosition = null;
  if (isOwner) {
    power = Infinity;
  } else {
    for (const role of roleDocs) {
      if (role.isDefaultRole) continue;
      if (!assignedRoleIds.some((id) => id.toString() === role._id.toString()))
        continue;
      if (typeof role.position === "number" && role.position > power) {
        power = role.position;
      }
      if (topPosition === null || role.position > topPosition) {
        topPosition = role.position;
      }
    }
  }

  return {
    workspace,
    membership,
    isOwner,
    hasAdministrator,
    permissions,
    roles: roleDocs,
    power,
    topPosition,
  };
};

/**
 * Cek apakah konteks memiliki permission tertentu.
 * Owner & administrator selalu lolos.
 */
const hasPermission = (ctx, permissionKey) => {
  if (!ctx) return false;
  if (ctx.isOwner || ctx.hasAdministrator) return true;
  return ctx.permissions.has(permissionKey);
};

/**
 * Serialize permission efektif menjadi array (untuk response API / client).
 */
const getEffectivePermissionList = (ctx) => {
  if (!ctx) return [];
  if (ctx.isOwner || ctx.hasAdministrator) {
    return [...ALL_PERMISSION_KEYS];
  }
  return [...ctx.permissions];
};

/**
 * Serialize roles untuk response API.
 */
const serializeRoles = (roles) =>
  (roles || []).map((r) => ({
    _id: r._id,
    name: r.name,
    color: r.color,
    position: r.position,
    isDefaultRole: r.isDefaultRole,
    isSystem: r.isSystem,
  }));

module.exports = {
  resolveMemberContext,
  hasPermission,
  getEffectivePermissionList,
  serializeRoles,
};
