import type { Card, Project, Score, Stack, StackAssignment, UserScoreLink } from "../types";

export interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  name?: string;
  userType?: "human" | "agent";
  /** The operator sees and can take over projects that have no owner. */
  role?: "operator";
  createdAt: string;
}

export interface CreatorSettings {
  creatorId: string;
  callbackUrl?: string | null;
  notificationEmail?: string | null;
  /** Base URL for share links (review, scores). Override when localhost isn't reachable from other devices. */
  shareBaseUrl?: string | null;
}

/** Optional password that must be entered before swiping a stack. */
export interface StackAccess {
  stackId: string;
  passwordHash: string;
  passwordSalt: string;
}

export interface DbState {
  projects: Project[];
  stacks: Stack[];
  cards: Card[];
  scores: Score[];
  users: StoredUser[];
  userScoreLinks: UserScoreLink[];
  stackAssignments: StackAssignment[];
  creatorSettings: CreatorSettings[];
  stackAccess: StackAccess[];
}

export interface StorageBackend {
  load(): Promise<DbState>;
  save(state: DbState): Promise<void>;
}
