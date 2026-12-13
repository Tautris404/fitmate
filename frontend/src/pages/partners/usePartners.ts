import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../services/apiClient';
import { getPartners, swipePartner } from '../../services/partnersApi';
import type { PartnerProfile, SwipeAction } from '../../types/partners';

/** Load the next page while this many unswiped profiles are still left. */
const PREFETCH_AT = 5;
/** Matches the card's slide-out transition in PartnersPage.module.css. */
const SLIDE_MS = 350;

type Cursor = { seed: string; afterId: number; hasMore: boolean };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function usePartners() {
  const [queue, setQueue] = useState<PartnerProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [leaving, setLeaving] = useState<'left' | 'right' | null>(null);
  const [swipeError, setSwipeError] = useState('');
  const [match, setMatch] = useState<PartnerProfile | null>(null);
  const cursor = useRef<Cursor | null>(null);
  // Only one page request at a time, so a fast swiper never loads the same page twice.
  const loadingPage = useRef(false);
  // Set synchronously: a double click or a held arrow key must not swipe the same profile twice.
  const swiping = useRef(false);

  const loadPage = useCallback(async () => {
    const current = cursor.current;
    if (loadingPage.current || (current && !current.hasMore)) return;
    loadingPage.current = true;
    setIsFetching(true);
    setLoadError('');
    try {
      const page = await getPartners(
        current ? { seed: current.seed, afterId: current.afterId } : undefined,
      );
      cursor.current = {
        seed: page.seed,
        afterId: page.next_after_id ?? 0,
        hasMore: page.has_more,
      };
      setQueue((items) => {
        const known = new Set(items.map((item) => item.id));
        return [...items, ...page.athletes.filter((athlete) => !known.has(athlete.id))];
      });
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load profiles. Please try again.');
    } finally {
      loadingPage.current = false;
      setIsFetching(false);
      setIsLoading(false);
    }
  }, []);

  // First page only; later pages come from the prefetch below.
  useEffect(() => {
    if (!cursor.current) void loadPage();
  }, [loadPage]);

  // Prefetch the next page while a few unswiped profiles are left.
  useEffect(() => {
    if (!isLoading && queue.length <= PREFETCH_AT && cursor.current?.hasMore) void loadPage();
  }, [queue.length, isLoading, loadPage]);

  async function swipe(action: SwipeAction) {
    const profile = queue[0];
    if (!profile || swiping.current) return;
    swiping.current = true;

    setSwipeError('');
    setLeaving(action === 'like' ? 'right' : 'left');
    try {
      const [isMatch] = await Promise.all([
        swipePartner(profile.id, action).catch((error) => {
          // Already swiped (e.g. in another tab): the profile is done either way.
          if (error instanceof ApiError && error.status === 409) return false;
          throw error;
        }),
        wait(SLIDE_MS),
      ]);
      setQueue((items) => items.filter((item) => item.id !== profile.id));
      if (isMatch) setMatch(profile);
    } catch (error) {
      setSwipeError(error instanceof Error ? error.message : 'Could not save your choice. Please try again.');
    } finally {
      swiping.current = false;
      setLeaving(null);
    }
  }

  return {
    current: queue[0] ?? null,
    remaining: queue.length,
    hasMore: cursor.current?.hasMore ?? true,
    isLoading,
    isFetching,
    loadError,
    retry: () => void loadPage(),
    leaving,
    swipeError,
    swipe,
    match,
    closeMatch: () => setMatch(null),
  };
}
