/**
 * ──────────────────────────────────────────────────────────────
 *  KATALOG PERMISSION (RBAC dinamis ala Discord)
 * ──────────────────────────────────────────────────────────────
 *  Sumber kebenaran tunggal untuk daftar permission yang tersedia.
 *  Client punya mirror di client/lib/permissions-catalog.js —
 *  keduanya harus di-update bersamaan saat menambah permission baru.
 *
 *  Setiap permission:
 *   - key   : identifier unik yang disimpan di WorkspaceRole.permissions
 *   - label : nama yang ditampilkan ke user (Bahasa Indonesia)
 *   - desc  : penjelasan singkat untuk user
 *   - danger: true → permission berbahaya (ditampilkan dengan warna khusus)
 */

const PERMISSION_CATALOG = [
  {
    key: "general",
    label: "Umum",
    permissions: [
      {
        key: "viewWorkspace",
        label: "Lihat Workspace",
        desc: "Melihat workspace, dashboard, dan profil member",
      },
      {
        key: "manageWorkspace",
        label: "Kelola Workspace",
        desc: "Mengubah nama, deskripsi, dan logo workspace",
      },
      {
        key: "archiveWorkspace",
        label: "Arsipkan Workspace",
        desc: "Mengarsipkan dan membatalkan arsip workspace",
      },
      {
        key: "deleteWorkspace",
        label: "Hapus Workspace",
        desc: "Menghapus workspace secara permanen (soft delete)",
        danger: true,
      },
    ],
  },
  {
    key: "membership",
    label: "Keanggotaan",
    permissions: [
      {
        key: "viewMembers",
        label: "Lihat Member",
        desc: "Melihat daftar member beserta role-nya",
      },
      {
        key: "inviteMembers",
        label: "Undang Member",
        desc: "Mengirim undangan via email dan link undangan",
      },
      {
        key: "manageMembers",
        label: "Kelola Member",
        desc: "Mengubah peran dasar dan mengeluarkan member",
        danger: true,
      },
      {
        key: "manageRoles",
        label: "Kelola Role",
        desc: "Membuat, mengubah, menghapus role, dan menugaskan role ke member",
        danger: true,
      },
      {
        key: "transferOwnership",
        label: "Transfer Kepemilikan",
        desc: "Memindahkan kepemilikan workspace ke member lain",
        danger: true,
      },
    ],
  },
  {
    key: "tasks",
    label: "Task & Kanban",
    permissions: [
      {
        key: "viewTasks",
        label: "Lihat Task",
        desc: "Melihat daftar task, kanban, dan kalender",
      },
      {
        key: "createTask",
        label: "Buat Task",
        desc: "Membuat task baru di workspace",
      },
      {
        key: "manageTasks",
        label: "Kelola Task",
        desc: "Mengedit, mengarsipkan, dan menghapus task milik siapa pun",
      },
      {
        key: "assignTasks",
        label: "Assign Task",
        desc: "Menugaskan task kepada member lain",
      },
    ],
  },
  {
    key: "events",
    label: "Event",
    permissions: [
      {
        key: "viewEvents",
        label: "Lihat Event",
        desc: "Melihat daftar event dan detailnya",
      },
      {
        key: "createEvent",
        label: "Buat Event",
        desc: "Membuat event baru di workspace",
      },
      {
        key: "manageEvents",
        label: "Kelola Event",
        desc: "Mengedit dan menghapus event milik siapa pun",
      },
    ],
  },
  {
    key: "ideas",
    label: "Ide",
    permissions: [
      {
        key: "viewIdeas",
        label: "Lihat Ide",
        desc: "Melihat papan ide dan voting",
      },
      {
        key: "createIdea",
        label: "Buat Ide",
        desc: "Mengirim ide baru ke papan ide",
      },
      {
        key: "manageIdeas",
        label: "Kelola Ide",
        desc: "Mengubah label dan menghapus ide milik siapa pun",
      },
    ],
  },
  {
    key: "boards",
    label: "Brainstorming",
    permissions: [
      {
        key: "viewBoards",
        label: "Lihat Papan",
        desc: "Melihat papan brainstorming yang tersimpan",
      },
      {
        key: "createBoard",
        label: "Buat Papan",
        desc: "Membuat papan brainstorming baru",
      },
      {
        key: "manageBoards",
        label: "Kelola Papan",
        desc: "Mengedit dan menghapus papan milik siapa pun",
      },
    ],
  },
  {
    key: "divisions",
    label: "Divisi",
    permissions: [
      {
        key: "viewDivisions",
        label: "Lihat Divisi",
        desc: "Melihat divisi dan anggotanya",
      },
      {
        key: "manageDivisions",
        label: "Kelola Divisi",
        desc: "Membuat, mengedit divisi, dan mengelola anggotanya",
      },
      {
        key: "manageDivisionFinance",
        label: "Kelola Keuangan Divisi",
        desc: "Mengelola kas, infaq, dan jamaah divisi",
        danger: true,
      },
      {
        key: "manageSpreadsheets",
        label: "Kelola Spreadsheet",
        desc: "Mengedit lembar pelacakan data divisi",
      },
    ],
  },
  {
    key: "others",
    label: "Lainnya",
    permissions: [
      {
        key: "viewActivityLog",
        label: "Lihat Log Aktivitas",
        desc: "Melihat riwayat aktivitas workspace",
      },
      {
        key: "createLabels",
        label: "Buat Label",
        desc: "Membuat label task baru",
      },
      {
        key: "manageLabels",
        label: "Kelola Label",
        desc: "Mengubah dan menghapus label",
      },
      {
        key: "exportData",
        label: "Export Data",
        desc: "Mengunduh data workspace ke berbagai format",
      },
      {
        key: "useAI",
        label: "Gunakan AI",
        desc: "Menggunakan fitur AI chat dan aksi AI",
      },
      {
        key: "manageIntegrations",
        label: "Kelola Integrasi",
        desc: "Mengelola integrasi WhatsApp dan pengaturan teknis lainnya",
        danger: true,
      },
    ],
  },
];

// ── Permission meta (tidak masuk kategori, ditampilkan terpisah) ──
const META_PERMISSIONS = [
  {
    key: "administrator",
    label: "Administrator",
    desc: "Membypass semua permission — akses penuh ke seluruh workspace",
    danger: true,
  },
];

// Flatten semua key permission yang valid
const ALL_PERMISSION_KEYS = [
  ...PERMISSION_CATALOG.flatMap((c) => c.permissions.map((p) => p.key)),
  ...META_PERMISSIONS.map((p) => p.key),
];

const PERMISSION_LABELS = Object.fromEntries(
  [
    ...PERMISSION_CATALOG.flatMap((c) => c.permissions),
    ...META_PERMISSIONS,
  ].map((p) => [p.key, p.label]),
);

/**
 * Validasi: apakah key permission dikenal?
 */
const isValidPermissionKey = (key) =>
  ALL_PERMISSION_KEYS.includes(key);

/**
 * Validasi array permission: semua key harus dikenal, tanpa duplikat.
 * Return array bersih atau throw Error.
 */
const sanitizePermissions = (perms) => {
  if (!Array.isArray(perms)) {
    throw new Error("permissions harus berupa array of string");
  }
  const seen = new Set();
  const clean = [];
  for (const key of perms) {
    if (typeof key !== "string" || !isValidPermissionKey(key)) {
      throw new Error(`Permission tidak dikenal: ${key}`);
    }
    if (!seen.has(key)) {
      seen.add(key);
      clean.push(key);
    }
  }
  return clean;
};

// ──────────────────────────────────────────────────────────────
//  PRESET — permission dasar per role lama (owner/admin/member/guest)
//  Menjaga kompatibilitas penuh dengan data lama: member yang belum
//  punya role baru tetap punya kemampuan yang sama seperti sebelumnya.
// ──────────────────────────────────────────────────────────────
const BASELINE_PERMISSIONS = [
  // Setara akses "lihat" yang selama ini diberikan ke semua member
  "viewWorkspace",
  "viewMembers",
  "viewTasks",
  "viewEvents",
  "viewIdeas",
  "viewBoards",
  "viewDivisions",
  "viewActivityLog",
];

const LEGACY_PRESETS = {
  guest: [],
  member: [
    ...BASELINE_PERMISSIONS,
    "createTask",
    "manageTasks",
    "assignTasks",
    "createEvent",
    "manageEvents",
    "createIdea",
    "manageIdeas",
    "createBoard",
    "manageBoards",
    "manageDivisions",
    "manageDivisionFinance",
    "manageSpreadsheets",
    "createLabels",
    "exportData",
    "useAI",
  ],
  admin: [
    // Semua permission kecuali: administrator, deleteWorkspace,
    // transferOwnership, manageIntegrations (tetap owner-only seperti dulu)
    ...ALL_PERMISSION_KEYS.filter(
      (k) =>
        !["administrator", "deleteWorkspace", "transferOwnership", "manageIntegrations"].includes(
          k,
        ),
    ),
  ],
  owner: [...ALL_PERMISSION_KEYS],
};

// Kekuatan hierarki virtual per role lama (untuk pembanding posisi role baru)
// Custom role bernilai 1..N; member(10) < admin(1000) < owner(Infinity)
const LEGACY_POWER = { guest: 0, member: 10, admin: 1000 };

module.exports = {
  PERMISSION_CATALOG,
  META_PERMISSIONS,
  ALL_PERMISSION_KEYS,
  PERMISSION_LABELS,
  isValidPermissionKey,
  sanitizePermissions,
  BASELINE_PERMISSIONS,
  LEGACY_PRESETS,
  LEGACY_POWER,
};
