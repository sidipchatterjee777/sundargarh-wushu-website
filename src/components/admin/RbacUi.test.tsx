import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../context/AuthContext";
import { RouterProvider } from "../../router";
import type { OrgUnitRecord, PermissionRegistryPayload } from "../../types/rbac";
import { OrgUnitsPanel } from "./OrgUnitsPanel";
import { RoleEditorPanel } from "./RoleEditorPanel";

const MOCK_REGISTRY: PermissionRegistryPayload = {
  categories: [
    { id: "users", title: "User Accounts", description: "Manage users and fields." },
    { id: "news-notices", title: "News & Announcements", description: "Publish circulars." },
  ],
  actions: [
    { key: "view", label: "View" },
    { key: "create", label: "Create" },
    { key: "edit", label: "Edit" },
    { key: "hide", label: "Hide" },
    { key: "delete", label: "Delete" },
  ],
  permissions: [
    {
      key: "users.view",
      categoryId: "users",
      moduleKey: "users",
      moduleLabel: "User Accounts",
      level: "module",
      action: "view",
      label: "View user accounts",
      description: "View accounts in permitted scope.",
      platformOnly: false,
      sensitive: false,
    },
    {
      key: "users.field.email.edit",
      categoryId: "users",
      moduleKey: "users.field.email",
      moduleLabel: "Field · User Email",
      level: "field",
      action: "edit",
      label: "Edit user email addresses",
      description: "Modify login email field.",
      platformOnly: false,
      sensitive: true,
    },
    {
      key: "news.create",
      categoryId: "news-notices",
      moduleKey: "news",
      moduleLabel: "News & Circulars",
      level: "section",
      action: "create",
      label: "Create News item",
      description: "Publish official news.",
      platformOnly: false,
      sensitive: false,
    },
  ],
  matrixRows: [
    {
      moduleKey: "users",
      moduleLabel: "User Accounts",
      categoryId: "users",
      level: "module",
      actions: { view: "users.view" },
    },
    {
      moduleKey: "users.field.email",
      moduleLabel: "Field · User Email",
      categoryId: "users",
      level: "field",
      actions: { edit: "users.field.email.edit" },
    },
    {
      moduleKey: "news",
      moduleLabel: "News & Circulars",
      categoryId: "news-notices",
      level: "section",
      actions: { create: "news.create" },
    },
  ],
};

const MOCK_UNITS: OrgUnitRecord[] = [
  {
    id: "unit-hq",
    name: "Sundargarh District HQ",
    code: "SDWA-HQ",
    type: "district",
    parentId: null,
    parentName: null,
    description: "District root",
    isActive: true,
    userCount: 1,
    createdAt: "2026-12-14T00:00:00.000Z",
    updatedAt: "2026-12-14T00:00:00.000Z",
  },
];

describe("RBAC UI: RoleEditorPanel and OrgUnitsPanel inline errors & matrices", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("supports category select-all, matrix view switching, and inline validation preserving input on failure", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: "error",
          message: "Role name already exists",
          errors: { name: "Role name or slug is already in use" },
        }),
        { status: 409, headers: { "Content-Type": "application/json" } },
      ),
    );
    const onSaved = vi.fn();

    render(
      <RoleEditorPanel
        mode="create"
        initialRole={null}
        registry={MOCK_REGISTRY}
        orgUnits={MOCK_UNITS}
        callerRank={100}
        callerOrgScope="all"
        callerPermissions={["users.view", "users.field.email.edit", "news.create"]}
        isCallerPlatformAdmin={true}
        onCancel={vi.fn()}
        onSaved={onSaved}
      />,
    );

    // Inline client validation when submitting empty Role Name
    await user.click(screen.getByRole("button", { name: /^Create Role$/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Please enter a role name/i);
    expect(screen.getByLabelText(/Role Name/i)).toHaveAttribute("aria-invalid", "true");
    expect(fetchSpy).not.toHaveBeenCalled();

    // Select category permissions & toggle Matrix View
    await user.click(
      screen.getByRole("button", { name: /Select all permissions in User Accounts/i }),
    );
    expect(screen.getByText(/Permissions \(2 selected\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Matrix View/i }));
    expect(screen.getByText(/Field · User Email/i)).toBeInTheDocument();

    // Submit with valid name and verify server error stays inline and preserves typed name
    const nameInput = screen.getByLabelText(/Role Name/i);
    await user.type(nameInput, "Block Coordinator");
    await user.click(screen.getByRole("button", { name: /^Create Role$/i }));

    expect(await screen.findByText("Role name or slug is already in use")).toBeInTheDocument();
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveValue("Block Coordinator");
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("renders OrgUnitsPanel and validates Create Unit inline without crashing", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url =
        typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/api/auth/me")) {
        return new Response(
          JSON.stringify({
            status: "ok",
            user: {
              id: "u1",
              fullName: "Platform Admin",
              email: "admin@sdwa.org",
              authorityRank: 100,
              role: {
                id: "r1",
                name: "Platform Admin",
                slug: "platform-admin",
                isSystemRole: true,
              },
              permissions: ["orgunits.view", "orgunits.create"],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ status: "ok", orgUnits: MOCK_UNITS }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    render(
      <RouterProvider>
        <AuthProvider>
          <OrgUnitsPanel />
        </AuthProvider>
      </RouterProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("Sundargarh District HQ")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /Add Unit/i }));
    await user.click(screen.getByRole("button", { name: /Create Organisation Unit/i }));

    expect(await screen.findByText(/Organisation unit name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Code must be 2–32 characters/i)).toBeInTheDocument();
  });

  it("highlights inactive units with assigned users in OrgUnitsPanel and disables new inactive selections in RoleMetaFields", async () => {
    const { RoleMetaFields } = await import("./RoleMetaFields");
    const unitsWithInactiveUsers: OrgUnitRecord[] = [
      ...MOCK_UNITS,
      {
        id: "unit-inactive-busy",
        name: "Retired Bonai Club",
        code: "SDWA-BON-RET",
        type: "club",
        parentId: "unit-hq",
        parentName: "Sundargarh District HQ",
        description: "Deactivated club with remaining users",
        isActive: false,
        userCount: 2,
        createdAt: "2026-12-14T00:00:00.000Z",
        updatedAt: "2026-12-14T00:00:00.000Z",
      },
      {
        id: "unit-inactive-empty",
        name: "Retired Unchecked Club",
        code: "SDWA-RET-EMPTY",
        type: "club",
        parentId: "unit-hq",
        parentName: "Sundargarh District HQ",
        description: "Unused inactive unit",
        isActive: false,
        userCount: 0,
        createdAt: "2026-12-14T00:00:00.000Z",
        updatedAt: "2026-12-14T00:00:00.000Z",
      },
    ];

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url =
        typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/api/auth/me")) {
        return new Response(
          JSON.stringify({
            status: "ok",
            user: {
              id: "u1",
              fullName: "Platform Admin",
              email: "admin@sdwa.org",
              authorityRank: 100,
              role: {
                id: "r1",
                name: "Platform Admin",
                slug: "platform-admin",
                isSystemRole: true,
              },
              permissions: ["orgunits.view"],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ status: "ok", orgUnits: unitsWithInactiveUsers }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    render(
      <RouterProvider>
        <AuthProvider>
          <OrgUnitsPanel />
          <RoleMetaFields
            mode="edit"
            initialRole={null}
            name="Scoped Editor"
            description="Role with preserved inactive unit"
            authorityRank={40}
            maxAllowedRank={99}
            orgScope="specific"
            callerOrgScope="all"
            isCallerPlatformAdmin={true}
            isSystemEdit={false}
            isReadOnly={false}
            isSaving={false}
            orgUnits={unitsWithInactiveUsers}
            allowedOrgUnits={["unit-inactive-busy"]}
            fieldErrors={{}}
            onNameChange={vi.fn()}
            onDescriptionChange={vi.fn()}
            onRankChange={vi.fn()}
            onOrgScopeChange={vi.fn()}
            onToggleOrgUnit={vi.fn()}
          />
        </AuthProvider>
      </RouterProvider>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Review required: 1 inactive organisation unit/i),
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/Reassign 2 Users/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Retired Bonai Club \(SDWA-BON-RET\) \(Inactive\)/i),
    ).toBeEnabled();
    expect(
      screen.getByLabelText(/Retired Unchecked Club \(SDWA-RET-EMPTY\) \(Inactive\)/i),
    ).toBeDisabled();
  });
});
