const mongoose = require("mongoose");
const WorkspaceRole = require("../models/WorkspaceRole");
const WorkspaceMember = require("../models/WorkspaceMember");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const ActivityLogService = require("../services/activityLog.service");
const rbacService = require("../services/rbac.service");
const {
  PERMISSION_CATALOG,
  META_PERMISSIONS,
  ALL_PERMISSION_KEYS,
  sanitizePermissions,
} = require("../config/permissions");

const HEX_COLOR_RE = /^#([0-9A-Fa-f]{6})$/;

// ──────────────────────────────────────────────
// Helper: serialize role + jumlah member
// ──────────────────────────────────────────────
const serializeRole = (role, memberCount) => ({
  _id: role._id,
  name: role.name,
  color: role.color,
  position: role.position,
  permissions: role.permissions || [],
  isDefaultRole: role.isDefaultRole,
  isSystem: role.isSystem,
  memberCount: memberCount ?? 0,
  createdAt: role.createdAt,
  updatedAt: role.updatedAt,
});

const countRoleUsage = async (workspaceId) => {
  const counts = await WorkspaceMember.aggregate([
    { $match: { workspaceId } },
    { $unwind: { path: "$roles", preserveNullAndEmptyArrays: false } },
    { $group: { _id: "$roles", count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));
};

/**
 * Guard hierarki ala Discord: actor hanya boleh mengubah role yang
 * posisinya LEBIH RENDAH daripada kekuatannya sendiri (owner bypass).
 */
const assertRoleBelowPower = (rbac, role) => {
  if (rbac.isOwner) return;
  if (role.isDefaultRole) return; // @everyone posisi 0, boleh diubah permission-nya
  if ((role.position ?? 0) >= rbac.power) {
    throw new AppError(
      "Kamu tidak bisa mengubah role dengan hierarki setara atau lebih tinggi daripada kamu",
      403,
    );
  }
};

// ──────────────────────────────────────────────
// GET /api/workspaces/:id/roles — list role + katalog meta
// ──────────────────────────────────────────────
exports.listRoles = catchAsync(async (req, res) => {
  const workspaceId = req.workspace._id;
  const rbac = req.rbac;

  const [roles, usageCounts, totalMembers] = await Promise.all([
    WorkspaceRole.listByWorkspace(workspaceId),
    countRoleUsage(workspaceId),
    WorkspaceMember.countMembers(workspaceId),
  ]);

  const data = roles.map((role) =>
    serializeRole(
      role,
      role.isDefaultRole ? totalMembers : (usageCounts[role._id.toString()] || 0),
    ),
  );

  res.status(200).json({
    status: "success",
    data: {
      roles: data,
      meta: {
        isOwner: rbac.isOwner,
        power: Number.isFinite(rbac.power) ? rbac.power : null,
        totalMembers,
      },
    },
  });
});

// ──────────────────────────────────────────────
// GET /api/workspaces/:id/roles/catalog — katalog permission
// ──────────────────────────────────────────────
exports.getPermissionCatalog = (req, res) => {
  res.status(200).json({
    status: "success",
    data: {
      categories: PERMISSION_CATALOG,
      metaPermissions: META_PERMISSIONS,
      allKeys: ALL_PERMISSION_KEYS,
    },
  });
};

// ──────────────────────────────────────────────
// POST /api/workspaces/:id/roles — buat role baru
// Body: { name, color?, permissions? }
// ──────────────────────────────────────────────
exports.createRole = catchAsync(async (req, res, next) => {
  const { name, color, permissions } = req.body;
  const workspace = req.workspace;
  const rbac = req.rbac;

  if (!name || !name.trim()) {
    return next(new AppError("Nama role harus diisi", 400));
  }
  if (name.trim().toLowerCase() === "@everyone") {
    return next(
      new AppError("Nama @everyone hanya untuk role default", 400),
    );
  }

  // Nama harus unik per workspace (case-insensitive)
  const clash = await WorkspaceRole.findOne({
    workspaceId: workspace._id,
    nameLower: name.trim().toLowerCase(),
  });
  if (clash) {
    return next(new AppError("Sudah ada role dengan nama itu", 409));
  }

  let permissionList = [];
  try {
    permissionList = sanitizePermissions(permissions || []);
  } catch (err) {
    return next(new AppError(err.message, 400));
  }

  if (color !== undefined && !HEX_COLOR_RE.test(color)) {
    return next(new AppError("Format warna harus hex (contoh: #FF5733)", 400));
  }

  // Role baru ditempatkan paling bawah (di atas @everyone) — ala Discord
  const lowest = await WorkspaceRole.findOne({
    workspaceId: workspace._id,
    isDefaultRole: false,
  }).sort({ position: 1 });
  const position = Math.max(1, (lowest?.position ?? 2) - 1);

  // Guard: permission yang memberi akses lebih tinggi dari kekuatan actor
  if (!rbac.isOwner && permissionList.includes("administrator")) {
    return next(
      new AppError(
        "Kamu tidak bisa memberi permission Administrator ke role baru",
        403,
      ),
    );
  }

  const role = await WorkspaceRole.create({
    workspaceId: workspace._id,
    name: name.trim(),
    color: color || "#99AAB5",
    position,
    permissions: permissionList,
    createdBy: req.user.id,
  });

  ActivityLogService.log({
    workspaceId: workspace._id,
    actorId: req.user.id,
    action: "role.created",
    targetType: "role",
    targetId: role._id,
    targetName: role.name,
    details: { newValue: `${role.name} (#${role.color})` },
  });

  res.status(201).json({
    status: "success",
    data: { role: serializeRole(role, 0) },
  });
});

// ──────────────────────────────────────────────
// PUT /api/workspaces/:id/roles/reorder — susun ulang posisi role
// Body: { order: [roleId, roleId, ...] } (urutan dari paling atas)
// ──────────────────────────────────────────────
exports.reorderRoles = catchAsync(async (req, res, next) => {
  const { order } = req.body;
  const workspaceId = req.workspace._id;
  const rbac = req.rbac;

  if (!Array.isArray(order) || order.length === 0) {
    return next(new AppError("Urutan role (array) harus diisi", 400));
  }

  const roles = await WorkspaceRole.find({ workspaceId });
  const roleMap = new Map(roles.map((r) => [r._id.toString(), r]));

  // Validasi semua id valid & milik workspace ini
  const seen = new Set();
  const orderedCustom = [];
  for (const id of order) {
    const key = String(id);
    const role = roleMap.get(key);
    if (!role) {
      return next(new AppError(`Role ${id} tidak ditemukan`, 404));
    }
    if (role.isDefaultRole) {
      continue; // @everyone selalu di posisi 0
    }
    if (seen.has(key)) {
      return next(new AppError("Role duplikat dalam urutan", 400));
    }
    seen.add(key);
    orderedCustom.push(role);
  }

  // Guard hierarki: tidak boleh memindahkan role ke posisi ≥ kekuatan sendiri
  if (!rbac.isOwner) {
    const newPositionFloor = orderedCustom.length; // posisi tertinggi baru
    for (const role of orderedCustom) {
      if (role.position >= rbac.power || newPositionFloor >= rbac.power) {
        return next(
          new AppError(
            "Kamu tidak bisa menempatkan role setara atau lebih tinggi daripada hierarki kamu",
            403,
          ),
        );
      }
    }
  }

  // Posisi baru: paling atas = jumlah role custom, turun sampai 1
  const bulk = orderedCustom.map((role, index) => ({
    updateOne: {
      filter: { _id: role._id },
      update: { $set: { position: orderedCustom.length - index } },
    },
  }));
  if (bulk.length > 0) {
    await WorkspaceRole.bulkWrite(bulk);
  }

  ActivityLogService.log({
    workspaceId,
    actorId: req.user.id,
    action: "role.reordered",
    targetType: "role",
    targetId: workspaceId,
    targetName: "Roles",
    details: { newValue: orderedCustom.map((r) => r.name).join(" > ") },
  });

  const updated = await WorkspaceRole.listByWorkspace(workspaceId);
  const totalMembers = await WorkspaceMember.countMembers(workspaceId);
  const usageCounts = await countRoleUsage(workspaceId);

  res.status(200).json({
    status: "success",
    data: {
      roles: updated.map((r) =>
        serializeRole(
          r,
          r.isDefaultRole ? totalMembers : (usageCounts[r._id.toString()] || 0),
        ),
      ),
    },
  });
});

// ──────────────────────────────────────────────
// PUT /api/workspaces/:id/roles/:roleId — update role
// Body: { name?, color?, permissions? }
// ──────────────────────────────────────────────
exports.updateRole = catchAsync(async (req, res, next) => {
  const { roleId } = req.params;
  const { name, color, permissions } = req.body;
  const workspaceId = req.workspace._id;
  const rbac = req.rbac;

  const role = await WorkspaceRole.findOne({
    _id: roleId,
    workspaceId,
  });
  if (!role) {
    return next(new AppError("Role tidak ditemukan", 404));
  }

  // Guard hierarki Discord
  try {
    assertRoleBelowPower(rbac, role);
  } catch (err) {
    return next(err);
  }

  // ── Validasi & apply per field ──
  if (name !== undefined) {
    if (role.isDefaultRole) {
      return next(
        new AppError("Nama role default tidak bisa diubah", 400),
      );
    }
    if (!name.trim()) {
      return next(new AppError("Nama role tidak boleh kosong", 400));
    }
    const clash = await WorkspaceRole.findOne({
      workspaceId,
      nameLower: name.trim().toLowerCase(),
      _id: { $ne: role._id },
    });
    if (clash) {
      return next(new AppError("Sudah ada role dengan nama itu", 409));
    }
    role.name = name.trim();
  }

  if (color !== undefined) {
    if (!HEX_COLOR_RE.test(color)) {
      return next(
        new AppError("Format warna harus hex (contoh: #FF5733)", 400),
      );
    }
    role.color = color;
  }

  if (permissions !== undefined) {
    let permissionList;
    try {
      permissionList = sanitizePermissions(permissions);
    } catch (err) {
      return next(new AppError(err.message, 400));
    }
    // Guard: memberi permission Administrator hanya oleh owner
    if (
      !rbac.isOwner &&
      permissionList.includes("administrator") &&
      !role.permissions.includes("administrator")
    ) {
      return next(
        new AppError(
          "Hanya Owner yang bisa memberi permission Administrator",
          403,
        ),
      );
    }
    role.permissions = permissionList;
  }

  await role.save();

  ActivityLogService.log({
    workspaceId,
    actorId: req.user.id,
    action: "role.updated",
    targetType: "role",
    targetId: role._id,
    targetName: role.name,
    details: { field: "permissions/color/name" },
  });

  const usageCounts = await countRoleUsage(workspaceId);
  res.status(200).json({
    status: "success",
    data: {
      role: serializeRole(
        role,
        role.isDefaultRole
          ? await WorkspaceMember.countMembers(workspaceId)
          : usageCounts[role._id.toString()] || 0,
      ),
    },
  });
});

// ──────────────────────────────────────────────
// DELETE /api/workspaces/:id/roles/:roleId — hapus role
// ──────────────────────────────────────────────
exports.deleteRole = catchAsync(async (req, res, next) => {
  const { roleId } = req.params;
  const workspaceId = req.workspace._id;
  const rbac = req.rbac;

  const role = await WorkspaceRole.findOne({ _id: roleId, workspaceId });
  if (!role) {
    return next(new AppError("Role tidak ditemukan", 404));
  }
  if (role.isDefaultRole || role.isSystem) {
    return next(new AppError("Role default @everyone tidak bisa dihapus", 400));
  }

  try {
    assertRoleBelowPower(rbac, role);
  } catch (err) {
    return next(err);
  }

  const roleName = role.name;
  await WorkspaceRole.deleteOne({ _id: role._id });

  // Bersihkan referensi di membership semua member
  await WorkspaceMember.updateMany(
    { workspaceId },
    { $pull: { roles: role._id } },
  );

  ActivityLogService.log({
    workspaceId,
    actorId: req.user.id,
    action: "role.deleted",
    targetType: "role",
    targetId: role._id,
    targetName: roleName,
  });

  res.status(200).json({
    status: "success",
    message: `Role "${roleName}" berhasil dihapus`,
  });
});

// ──────────────────────────────────────────────
// PUT /api/workspaces/:id/roles/members/:userId
// Set role yang ditugaskan ke member. Body: { roles: [roleId, ...] }
// ──────────────────────────────────────────────
exports.setMemberRoles = catchAsync(async (req, res, next) => {
  const { userId: targetUserId } = req.params;
  const { roles: requestedRoleIds } = req.body;
  const workspaceId = req.workspace._id;
  const rbac = req.rbac;

  if (!Array.isArray(requestedRoleIds)) {
    return next(new AppError("roles harus berupa array", 400));
  }

  if (targetUserId === req.user.id) {
    return next(new AppError("Tidak bisa mengubah role sendiri", 400));
  }

  // Membership target + konteks hierarkinya
  const targetMembership = await WorkspaceMember.findMembership(
    workspaceId,
    targetUserId,
  );
  if (!targetMembership) {
    return next(new AppError("User bukan member workspace ini", 404));
  }

  const targetRbac = await rbacService.resolveMemberContext(
    req.workspace,
    targetMembership,
  );

  // Tidak boleh mengelola member dengan kekuatan setara / lebih tinggi
  if (rbac.power <= targetRbac.power) {
    return next(
      new AppError(
        "Kamu tidak bisa mengubah role member dengan hierarki setara atau lebih tinggi",
        403,
      ),
    );
  }

  // Validasi semua roleId
  const roleDocs = [];
  for (const id of requestedRoleIds) {
    const role = await WorkspaceRole.findOne({
      _id: id,
      workspaceId,
    });
    if (!role) {
      return next(new AppError(`Role ${id} tidak ditemukan`, 404));
    }
    if (role.isDefaultRole) {
      continue; // default role implisit — tidak disimpan per member
    }
    // Guard: tidak boleh menugaskan role yang setara/lebih tinggi dari kekuatan sendiri
    if (!rbac.isOwner && (role.position ?? 0) >= rbac.power) {
      return next(
        new AppError(
          `Kamu tidak bisa menugaskan role "${role.name}" (hierarkinya setara atau lebih tinggi daripada kamu)`,
          403,
        ),
      );
    }
    roleDocs.push(role._id);
  }

  targetMembership.roles = roleDocs;
  await targetMembership.save();

  ActivityLogService.log({
    workspaceId,
    actorId: req.user.id,
    action: "member.roles_changed",
    targetType: "workspace",
    targetId: workspaceId,
    targetName: req.workspace.name,
    details: {
      newValue: `${targetMembership.userId}: ${roleDocs.length} role ditugaskan`,
    },
  });

  // Respon dengan membership + roles ter-populate
  const populated = await WorkspaceMember.findMembership(
    workspaceId,
    targetUserId,
  ).populate("roles", "name color position isDefaultRole");

  res.status(200).json({
    status: "success",
    data: {
      member: {
        userId: targetUserId,
        roles: (populated.roles || []).map((r) => ({
          _id: r._id,
          name: r.name,
          color: r.color,
          position: r.position,
          isDefaultRole: r.isDefaultRole,
        })),
      },
    },
  });
});
