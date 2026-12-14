import type { UserImage } from './profile';

export type Match = {
  id: number;
  type: 'match' | 'trainer';
  created_at: string;
  partner: {
    id: number;
    first_name: string;
    bio: string;
    role: 'athlete' | 'trainer';
    age: number | null;
    images: UserImage[];
  };
};
