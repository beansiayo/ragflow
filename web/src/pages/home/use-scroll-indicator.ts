import { useDebounceFn } from 'ahooks';
import { useCallback, useState } from 'react';

export function useScrollIndicator() {
  const [scrolling, setScrolling] = useState(false);
  const { run: hide } = useDebounceFn(() => setScrolling(false), { wait: 700 });
  const onScroll = useCallback(() => {
    setScrolling(true);
    hide();
  }, [hide]);

  return {
    onScroll,
    style: {
      scrollbarColor: scrolling
        ? 'var(--border-default) transparent'
        : 'transparent transparent',
    },
  };
}
