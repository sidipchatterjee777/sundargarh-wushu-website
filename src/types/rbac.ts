export type OrgUnitType = "district" | "block" | "club" | "committee";
export type OrgScope = "all" | "subtree" | "own" | "specific";
export type PermissionLevel = "module" | "section" | "field";
export type MatrixActionKey =
  | "view"
  | "create"
  | "edit"
  | "hide"
  | "delete"
  | "export"
  | "approve"
  | "assign";

export interface PermissionCategory {
  id: string;
  title: string;
  description: string;
}

export interface PermissionActionColumn {
  key: MatrixActionKey;
  label: string;
}

export interface PermissionDefinition {
  key: string;
  categoryId: string;
  moduleKey: string;
  moduleLabel: string;
  level: PermissionLevel;
  action: MatrixActionKey;
  label: string;
  description: string;
  platformOnly: boolean;
  sensitive: boolean;
}

export interface PermissionMatrixRow {
  moduleKey: string;
  moduleLabel: string;
  categoryId: string;
  level: PermissionLevel;
  actions: Partial<Record<MatrixActionKey, string>>;
}

export interface PermissionRegistryPayload {
  categories: PermissionCategory[];
  actions: PermissionActionColumn[];
  permissions: PermissionDefinition[];
  matrixRows: PermissionMatrixRow[];
}

export interface OrgUnitSummary {
  id: string;
  name: string;
  code: string;
  type: OrgUnitType;
  parentId?: string | null;
  isActive?: boolean;
}

export interface OrgUnitRecord extends OrgUnitSummary {
  parentId: string | null;
  parentName: string | null;
  description: string;
  isActive: boolean;
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrgUnitInput {
  name: string;
  code: string;
  type: OrgUnitType;
  parentId: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateOrgUnitInput {
  name?: string;
  description?: string;
  type?: OrgUnitType;
  isActive?: boolean;
}

export interface AuditLogRecord {
  id: string;
  actorId: string | null;
  actorName: string;
  actorEmail: string;
  actorRole: string;
  actorRank: number;
  action: string;
  targetType: string;
  targetId: string;
  targetLabel: string;
  orgUnitId: string | null;
  status: "success" | "denied" | "failure";
  details: Record<string, unknown>;
  createdAt: string;
}
