const WorkspaceMember = require("../models/WorkspaceMember");
const Workspace = require("../models/Workspace");
const AppError = require("../utils/AppError");
const rbacService = require("../services/rbac.service");
const { isValidPermissionKey } = require("../config/permissions");

/**
 * ──────────────────────────────────────────────────────────────
 *  Helper internal: muat workspace + membership + konteks RBAC
 * ──────────────────────────────────────────────────────────────
 */
const loadContext = async (req) => {
  const workspaceId = req.params.id || req.params.workspaceId;
  const userId = req.user.id;

  if (!workspaceId) {
    throw new AppError("Workspace ID diperlukan", 400);
  }

  // Cek workspace exists
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) {
    throw new AppError("Workspace tidak ditemukan", 404);
  }

  // Cek membership
  const membership = await WorkspaceMember.findMembership(
    workspaceId,
    userId,
  );
  if (!membership) {
    throw new AppError("Kamu bukan member workspace ini", 403);
  }

  // Resolve konteks RBAC (permission dinamis)
  const rbac = await rbacService.resolveMemberContext(workspace, membership);

  // Attach ke request untuk dipakai di controller
  req.workspace = workspace;
  req.workspaceMember = membership;
  req.rbac = rbac;

  return { workspace, membership, rbac };
};

/**
 * ──────────────────────────────────────────────────────────────
 *  Middleware: Verifikasi user adalah member workspace
 *  (mode lama, kompatibel dengan guard role lama)
 *
 *  @param  {...string} allowedRoles - Role lama yang diizinkan (kosong = semua member)
 *
 *  Perilaku:
 *    workspaceMember()                    → semua member bisa akses
 *    workspaceMember("owner", "admin")    → role lama owner/admin,
 *                                           ATAU owner workspace,
 *                                           ATAU punya permission "administrator"
 *
 *  Selalu melampirkan req.rbac = { isOwner, hasAdministrator,
 *  permissions(Set), roles, power } sehingga controller juga bisa
 *  memakai permission granular.
 */
const workspaceMember = (...roles) => {
  const allowedRoles =
    roles.length === 1 && Array.isArray(roles[0]) ? roles[0] : roles;

  return async (req, res, next) => {
    try {
      const { membership, rbac } = await loadContext(req);

      // Cek role legacy jika ada batasan — dengan bypass dinamis:
      // owner workspace atau pemegang permission "administrator" selalu lolos.
      if (
        allowedRoles.length > 0 &&
        !allowedRoles.includes(membership.role) &&
        !rbac.isOwner &&
        !rbac.hasAdministrator
      ) {
        return next(
          new AppError("Kamu tidak memiliki izin untuk aksi ini", 403),
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

const requireRole = workspaceMember;

/**
 * ──────────────────────────────────────────────────────────────
 *  Middleware: Verifikasi permission granular (RBAC dinamis)
 *
 *  @param {string} permission - key permission (lihat config/permissions.js)
 *
 *  Lolos jika salah satu dari:
 *    - user adalah owner workspace (akses penuh implisit)
 *    - user memegang permission "administrator" (bypass ala Discord)
 *    - permission key ada di union permission user
 *      (@everyone + role yang dimiliki + preset role lama)
 */
const requirePermission = (permission) => {
  if (!isValidPermissionKey(permission)) {
    throw new Error(`Permission tidak dikenal: ${permission}`);
  }

  return async (req, res, next) => {
    try {
      const { rbac } = await loadContext(req);

      if (!rbacService.hasPermission(rbac, permission)) {
        return next(
          new AppError("Kamu tidak memiliki izin untuk aksi ini", 403),
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * ──────────────────────────────────────────────────────────────
 *  Middleware: Verifikasi user bisa manage member target.
 *
 *  Aturan hierarki (ala Discord):
 *    - Hanya boleh mengelola member dengan kekuatan LEBIH RENDAH
 *      daripada diri sendiri (owner bypass & selalu tertinggi).
 *    - Role lama dipetakan ke kekuatan virtual:
 *      guest(0) < member(10) < role-custom(1..N) < admin(1000) < owner(∞)
 */
const canManageMember = async (req, res, next) => {
  try {
    const { userId: targetUserId } = req.params;
    const actorRbac = req.rbac;

    if (!targetUserId) {
      return next(new AppError("User ID target diperlukan", 400));
    }

    // Cari membership target
    const targetMembership = await WorkspaceMember.findMembership(
      req.workspace._id,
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
    if (actorRbac.power <= targetRbac.power) {
      return next(
        new AppError(
          "Kamu tidak bisa mengelola member dengan hierarki setara atau lebih tinggi",
          403,
        ),
      );
    }

    req.targetMembership = targetMembership;
    req.targetRbac = targetRbac;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  workspaceMember,
  requireRole,
  requirePermission,
  canManageMember,
};
