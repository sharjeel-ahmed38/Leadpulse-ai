import { describe, expect, it } from "vitest";
import {
  AuthorizationError,
  assertPermission,
  canDeleteBot,
  canManageBots,
  canManageWorkspace,
  canViewWorkspace,
  hasPermission,
  isValidWorkspaceRole,
} from "@/lib/auth/rbac";

describe("RBAC role & permission checks", () => {
  it("validates supported workspace roles", () => {
    expect(isValidWorkspaceRole("owner")).toBe(true);
    expect(isValidWorkspaceRole("agent")).toBe(true);
    expect(isValidWorkspaceRole("viewer")).toBe(true);
    expect(isValidWorkspaceRole("admin")).toBe(false);
    expect(isValidWorkspaceRole("")).toBe(false);
  });

  it("grants full permissions to owner", () => {
    expect(canViewWorkspace("owner")).toBe(true);
    expect(canManageWorkspace("owner")).toBe(true);
    expect(canManageBots("owner")).toBe(true);
    expect(canDeleteBot("owner")).toBe(true);
    expect(hasPermission("owner", "webhooks:manage")).toBe(true);
    expect(hasPermission("owner", "members:manage")).toBe(true);
  });

  it("allows agent to manage bots and inbox but restricts owner-only actions", () => {
    expect(canViewWorkspace("agent")).toBe(true);
    expect(canManageBots("agent")).toBe(true);
    expect(hasPermission("agent", "inbox:respond")).toBe(true);
    expect(hasPermission("agent", "leads:manage")).toBe(true);
    expect(hasPermission("agent", "bookings:manage")).toBe(true);

    expect(canDeleteBot("agent")).toBe(false);
    expect(canManageWorkspace("agent")).toBe(false);
    expect(hasPermission("agent", "webhooks:manage")).toBe(false);
    expect(hasPermission("agent", "members:manage")).toBe(false);
  });

  it("restricts viewer to read-only access", () => {
    expect(canViewWorkspace("viewer")).toBe(true);
    expect(hasPermission("viewer", "bots:read")).toBe(true);

    expect(canManageBots("viewer")).toBe(false);
    expect(canDeleteBot("viewer")).toBe(false);
    expect(canManageWorkspace("viewer")).toBe(false);
    expect(hasPermission("viewer", "bots:create")).toBe(false);
    expect(hasPermission("viewer", "bots:update")).toBe(false);
    expect(hasPermission("viewer", "inbox:respond")).toBe(false);
  });

  it("denies all permissions for null or undefined roles", () => {
    expect(canViewWorkspace(null)).toBe(false);
    expect(canManageBots(undefined)).toBe(false);
    expect(hasPermission(null, "bots:read")).toBe(false);
  });

  it("assertPermission throws AuthorizationError with 403 when denied", () => {
    expect(() => assertPermission("owner", "bots:delete")).not.toThrow();
    expect(() => assertPermission("agent", "bots:update")).not.toThrow();

    expect(() => assertPermission("viewer", "bots:create")).toThrow(
      AuthorizationError
    );

    try {
      assertPermission("agent", "webhooks:manage");
      expect.unreachable("Expected AuthorizationError to be thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(AuthorizationError);
      expect((err as AuthorizationError).statusCode).toBe(403);
    }
  });
});
