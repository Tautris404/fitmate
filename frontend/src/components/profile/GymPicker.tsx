import { useEffect, useState } from 'react';
import { getGyms } from '../../services/gymsApi';
import type { Gym } from '../../types/gym';
import styles from '../ui/Form.module.css';

type Props = {
  selectedGymIds: number[];
  onChange: (gymIds: number[]) => void;
  onError: (message: string) => void;
  title?: string;
};

export function GymPicker(props: Props) {
  const { selectedGymIds, onChange, onError, title = 'Your gyms (optional)' } = props;
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [gymSearch, setGymSearch] = useState('');

  useEffect(() => {
    async function loadGyms() {
      try {
        const availableGyms = await getGyms();
        setGyms(availableGyms);
      } catch {
        onError('Gyms could not be loaded. You can still create an account without selecting one.');
      }
    }

    void loadGyms();
  }, [onError]);

  const searchText = gymSearch.trim().toLowerCase();
  const filteredGyms = gyms.filter((gym) => {
    const gymDetails = `${gym.name} ${gym.city} ${gym.address}`.toLowerCase();
    return gymDetails.includes(searchText);
  });

  function handleGymSelection(gymId: number, isChecked: boolean) {
    if (isChecked) {
      onChange([...selectedGymIds, gymId]);
    } else {
      const remainingGymIds = selectedGymIds.filter((id) => id !== gymId);
      onChange(remainingGymIds);
    }
  }

  return (
    <section className={styles.section}>
      <h2>{title}</h2>

      <label className={styles.field}>
        <input
          type="search"
          aria-label="Search gyms"
          value={gymSearch}
          onChange={(event) => setGymSearch(event.target.value)}
          placeholder="Search by gym, city or address"
        />
      </label>

      <div className={styles.gyms}>
        {filteredGyms.map((gym) => {
          const isSelected = selectedGymIds.includes(gym.id);
          const selectedClass = isSelected ? styles.selected : '';

          return (
            <label key={gym.id} className={`${styles.gymOption} ${selectedClass}`}>
              <input
                type="checkbox"
                checked={isSelected}
                onChange={(event) => handleGymSelection(gym.id, event.target.checked)}
              />
              <span className={styles.gymName}>{gym.name}</span>
              <span className={styles.gymLocation}>
                {gym.city} · {gym.address}
              </span>
            </label>
          );
        })}

        {gymSearch !== '' && filteredGyms.length === 0 && (
          <p className={styles.help}>No gyms found.</p>
        )}
      </div>
    </section>
  );
}
