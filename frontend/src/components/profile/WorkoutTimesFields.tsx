import { useRef, useState } from 'react';
import type { WorkoutTime } from '../../types/profile';
import { Dropdown } from '../ui/Dropdown';
import { Icon } from '../ui/Icon';
import { TimePicker } from '../ui/TimePicker';
import styles from '../ui/Form.module.css';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function WorkoutTimesFields({ times }: { times: WorkoutTime[] }) {
  const [rows, setRows] = useState(times.map((time, index) => ({ ...time, id: index })));
  const nextId = useRef(times.length);

  function addTime() {
    const row = { id: nextId.current++, day_of_week: 1, start_time: '18:00', end_time: '19:00' };
    setRows([...rows, row]);
  }

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2>Preferred workout times (optional)</h2>
        <button
          className={styles.secondaryButton}
          type="button"
          aria-label="Add workout time"
          onClick={addTime}
        >
          Add
        </button>
      </div>
      <input type="hidden" name="workout_times_present" value="1" />
      {rows.map((row) => (
        <div key={row.id} className={styles.scheduleRow}>
          <Dropdown
            id={`workout-day-${row.id}`}
            name="workout_day"
            label="Day"
            defaultValue={String(row.day_of_week)}
            options={days.map((day, index) => ({ value: String(index + 1), label: day }))}
          />
          <TimePicker
            id={`workout-start-${row.id}`}
            name="workout_start"
            label="From"
            defaultValue={row.start_time.slice(0, 5)}
          />
          <TimePicker
            id={`workout-end-${row.id}`}
            name="workout_end"
            label="To"
            defaultValue={row.end_time.slice(0, 5)}
          />
          <button
            type="button"
            className={`${styles.secondaryButton} ${styles.dangerButton} ${styles.iconButton}`}
            aria-label="Remove workout time"
            title="Remove workout time"
            onClick={() => setRows(rows.filter((item) => item.id !== row.id))}
          >
            <Icon name="close" width="18" height="18" />
          </button>
        </div>
      ))}
    </section>
  );
}
