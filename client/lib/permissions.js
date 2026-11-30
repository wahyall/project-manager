// client/lib/permissions.js

export const ADMIN_ROLES = ["owner", "admin"];

export const isWorkspaceAdmin = (role) => ADMIN_ROLES.includes(role);

/**
 * Cek permission dinamis (RBAC ala Discord) — workspace aktif kini membawa
 * `permissions` (array permission efektif dari server).
 * Owner selalu lolos; "administrator" mem-bypass semuanya.
 */
export const hasPermission = (workspace, key) => {
  if (!workspace) return false;
  if (workspace.role === "owner") return true;
  const perms = workspace.permissions;
  if (!Array.isArray(perms)) return false;
  if (perms.includes("administrator")) return true;
  return perms.includes(key);
};

export const getMemberUserId = (m) =>
  (m?.userId?._id || m?.userId)?.toString?.() || String(m?.userId || "");

/**
 * Daftar divisi di mana user memiliki role "leader"
 */
export const getLeaderDivisions = (divisions = [], userId) => {
  if (!userId) return [];
  const uid = userId.toString();
  return divisions.filter((d) =>
    (d.members || []).some(
      (m) => getMemberUserId(m) === uid && m.role === "leader",
    ),
  );
};

export const getLeaderDivisionIds = (divisions = [], userId) =>
  getLeaderDivisions(divisions, userId).map((d) =>
    (d._id?.toString?.() || String(d._id)),
  );

/**
 * Cek apakah user boleh membuat task baru.
 * Prioritas: permission dinamis (createTask) → role lama → ketua divisi.
 */
export const canCreateTask = ({
  workspace,
  role,
  divisions = [],
  userId,
}) => {
  if (workspace && Array.isArray(workspace.permissions)) {
    return hasPermission(workspace, "createTask");
  }
  if (isWorkspaceAdmin(role)) return true;
  const leaders = getLeaderDivisionIds(divisions, userId);
  return leaders.length > 0;
};

/**
 * Cek apakah user boleh mengelola penuh (edit data lengkap / hapus) task tertentu.
 */
export const canManageTask = ({
  task,
  workspace,
  role,
  divisions = [],
  userId,
}) => {
  if (workspace && Array.isArray(workspace.permissions)) {
    return hasPermission(workspace, "manageTasks");
  }
  if (isWorkspaceAdmin(role)) return true;
  if (!task || !userId) return false;

  const leaders = getLeaderDivisionIds(divisions, userId);
  if (leaders.length === 0) return false;

  const toId = (val) => (val?._id || val)?.toString?.() || String(val || "");
  const involved = [
    task.divisionId ? toId(task.divisionId) : null,
    ...(task.divisionIds || []).map(toId),
  ].filter(Boolean);

  return involved.some((id) => leaders.includes(id));
};

/**
 * Cek apakah user boleh membuat event baru.
 */
export const canCreateEvent = ({
  workspace,
  role,
  divisions = [],
  userId,
}) => {
  if (workspace && Array.isArray(workspace.permissions)) {
    return hasPermission(workspace, "createEvent");
  }
  if (isWorkspaceAdmin(role)) return true;
  const leaders = getLeaderDivisionIds(divisions, userId);
  return leaders.length > 0;
};

/**
 * Cek apakah user boleh mengelola penuh (edit data lengkap / hapus) event tertentu.
 */
export const canManageEvent = ({
  event,
  workspace,
  role,
  divisions = [],
  userId,
}) => {
  if (workspace && Array.isArray(workspace.permissions)) {
    return hasPermission(workspace, "manageEvents");
  }
  if (isWorkspaceAdmin(role)) return true;
  if (!event || !userId) return false;

  const leaders = getLeaderDivisionIds(divisions, userId);
  if (leaders.length === 0) return false;

  const eventDivId = (event.divisionId?._id || event.divisionId)?.toString?.();
  if (!eventDivId) return false;

  return leaders.includes(eventDivId);
};
