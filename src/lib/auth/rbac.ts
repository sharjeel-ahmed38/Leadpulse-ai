export type WorkspaceRole = "owner" | "agent" | "viewer";

export type WorkspacePlan = "starter" | "pro" | "agency";

export type WorkspacePermission =
  | "workspace:view"
  | "workspace:manage"
  | "members:manage"
  | "bots:read"
  | "bots:create"
  | "bots:update"
  | "bots:delete"
  | "knowledge:manage"
  | "inbox:respond"
  | "leads:manage"
  | "bookings:manage"
  | "webhooks:manage";

const ROLE_PERMISSIONS: Record<WorkspaceRole, ReadonlySet<WorkspacePermission>> = {
  owner: new Set<WorkspacePermission>([
    "workspace:view",
    "workspace:manage",
    "members:manage",
    "bots:read",
    "bots:create",
    "bots:update",
    "bots:delete",
    "knowledge:manage",
    "inbox:respond",
    "leads:manage",
    "bookings:manage",
    "webhooks:manage",
  ]),
  agent: new Set<WorkspacePermission>([
    "workspace:view",
    "bots:read",
    "bots:create",
    "bots:update",
    "knowledge:manage",
    "inbox:respond",
    "leads:manage",
    "bookings:manage",
  ]),
  viewer: new Set<WorkspacePermission>(["workspace:view", "bots:read"]),
};

export function isValidWorkspaceRole(role: string): role is WorkspaceRole {
  return role === "owner" || role === "agent" || role === "viewer";
}

export function hasPermission(
  role: WorkspaceRole | null | undefined,
  permission: WorkspacePermission
): boolean {
  if (!role || !isValidWorkspaceRole(role)) {
    return false;
  }
  return ROLE_PERMISSIONS[role].has(permission);
}

export function canManageBots(role: WorkspaceRole | null | undefined): boolean {
  return hasPermission(role, "bots:create") && hasPermission(role, "bots:update");
}

export function canDeleteBot(role: WorkspaceRole | null | undefined): boolean {
  return hasPermission(role, "bots:delete");
}

export function canManageWorkspace(role: WorkspaceRole | null | undefined): boolean {
  return hasPermission(role, "workspace:manage");
}

export function canViewWorkspace(role: WorkspaceRole | null | undefined): boolean {
  return hasPermission(role, "workspace:view");
}

export function assertPermission(
  role: WorkspaceRole | null | undefined,
  permission: WorkspacePermission
): void {
  if (!hasPermission(role, permission)) {
    throw new AuthorizationError(
      `Insufficient permissions: role "${role ?? "none"}" lacks "${permission}".`
    );
  }
}

export class AuthorizationError extends Error {
  public readonly statusCode = 403;

  constructor(message: string) {
    super(message);
    this.name = "AuthorizationError";
  }
}
