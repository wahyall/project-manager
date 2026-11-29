const mongoose = require("mongoose");
const { ALL_PERMISSION_KEYS } = require("../config/permissions");

/**
 * ──────────────────────────────────────────────────────────────
 *  WorkspaceRole — role dinamis ala Discord
 * ──────────────────────────────────────────────────────────────
 *  - name        : nama role (unik per workspace, case-insensitive)
 *  - color       : warna role ala Discord (hex)
 *  - position    : hierarki — makin tinggi makin berkuasa
 *  - permissions : daftar key permission yang di-grant (union saat dicek)
 *  - isDefaultRole : role "@everyone" — otomatis berlaku ke semua member
 *  - isSystem   : role sistem (tidak bisa dihapus)
 */
const workspaceRoleSchema = new mongoose.Schema(
  {
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Nama role harus diisi"],
      trim: true,
      minlength: [1, "Nama role minimal 1 karakter"],
      maxlength: [50, "Nama role maksimal 50 karakter"],
      set: (v) => (typeof v === "string" ? v.trim() : v),
    },
    nameLower: {
      type: String,
      default: "",
      select: false,
    },
    color: {
      type: String,
      default: "#99AAB5", // abu-abu Discord
      match: [/^#([0-9A-Fa-f]{6})$/, "Format warna harus hex (contoh: #FF5733)"],
    },
    position: {
      type: Number,
      required: true,
      default: 1,
      min: [0, "Posisi role tidak boleh negatif"],
    },
    permissions: {
      type: [String],
      default: [],
      enum: {
        values: ALL_PERMISSION_KEYS,
        message: "Permission tidak dikenal",
      },
    },
    isDefaultRole: {
      type: Boolean,
      default: false,
    },
    isSystem: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Nama role unik per workspace (case-insensitive)
workspaceRoleSchema.index(
  { workspaceId: 1, nameLower: 1 },
  { unique: true },
);
// Query list role per workspace, urut posisi
workspaceRoleSchema.index({ workspaceId: 1, position: -1 });

// ── Hooks ────────────────────────────────────────────────────
workspaceRoleSchema.pre("save", function (next) {
  if (typeof this.name === "string") {
    this.nameLower = this.name.toLowerCase();
  }
  next();
});

workspaceRoleSchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate();
  const name =
    (update.$set && update.$set.name) ||
    (typeof update.name === "string" ? update.name : null);
  if (name) {
    if (typeof update.$set === "object" && update.$set !== null) {
      update.$set.nameLower = name.toLowerCase();
    } else if (update.$set === undefined) {
      update.nameLower = name.toLowerCase();
    }
  }
  next();
});

// ── Statics ──────────────────────────────────────────────────

/**
 * Ambil role default (@everyone) workspace — buat jika belum ada.
 * Idempotent & aman dipanggil dari mana pun (lazim dipanggil di resolver).
 */
workspaceRoleSchema.statics.ensureDefaultRole = async function (
  workspaceId,
) {
  const existing = await this.findOne({
    workspaceId,
    isDefaultRole: true,
  });
  if (existing) return existing;

  const { BASELINE_PERMISSIONS } = require("../config/permissions");
  try {
    return await this.create({
      workspaceId,
      name: "@everyone",
      nameLower: "@everyone",
      color: "#99AAB5",
      position: 0,
      permissions: [...BASELINE_PERMISSIONS],
      isDefaultRole: true,
      isSystem: true,
    });
  } catch (err) {
    // Race condition (dibuat bersamaan oleh request lain) → ambil yang ada
    if (err.code === 11000) {
      return this.findOne({ workspaceId, isDefaultRole: true });
    }
    throw err;
  }
};

/**
 * List semua role workspace (termasuk default) — urut posisi turun.
 */
workspaceRoleSchema.statics.listByWorkspace = async function (
  workspaceId,
) {
  return this.find({ workspaceId }).sort({
    position: -1,
    createdAt: 1,
  });
};

module.exports = mongoose.model("WorkspaceRole", workspaceRoleSchema);
