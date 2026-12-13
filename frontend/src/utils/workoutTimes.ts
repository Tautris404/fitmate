import type { WorkoutTime } from '../types/profile';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** "Mon 18:00–19:30" */
export function formatWorkoutTime(time: WorkoutTime) {
  return `${days[time.day_of_week - 1]} ${time.start_time.slice(0, 5)}–${time.end_time.slice(0, 5)}`;
}
