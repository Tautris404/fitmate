export type Gym = { id: number; name: string; address: string; city: string };
export type GymInput = Omit<Gym, 'id'>;
