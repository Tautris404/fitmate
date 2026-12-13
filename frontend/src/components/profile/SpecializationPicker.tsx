import { useEffect, useState } from 'react';
import { getSpecializations } from '../../services/specializationsApi';
import type { Specialization } from '../../types/specialization';
import styles from '../ui/Form.module.css';

type Props = {
  defaultSelectedIds?: number[];
  onError: (message: string) => void;
};

export function SpecializationPicker({ defaultSelectedIds = [], onError }: Props) {
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [selectedIds, setSelectedIds] = useState(defaultSelectedIds);
  const [search, setSearch] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadSpecializations() {
      try {
        const items = await getSpecializations();
        if (active) {
          setSpecializations(items);
          setIsLoaded(true);
        }
      } catch {
        if (active) {
          setLoadFailed(true);
          onError('Specializations could not be loaded. Please try again later.');
        }
      }
    }
    void loadSpecializations();
    return () => { active = false; };
  }, [onError]);

  function toggleSelection(id: number, checked: boolean) {
    setSelectedIds((ids) => checked ? [...ids, id] : ids.filter((selectedId) => selectedId !== id));
  }

  const filteredItems = specializations.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <section className={styles.section}>
      <h2>Your specializations (optional)</h2>
      {isLoaded && <input type="hidden" name="specializations_present" value="1" />}
      {selectedIds.map((id) => (
        <input key={id} type="hidden" name="specialization_ids" value={id} />
      ))}
      <label className={styles.field}>
        <input
          type="search"
          aria-label="Search specializations"
          placeholder="Search specializations"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <div className={styles.gyms}>
        {filteredItems.map((item) => (
          <label
            key={item.id}
            className={`${styles.gymOption} ${selectedIds.includes(item.id) ? styles.selected : ''}`}
          >
            <input
              type="checkbox"
              checked={selectedIds.includes(item.id)}
              onChange={(event) => toggleSelection(item.id, event.target.checked)}
            />
            <span className={styles.gymName}>{item.name}</span>
          </label>
        ))}
        {isLoaded && filteredItems.length === 0 && (
          <p className={styles.help}>No specializations found.</p>
        )}
        {!isLoaded && (
          <p className={styles.help}>
            {loadFailed ? 'Specializations are unavailable.' : 'Loading specializations…'}
          </p>
        )}
      </div>
    </section>
  );
}
