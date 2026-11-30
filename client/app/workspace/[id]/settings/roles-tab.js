"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useWorkspace } from "@/contexts/workspace-context";
import {
  PERMISSION_CATALOG,
  ALL_PERMISSION_KEYS,
  can,
} from "@/lib/permissions-catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Plus,
  Palette,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Trash2,
  Save,
  Loader2,
  Shield,
  ShieldAlert,
  Globe,
  Search,
  RotateCcw,
  Info,
} from "lucide-react";
import { toast } from "sonner";

// Palet warna ala Discord
const ROLE_COLORS = [
  "#99AAB5", "#1ABC9C", "#2ECC71", "#3498DB",
  "#9B59B6", "#E91E63", "#F1C40F", "#E67E22",
  "#E74C3C", "#95A5A6", "#607D8B", "#11806A",
];

const EMPTY_DRAFT = {
  name: "",
  color: "#99AAB5",
  permissions: new Set(),
};

function draftFromRole(role) {
  return {
    name: role.name,
    color: role.color,
    permissions: new Set(role.permissions || []),
  };
}

function isDraftDirty(draft, original) {
  if (!original) return true;
  if (draft.name !== original.name) return true;
  if (draft.color !== original.color) return true;
  const a = [...draft.permissions].sort().join(",");
  const b = [...original.permissions].sort().join(",");
  return a !== b;
}

function RoleColorDot({ color, className }) {
  return (
    <span
      className={className}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    />
  );
}

export default function RolesTab({ workspace }) {
  const {
    roles,
    rolesMeta,
    rolesLoading,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole,
    reorderRoles,
  } = useWorkspace();

  const [selectedId, setSelectedId] = useState(null); // "_new" = mode buat
  const [draft, setDraft] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [openCategories, setOpenCategories] = useState(() =>
    Object.fromEntries(PERMISSION_CATALOG.map((c) => [c.key, false])),
  );

  const workspaceId = workspace._id;

  useEffect(() => {
    if (workspaceId) fetchRoles(workspaceId);
  }, [workspaceId, fetchRoles]);

  const canManage = can(workspace, "manageRoles");
  const myPower = rolesMeta?.isOwner
    ? Infinity
    : (rolesMeta?.power ?? 0);

  const selectedRole = useMemo(
    () => roles.find((r) => r._id === selectedId) || null,
    [roles, selectedId],
  );

  const isCreating = selectedId === "_new";
  const isEveryone = !!selectedRole?.isDefaultRole;

  const selectRole = useCallback((role) => {
    setSelectedId(role._id);
    setDraft(draftFromRole(role));
  }, []);

  const startCreating = useCallback(() => {
    setSelectedId("_new");
    setDraft({ ...EMPTY_DRAFT, permissions: new Set() });
  }, []);

  // Bisa mengubah role: owner, atau role dengan posisi lebih rendah dari kekuatan sendiri
  const canEditSelected = useMemo(() => {
    if (!canManage) return false;
    if (isCreating) return true;
    if (!selectedRole) return false;
    if (rolesMeta?.isOwner) return true;
    if (selectedRole.isDefaultRole) return true; // permission @everyone bisa diubah
    return (selectedRole.position ?? 0) < myPower;
  }, [canManage, isCreating, selectedRole, rolesMeta, myPower]);

  const dirty = useMemo(() => {
    if (!draft) return false;
    if (isCreating) return draft.name.trim().length > 0;
    return isDraftDirty(draft, selectedRole);
  }, [draft, isCreating, selectedRole]);

  const filteredRoles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter((r) => r.name.toLowerCase().includes(q));
  }, [roles, searchQuery]);

  // ── Aksi ────────────────────────────────────────────
  const togglePermission = useCallback((key) => {
    setDraft((d) => {
      if (!d) return d;
      const perms = new Set(d.permissions);
      if (perms.has(key)) perms.delete(key);
      else perms.add(key);
      return { ...d, permissions: perms };
    });
  }, []);

  const handleSave = async () => {
    if (!draft || !draft.name.trim()) {
      toast.error("Nama role harus diisi");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: draft.name.trim(),
        color: draft.color,
        permissions: [...draft.permissions],
      };
      if (isCreating) {
        const created = await createRole(workspaceId, payload);
        setSelectedId(created._id);
        setDraft(draftFromRole(created));
        toast.success(`Role "${created.name}" berhasil dibuat`);
      } else {
        await updateRole(workspaceId, selectedRole._id, payload);
        setDraft({
          name: payload.name,
          color: payload.color,
          permissions: new Set(payload.permissions),
        });
        toast.success(`Role "${payload.name}" berhasil disimpan`);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Gagal menyimpan role",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedRole) return;
    try {
      await deleteRole(workspaceId, selectedRole._id);
      toast.success(`Role "${selectedRole.name}" berhasil dihapus`);
      setSelectedId(null);
      setDraft(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Gagal menghapus role",
      );
    } finally {
      setConfirmDelete(false);
    }
  };

  const moveRole = async (roleId, direction) => {
    // Ambil urutan custom role saat ini (paling atas → bawah)
    const custom = roles.filter((r) => !r.isDefaultRole);
    const idx = custom.findIndex((r) => r._id === roleId);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= custom.length) return;

    const next = [...custom];
    const [ moved] = next.splice(idx, 1);
    next.splice(swapIdx, 0, moved);

    try {
      await reorderRoles(
        workspaceId,
        next.map((r) => r._id),
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Gagal mengubah urutan role",
      );
    }
  };

  const categoryCount = (category) => {
    const total = category.permissions.length;
    const active = category.permissions.filter((p) =>
      draft?.permissions.has(p.key),
    ).length;
    return { total, active };
  };

  // ── Render ───────────────────────────────────────
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* ══ Panel kiri: daftar role ══ */}
      <Card className="lg:col-span-4 rounded-2xl border-border/80 shadow-xs bg-card/60 backdrop-blur-xs h-fit">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">
                Role
              </CardTitle>
              <CardDescription className="text-xs">
                {roles.length} role · hierarki dari atas ke bawah
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {canManage && (
            <Button
              className="w-full gap-2 rounded-xl h-9 text-xs shadow-xs"
              onClick={startCreating}
              variant={isCreating ? "secondary" : "default"}
            >
              <Plus className="h-4 w-4" />
              Buat Role Baru
            </Button>
          )}

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/70" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari role..."
              className="pl-8 h-9 rounded-xl bg-background/50 border-border/80 text-xs"
            />
          </div>

          {rolesLoading ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <p className="text-xs">Memuat role...</p>
            </div>
          ) : filteredRoles.length === 0 ? (
            <div className="text-center py-8 text-xs text-muted-foreground border border-dashed border-border/80 rounded-xl">
              {searchQuery ? "Tidak ada role yang cocok" : "Belum ada role"}
            </div>
          ) : (
            <div className="space-y-1">
              {filteredRoles.map((role) => {
                const active = role._id === selectedId;
                const everyone = role.isDefaultRole;
                const locked =
                  !canManage ||
                  (!rolesMeta?.isOwner &&
                    !everyone &&
                    (role.position ?? 0) >= myPower);
                return (
                  <button
                    key={role._id}
                    type="button"
                    onClick={() => selectRole(role)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors group ${
                      active
                        ? "bg-primary/10 border border-primary/25"
                        : "hover:bg-muted/40 border border-transparent"
                    }`}
                  >
                    <RoleColorDot
                      color={role.color}
                      className={`shrink-0 rounded-full ${everyone ? "w-3 h-3" : "w-3.5 h-3.5"} ${active ? "ring-2 ring-offset-2 ring-background" : ""}`}
                    />
                    <span
                      className="text-sm font-medium truncate"
                      style={{ color: role.color }}
                    >
                      {role.name}
                    </span>
                    {everyone && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        </TooltipTrigger>
                        <TooltipContent className="text-xs">
                          Role default — berlaku ke semua member
                        </TooltipContent>
                      </Tooltip>
                    )}
                    {locked && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <ShieldAlert className="h-3.5 w-3.5 text-muted-foreground/70 shrink-0" />
                        </TooltipTrigger>
                        <TooltipContent className="text-xs">
                          Hierarkimu tidak cukup untuk mengubah role ini
                        </TooltipContent>
                      </Tooltip>
                    )}
                    <span className="ml-auto text-2xs text-muted-foreground shrink-0">
                      {role.memberCount} member
                    </span>
                    {/* Reorder muncul saat hover (hanya custom role) */}
                    {canManage && !everyone && (
                      <span className="flex flex-col shrink-0 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveRole(role._id, -1);
                          }}
                          className="rounded hover:bg-muted p-0.5"
                        >
                          <ChevronUp className="h-3 w-3 text-muted-foreground" />
                        </span>
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveRole(role._id, +1);
                          }}
                          className="rounded hover:bg-muted p-0.5"
                        >
                          <ChevronDown className="h-3 w-3 text-muted-foreground" />
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <p className="text-2xs text-muted-foreground leading-relaxed pt-1">
            Role di urutan atas lebih tinggi hierarkinya — role di bawah tidak
            bisa mengelola role di atasnya, mirip Discord.
          </p>
        </CardContent>
      </Card>

      {/* ══ Panel kanan: editor role ══ */}
      <Card className="lg:col-span-8 rounded-2xl border-border/80 shadow-xs bg-card/60 backdrop-blur-xs">
        {!draft ? (
          <CardContent className="py-16">
            <div className="flex flex-col items-center text-center gap-3 text-muted-foreground">
              <div className="p-3 rounded-2xl bg-muted/60 border border-border/80">
                <Palette className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-foreground">
                Pilih role untuk mulai mengedit
              </p>
              <p className="text-xs max-w-sm leading-relaxed">
                Klik salah satu role di panel kiri untuk mengubah nama, warna,
                dan permission-nya. Role default{" "}
                <span className="font-semibold text-foreground">@everyone</span>{" "}
                adalah dasar permission seluruh member.
              </p>
            </div>
          </CardContent>
        ) : (
          <>
            <CardHeader className="pb-3 border-b border-border/60">
              <div className="flex items-center gap-2.5">
                <RoleColorDot
                  color={draft.color}
                  className="w-4 h-4 rounded-full shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <CardTitle className="text-base font-semibold truncate">
                    {isCreating
                      ? "Role Baru"
                      : selectedRole.name}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {isCreating ? (
                      <>Role baru akan ditempatkan di dasar hierarki</>
                    ) : isEveryone ? (
                      <>
                        <Globe className="h-3 w-3 inline mr-1 -mt-0.5" />
                        Role default — otomatis berlaku ke{" "}
                        {selectedRole.memberCount} member
                      </>
                    ) : (
                      <>
                        Posisi #{selectedRole.position} ·{" "}
                        {selectedRole.memberCount} member ·{" "}
                        {selectedRole.permissions.length} permission aktif
                      </>
                    )}
                  </CardDescription>
                </div>
                {!isCreating && !isEveryone && canManage && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 rounded-xl text-xs shrink-0"
                    disabled={!canEditSelected}
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Hapus
                  </Button>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-5 pt-4">
              {/* Info role default */}
              {isEveryone && (
                <Alert className="rounded-xl border-primary/25 bg-primary/5">
                  <Info className="h-4 w-4 text-primary" />
                  <AlertDescription className="text-xs leading-relaxed">
                    Permission <b>@everyone</b> adalah dasar untuk semua member
                    — permission ini digabung (union) dengan permission role
                    lain yang dimiliki member.
                  </AlertDescription>
                </Alert>
              )}
              {!canManage && (
                <Alert className="rounded-xl">
                  <ShieldAlert className="h-4 w-4 text-muted-foreground" />
                  <AlertDescription className="text-xs">
                    Kamu hanya bisa melihat — butuh permission{" "}
                    <b>Kelola Role</b> untuk mengubah.
                  </AlertDescription>
                </Alert>
              )}
              {selectedRole && !isCreating && !isEveryone && !canEditSelected && canManage && (
                <Alert className="rounded-xl">
                  <ShieldAlert className="h-4 w-4 text-muted-foreground" />
                  <AlertDescription className="text-xs">
                    Role ini setara atau lebih tinggi daripada hierarkimu —
                    tidak bisa kamu ubah.
                  </AlertDescription>
                </Alert>
              )}

              {/* Nama & warna */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Nama Role</Label>
                  <Input
                    value={draft.name}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, name: e.target.value }))
                    }
                    disabled={isEveryone || !canEditSelected}
                    maxLength={50}
                    placeholder="mis. Moderator, Ketua Divisi, Tim Acara..."
                    className="h-9 rounded-xl bg-background/50 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Warna Role</Label>
                  <div className="flex items-center gap-2">
                    <div className="flex flex-wrap gap-1.5 p-1">
                      {ROLE_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Warna ${c}`}
                          onClick={() =>
                            setDraft((d) => ({ ...d, color: c }))
                          }
                          disabled={!canEditSelected}
                          className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 ${
                            draft.color.toLowerCase() === c.toLowerCase()
                              ? "border-foreground scale-110"
                              : "border-transparent"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <Input
                      value={draft.color}
                      onChange={(e) => {
                        const v = e.target.value.startsWith("#")
                          ? e.target.value
                          : `#${e.target.value}`;
                        setDraft((d) => ({ ...d, color: v.slice(0, 7) }));
                      }}
                      disabled={!canEditSelected}
                      className="w-24 h-8 rounded-lg font-mono text-xs uppercase bg-background/50"
                      maxLength={7}
                    />
                  </div>
                </div>
              </div>

              {/* Permission Administrator */}
              <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold flex items-center gap-1.5 text-destructive">
                      <ShieldAlert className="h-4 w-4" />
                      Administrator
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Membypass semua permission — akses penuh ke seluruh
                      workspace (kecuali menghapus workspace & transfer
                      kepemilikan)
                    </p>
                  </div>
                  <Switch
                    checked={draft.permissions.has("administrator")}
                    onCheckedChange={() => togglePermission("administrator")}
                    disabled={
                      !canEditSelected ||
                      (rolesMeta?.isOwner ? false : true)
                    }
                    className="data-[state=checked]:bg-destructive"
                  />
                </div>
                {draft.permissions.has("administrator") && (
                  <p className="text-2xs text-destructive mt-2">
                    Aktif — member dengan role ini memiliki seluruh permission.
                  </p>
                )}
              </div>

              {/* Kategori permission */}
              <div className="space-y-2">
                {PERMISSION_CATALOG.map((category) => {
                  const { total, active } = categoryCount(category);
                  const open = !!openCategories[category.key];
                  return (
                    <Collapsible
                      key={category.key}
                      open={open}
                      onOpenChange={(v) =>
                        setOpenCategories((s) => ({
                          ...s,
                          [category.key]: v,
                        }))
                      }
                      className="rounded-xl border border-border/70 bg-background/40"
                    >
                      <CollapsibleTrigger className="w-full flex items-center gap-2 px-3.5 py-2.5 hover:bg-muted/40 transition-colors">
                        <ChevronRight
                          className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${open ? "rotate-90" : ""}`}
                        />
                        <span className="text-sm font-semibold">
                          {category.label}
                        </span>
                        <Badge
                          variant="secondary"
                          className="ml-auto text-2xs rounded-full px-2 font-medium"
                        >
                          {active}/{total}
                        </Badge>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="px-1 pb-1">
                        {category.permissions.map((perm) => (
                          <div
                            key={perm.key}
                            className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg hover:bg-muted/30"
                          >
                            <div className="min-w-0">
                              <p
                                className={`text-xs font-medium ${perm.danger ? "text-destructive" : ""}`}
                              >
                                {perm.label}
                              </p>
                              <p className="text-2xs text-muted-foreground">
                                {perm.desc}
                              </p>
                            </div>
                            <Switch
                              size="sm"
                              checked={draft.permissions.has(perm.key)}
                              onCheckedChange={() => togglePermission(perm.key)}
                              disabled={!canEditSelected}
                              className={
                                perm.danger
                                  ? "data-[state=checked]:bg-destructive"
                                  : undefined
                              }
                            />
                          </div>
                        ))}
                      </CollapsibleContent>
                    </Collapsible>
                  );
                })}
              </div>

              {/* Footer aksi */}
              {canManage && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
                  <Button
                    onClick={handleSave}
                    disabled={!dirty || saving || !draft.name.trim()}
                    className="gap-2 rounded-xl text-xs shadow-xs"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    {isCreating ? "Buat Role" : "Simpan Perubahan"}
                  </Button>
                  {!isCreating && (
                    <Button
                      variant="ghost"
                      onClick={() => setDraft(draftFromRole(selectedRole))}
                      disabled={!dirty || saving}
                      className="gap-2 rounded-xl text-xs"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Batalkan
                    </Button>
                  )}
                  <span className="ml-auto text-2xs text-muted-foreground">
                    {[
                      ...draft.permissions,
                    ].length.toLocaleString()}{" "}
                    / {ALL_PERMISSION_KEYS.length} permission aktif
                  </span>
                </div>
              )}
            </CardContent>
          </>
        )}
      </Card>

      {/* Konfirmasi hapus */}
      <AlertDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
      >
        <AlertDialogContent className="rounded-2xl p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-semibold">
              Hapus Role
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs leading-relaxed pt-1">
              Yakin menghapus role{" "}
              <span
                className="font-semibold"
                style={{ color: selectedRole?.color }}
              >
                {selectedRole?.name}
              </span>
              ? Member yang memilikinya akan kehilangan permission dari role
              ini. Tindakan ini tidak bisa dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 mt-4">
            <AlertDialogCancel className="rounded-xl text-xs">
              Batal
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={handleDelete}
              className="rounded-xl text-xs gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus Role
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
