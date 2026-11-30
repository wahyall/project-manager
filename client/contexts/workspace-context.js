"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState({ active: [], archived: [] });
  const [currentWorkspace, setCurrentWorkspaceState] = useState(null);
  const [ members, setMembers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [rolesMeta, setRolesMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [ membersLoading, setMembersLoading] = useState(false);
  const [rolesLoading, setRolesLoading] = useState(false);

  // Fetch all workspaces
  const fetchWorkspaces = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await api.get("/workspaces");
      setWorkspaces(data.data);
      return data.data;
    } catch (error) {
      console.error("Failed to fetch workspaces:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch single workspace
  const fetchWorkspace = useCallback(async (workspaceId) => {
    if (!workspaceId) return null;
    const { data } = await api.get(`/workspaces/${workspaceId}`);
    return data.data.workspace;
  }, []);

  // Set current workspace
  const setCurrentWorkspace = useCallback(
    async (workspaceOrId) => {
      if (!workspaceOrId) {
        setCurrentWorkspaceState(null);
        localStorage.removeItem("currentWorkspaceId");
        return null;
      }

      // If updater function (e.g. setCurrentWorkspace(prev => ...))
      if (typeof workspaceOrId === "function") {
        setCurrentWorkspaceState(workspaceOrId);
        return;
      }

      // If already a workspace object
      if (typeof workspaceOrId === "object" && workspaceOrId._id) {
        setCurrentWorkspaceState(workspaceOrId);
        localStorage.setItem("currentWorkspaceId", workspaceOrId._id);
        return workspaceOrId;
      }

      const workspaceId = workspaceOrId;
      try {
        const { data } = await api.get(`/workspaces/${workspaceId}`);
        setCurrentWorkspaceState(data.data.workspace);
        localStorage.setItem("currentWorkspaceId", workspaceId);
        return data.data.workspace;
      } catch (error) {
        console.error("Failed to load workspace, retrying...", error);
        try {
          // Retry once in case this was a failover event
          const { data } = await api.get(`/workspaces/${workspaceId}`);
          setCurrentWorkspaceState(data.data.workspace);
          localStorage.setItem("currentWorkspaceId", workspaceId);
          return data.data.workspace;
        } catch (retryError) {
          console.error("Failed to load workspace after retry:", retryError);
          localStorage.removeItem("currentWorkspaceId");
          throw retryError;
        }
      }
    },
    [],
  );

  // Create workspace
  const createWorkspace = useCallback(async (workspaceData) => {
    const { data } = await api.post("/workspaces", workspaceData);
    await fetchWorkspaces();
    return data.data.workspace;
  }, [fetchWorkspaces]);

  // Update workspace
  const updateWorkspace = useCallback(
    async (workspaceId, updates) => {
      const { data } = await api.put(`/workspaces/${workspaceId}`, updates);
      if (currentWorkspace?._id === workspaceId) {
        setCurrentWorkspaceState(data.data.workspace);
      }
      await fetchWorkspaces();
      return data.data.workspace;
    },
    [currentWorkspace, fetchWorkspaces],
  );

  // Delete workspace
  const deleteWorkspace = useCallback(
    async (workspaceId) => {
      await api.delete(`/workspaces/${workspaceId}`);
      if (currentWorkspace?._id === workspaceId) {
        setCurrentWorkspaceState(null);
        localStorage.removeItem("currentWorkspaceId");
      }
      await fetchWorkspaces();
    },
    [currentWorkspace, fetchWorkspaces],
  );

  // Archive / Unarchive
  const archiveWorkspace = useCallback(
    async (workspaceId) => {
      await api.post(`/workspaces/${workspaceId}/archive`);
      await fetchWorkspaces();
    },
    [fetchWorkspaces],
  );

  const unarchiveWorkspace = useCallback(
    async (workspaceId) => {
      await api.post(`/workspaces/${workspaceId}/unarchive`);
      await fetchWorkspaces();
    },
    [fetchWorkspaces],
  );

  // Members
  const fetchMembers = useCallback(async (workspaceId) => {
    setMembersLoading(true);
    try {
      const { data } = await api.get(`/workspaces/${workspaceId}/members`);
      setMembers(data.data.members);
      return data.data.members;
    } catch (error) {
      console.error("Failed to fetch members:", error);
    } finally {
      setMembersLoading(false);
    }
  }, []);

  const inviteMembers = useCallback(async (workspaceId, inviteData) => {
    const { data } = await api.post(
      `/workspaces/${workspaceId}/invite`,
      inviteData,
    );
    return data.data;
  }, []);

  const regenerateInviteLink = useCallback(async (workspaceId) => {
    const { data } = await api.post(
      `/workspaces/${workspaceId}/invite-link/regenerate`,
    );
    return data.data;
  }, []);

  const changeMemberRole = useCallback(
    async (workspaceId, userId, role) => {
      await api.put(`/workspaces/${workspaceId}/members/${userId}/role`, {
        role,
      });
      await fetchMembers(workspaceId);
    },
    [fetchMembers],
  );

  const removeMember = useCallback(
    async (workspaceId, userId) => {
      await api.delete(`/workspaces/${workspaceId}/members/${userId}`);
      await fetchMembers(workspaceId);
    },
    [fetchMembers],
  );

  const leaveWorkspace = useCallback(
    async (workspaceId) => {
      await api.post(`/workspaces/${workspaceId}/leave`);
      if (currentWorkspace?._id === workspaceId) {
        setCurrentWorkspaceState(null);
        localStorage.removeItem("currentWorkspaceId");
      }
      await fetchWorkspaces();
    },
    [currentWorkspace, fetchWorkspaces],
  );

  const transferOwnership = useCallback(
    async (workspaceId, targetUserId) => {
      await api.post(`/workspaces/${workspaceId}/transfer-ownership`, {
        targetUserId,
      });
      await fetchMembers(workspaceId);
      await setCurrentWorkspace(workspaceId);
    },
    [fetchMembers, setCurrentWorkspace],
  );

  // ── Role dinamis (RBAC ala Discord) ─────────────────────
  const fetchRoles = useCallback(async (workspaceId) => {
    if (!workspaceId) return [];
    setRolesLoading(true);
    try {
      const { data } = await api.get(`/workspaces/${workspaceId}/roles`);
      setRoles(data.data.roles);
      setRolesMeta(data.data.meta);
      return data.data;
    } catch (error) {
      console.error("Failed to fetch roles:", error);
      return [];
    } finally {
      setRolesLoading(false);
    }
  }, []);

  const createRole = useCallback(async (workspaceId, roleData) => {
    const { data } = await api.post(
      `/workspaces/${workspaceId}/roles`,
      roleData,
    );
    await fetchRoles(workspaceId);
    return data.data.role;
  }, [fetchRoles]);

  const updateRole = useCallback(
    async (workspaceId, roleId, updates) => {
      const { data } = await api.put(
        `/workspaces/${workspaceId}/roles/${roleId}`,
        updates,
      );
      await fetchRoles(workspaceId);
      return data.data.role;
    },
    [fetchRoles],
  );

  const deleteRole = useCallback(
    async (workspaceId, roleId) => {
      await api.delete(`/workspaces/${workspaceId}/roles/${roleId}`);
      await fetchRoles(workspaceId);
      await fetchMembers(workspaceId);
    },
    [fetchRoles, fetchMembers],
  );

  const reorderRoles = useCallback(
    async (workspaceId, order) => {
      const { data } = await api.put(
        `/workspaces/${workspaceId}/roles/reorder`,
        { order },
      );
      setRoles(data.data.roles);
      return data.data.roles;
    },
  );

  const setMemberRoles = useCallback(
    async (workspaceId, userId, roleIds) => {
      const { data } = await api.put(
        `/workspaces/${workspaceId}/roles/members/${userId}`,
        { roles: roleIds },
      );
      await fetchMembers(workspaceId);
      return data.data.member;
    },
    [fetchMembers],
  );

  // Auto-fetch workspaces when user is available
  useEffect(() => {
    if (user) {
      fetchWorkspaces();
    } else {
      setWorkspaces({ active: [], archived: [] });
      setCurrentWorkspaceState(null);
    }
  }, [user, fetchWorkspaces]);

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        currentWorkspace,
        members,
        roles,
        rolesMeta,
        loading,
        membersLoading,
        rolesLoading,
        fetchWorkspaces,
        fetchWorkspace,
        setCurrentWorkspace,
        createWorkspace,
        updateWorkspace,
        deleteWorkspace,
        archiveWorkspace,
        unarchiveWorkspace,
        fetchMembers,
        inviteMembers,
        regenerateInviteLink,
        changeMemberRole,
        removeMember,
        leaveWorkspace,
        transferOwnership,
        fetchRoles,
        createRole,
        updateRole,
        deleteRole,
        reorderRoles,
        setMemberRoles,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace harus digunakan di dalam WorkspaceProvider");
  }
  return context;
}
