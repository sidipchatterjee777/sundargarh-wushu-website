import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../context/AuthContext";
import { RouterProvider } from "../../router";
import type { AdminRoleRecord, AdminUserRecord } from "../../services/adminService";
import type { OrgUnitRecord } from "../../types/rbac";
import { CreateUserForm } from "./CreateUserForm";
import { EditUserForm } from "./EditUserForm";

const MOCK_ROLES: AdminRoleRecord[] = [
  {
    id: "role-coord",
    name: "Technical & Trials Coordinator",
    slug: "technical-trials-coordinator",
    description: "Coordinator role",
    authorityRank: 40,
    orgScope: "subtree",
    allowedOrgUnits: [],
    permissions: ["events.view"],
    isSystemRole: true,
    isActive: true,
    userCount: 1,
    createdAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
  },
];

const MOCK_UNITS: OrgUnitRecord[] = [
  {
    id: "unit-rkl",
    name: "Rourkela Zone Unit",
    code: "SDWA-RKL",
    type: "block",
    parentId: "unit-hq",
    parentName: "SDWA HQ",
    description: "Rourkela zone",
    isActive: true,
    userCount: 1,
    createdAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
  },
];

const TARGET_USER: AdminUserRecord = {
  id: "u-target",
  fullName: "Subordinate Coach",
  email: "coach@sundargarhwushu.org",
  isActive: true,
  orgUnit: {
    id: "unit-rkl",
    name: "Rourkela Zone Unit",
    code: "SDWA-RKL",
    type: "block",
  },
  role: {
    id: "role-coord",
    name: "Technical & Trials Coordinator",
    slug: "technical-trials-coordinator",
    isSystemRole: true,
    authorityRank: 40,
  },
  createdAt: "2026-12-15T00:00:00.000Z",
  updatedAt: "2026-12-15T00:00:00.000Z",
};

function mockSessionFetch(permissions: string[], isPlatformAdmin = false) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url =
      typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    if (url.includes("/api/auth/me")) {
      return new Response(
        JSON.stringify({
          status: "ok",
          user: {
            id: "u-caller",
            fullName: "Caller User",
            email: "caller@sundargarhwushu.org",
            authorityRank: isPlatformAdmin ? 100 : 80,
            role: {
              id: "role-caller",
              name: isPlatformAdmin ? "Platform Admin" : "Association Admin",
              slug: isPlatformAdmin ? "platform-admin" : "association-admin",
              isSystemRole: true,
            },
            permissions,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    return new Response(JSON.stringify({ status: "ok", user: TARGET_USER }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
}

describe("User forms enforce field-level permissions in UI", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("disables restricted CreateUserForm role & org fields cleanly when permissions are absent", async () => {
    mockSessionFetch(["users.view", "users.create"]);

    render(
      <RouterProvider>
        <AuthProvider>
          <CreateUserForm
            minPasswordLength={12}
            isPlatformAdmin={false}
            callerRank={80}
            roles={MOCK_ROLES}
            orgUnits={MOCK_UNITS}
            onCreated={vi.fn()}
            onError={vi.fn()}
          />
        </AuthProvider>
      </RouterProvider>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Assigned Role/i)).toBeDisabled();
    });
    expect(screen.getByLabelText(/Organisation Unit/i)).toBeDisabled();
    expect(screen.getByRole("button", { name: /Create User Account/i })).toBeDisabled();
    expect(screen.getByText(/users\.field\.role\.assign/i)).toBeInTheDocument();
    expect(screen.getByText(/users\.field\.org\.assign/i)).toBeInTheDocument();
  });

  it("masks and disables restricted EditUserForm fields and only submits allowed updates", async () => {
    const user = userEvent.setup();
    const fetchSpy = mockSessionFetch(["users.view", "users.edit"]);
    const onSaved = vi.fn();

    render(
      <RouterProvider>
        <AuthProvider>
          <EditUserForm
            editingUser={TARGET_USER}
            currentUserId="u-caller"
            minPasswordLength={12}
            isPlatformAdmin={false}
            callerRank={80}
            roles={MOCK_ROLES}
            orgUnits={MOCK_UNITS}
            onCancel={vi.fn()}
            onSaved={onSaved}
            onError={vi.fn()}
          />
        </AuthProvider>
      </RouterProvider>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Email Address/i)).toBeDisabled();
    });

    expect(screen.getByLabelText(/Email Address/i)).toHaveValue("[Restricted]");
    expect(screen.getByLabelText(/Assigned Role/i)).toBeDisabled();
    expect(screen.getByLabelText(/Organisation Unit/i)).toBeDisabled();
    expect(screen.getByLabelText(/Reset Password/i)).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: /Account active/i })).toBeDisabled();

    const nameInput = screen.getByLabelText(/Full Name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Updated Coach Name");
    await user.click(screen.getByRole("button", { name: /Save User Changes/i }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    const patchCall = fetchSpy.mock.calls.find(
      ([url]) => typeof url === "string" && url.includes("/api/admin/users/u-target"),
    );
    expect(patchCall).toBeDefined();
    const sentBody = JSON.parse(String(patchCall?.[1]?.body ?? "{}")) as Record<string, unknown>;
    expect(sentBody).toEqual({ fullName: "Updated Coach Name" });
  });

  it("enables all EditUserForm fields for Platform Admin", async () => {
    mockSessionFetch(["users.view", "users.edit"], true);

    render(
      <RouterProvider>
        <AuthProvider>
          <EditUserForm
            editingUser={TARGET_USER}
            currentUserId="u-caller"
            minPasswordLength={12}
            isPlatformAdmin={true}
            callerRank={100}
            roles={MOCK_ROLES}
            orgUnits={MOCK_UNITS}
            onCancel={vi.fn()}
            onSaved={vi.fn()}
            onError={vi.fn()}
          />
        </AuthProvider>
      </RouterProvider>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Email Address/i)).toBeEnabled();
    });
    expect(screen.getByLabelText(/Email Address/i)).toHaveValue("coach@sundargarhwushu.org");
    expect(screen.getByLabelText(/Assigned Role/i)).toBeEnabled();
    expect(screen.getByLabelText(/Organisation Unit/i)).toBeEnabled();
    expect(screen.getByLabelText(/Reset Password/i)).toBeEnabled();
  });

  it("excludes inactive units in CreateUserForm, labels & locks other inactive units in EditUserForm, and shows warning badge on AdminUserRowCard", async () => {
    mockSessionFetch(["users.view", "users.create", "users.edit"], true);
    const inactiveCurrentUnit: OrgUnitRecord = {
      id: "unit-inactive-cur",
      name: "Closed Bonai Club",
      code: "SDWA-BON-OLD",
      type: "club",
      parentId: "unit-hq",
      parentName: "SDWA HQ",
      description: "Deactivated club",
      isActive: false,
      userCount: 1,
      createdAt: "2026-12-15T00:00:00.000Z",
      updatedAt: "2026-12-15T00:00:00.000Z",
    };
    const otherInactiveUnit: OrgUnitRecord = {
      id: "unit-inactive-other",
      name: "Archived Zone Unit",
      code: "SDWA-OLD",
      type: "block",
      parentId: "unit-hq",
      parentName: "SDWA HQ",
      description: "Other inactive unit",
      isActive: false,
      userCount: 0,
      createdAt: "2026-12-15T00:00:00.000Z",
      updatedAt: "2026-12-15T00:00:00.000Z",
    };
    const unitsWithInactive = [...MOCK_UNITS, inactiveCurrentUnit, otherInactiveUnit];
    const userOnInactiveUnit: AdminUserRecord = {
      ...TARGET_USER,
      orgUnit: {
        id: inactiveCurrentUnit.id,
        name: inactiveCurrentUnit.name,
        code: inactiveCurrentUnit.code,
        type: inactiveCurrentUnit.type,
        isActive: false,
      },
    };

    const { AdminUserRowCard } = await import("./AdminUserRowCard");

    render(
      <RouterProvider>
        <AuthProvider>
          <CreateUserForm
            minPasswordLength={12}
            isPlatformAdmin={true}
            callerRank={100}
            roles={MOCK_ROLES}
            orgUnits={unitsWithInactive}
            onCreated={vi.fn()}
            onError={vi.fn()}
          />
          <EditUserForm
            editingUser={userOnInactiveUnit}
            currentUserId="u-caller"
            minPasswordLength={12}
            isPlatformAdmin={true}
            callerRank={100}
            roles={MOCK_ROLES}
            orgUnits={unitsWithInactive}
            onCancel={vi.fn()}
            onSaved={vi.fn()}
            onError={vi.fn()}
          />
          <AdminUserRowCard
            user={userOnInactiveUnit}
            isSelf={false}
            isBusy={false}
            confirmingToggle={false}
            confirmingDelete={false}
            protectedFromCaller={false}
            canEdit={true}
            canHide={true}
            canDelete={true}
            onEdit={vi.fn()}
            onRequestToggle={vi.fn()}
            onConfirmToggle={vi.fn()}
            onCancelToggle={vi.fn()}
            onRequestDelete={vi.fn()}
            onConfirmDelete={vi.fn()}
            onCancelDelete={vi.fn()}
          />
        </AuthProvider>
      </RouterProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Inactive organisation units are excluded/i)).toBeInTheDocument();
    });

    const createSelect = screen.getByLabelText(/Organisation Unit/i, {
      selector: "#new-user-org",
    }) as HTMLSelectElement;
    const createOptionValues = Array.from(createSelect.options).map((o) => o.value);
    expect(createOptionValues).toContain("unit-rkl");
    expect(createOptionValues).not.toContain("unit-inactive-cur");
    expect(createOptionValues).not.toContain("unit-inactive-other");

    const editSelect = screen.getByLabelText(/Organisation Unit/i, {
      selector: "#edit-user-org",
    }) as HTMLSelectElement;
    const currentOpt = Array.from(editSelect.options).find((o) => o.value === "unit-inactive-cur");
    const otherInactiveOpt = Array.from(editSelect.options).find(
      (o) => o.value === "unit-inactive-other",
    );
    expect(currentOpt?.textContent).toContain("(Inactive)");
    expect(currentOpt?.disabled).toBe(false);
    expect(otherInactiveOpt?.textContent).toContain("(Inactive)");
    expect(otherInactiveOpt?.disabled).toBe(true);
    expect(screen.getByText(/Current unit is inactive/i)).toBeInTheDocument();
    expect(screen.getByText(/SDWA-BON-OLD.*Inactive Unit/i)).toBeInTheDocument();
  });
});
