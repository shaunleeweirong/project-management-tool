'use client';

import { useEffect, useRef } from 'react';
import { useDebounce } from './use-debounce';

export function useAutoSave<T>(value: T, onSave: (value: T) => void, delay = 500) {
  const debouncedValue = useDebounce(value, delay);
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    onSave(debouncedValue);
  }, [debouncedValue, onSave]);
}
