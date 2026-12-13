import type { UserProfile } from './profile';

export type RoleName = 'athlete' | 'trainer' | 'administrator';

export type AdminUserListItem = { id: number; email: string; first_name: string; role_name: RoleName };

export type AdminUserList = {
  users: AdminUserListItem[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type AdminUserDetails = UserProfile & { id: number; role_name: RoleName };

export const roleLabels: Record<RoleName, string> = {
  athlete: 'Athlete',
  trainer: 'Personal trainer',
  administrator: 'Administrator',
};
