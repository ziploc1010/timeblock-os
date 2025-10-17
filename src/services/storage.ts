import { UserData } from '../types';

/**
 * In-memory storage for MVP
 * TODO: Replace with PostgreSQL/Redis for production
 */
class InMemoryStorage {
  private users: Map<string, UserData> = new Map();

  saveUser(workspaceId: string, data: UserData): void {
    this.users.set(workspaceId, data);
  }

  getUser(workspaceId: string): UserData | undefined {
    return this.users.get(workspaceId);
  }

  updateDatabases(
    workspaceId: string,
    databases: UserData['databases']
  ): boolean {
    const user = this.users.get(workspaceId);
    if (!user) return false;

    user.databases = { ...user.databases, ...databases };
    this.users.set(workspaceId, user);
    return true;
  }

  deleteUser(workspaceId: string): boolean {
    return this.users.delete(workspaceId);
  }

  getAllUsers(): UserData[] {
    return Array.from(this.users.values());
  }
}

export const storage = new InMemoryStorage();
