import { useState, useCallback } from 'react';

export function useLocalStorage(key, initialValue) {
  const [initialState] = useState(() => {
    const fallback = typeof initialValue === 'function' ? initialValue() : initialValue;
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        return { value: JSON.parse(item), error: null };
      }
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return { value: fallback, error: null };
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return {
        value: fallback,
        error: 'Saved data could not be read and was reset to defaults.',
      };
    }
  });

  const [storedValue, setStoredValue] = useState(initialState.value);
  const [storageError, setStorageError] = useState(initialState.error);

  const setValue = useCallback(
    (valueOrUpdater) => {
      setStoredValue((prev) => {
        const nextValue =
          typeof valueOrUpdater === 'function' ? valueOrUpdater(prev) : valueOrUpdater;
        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
        } catch (error) {
          console.error(`Error writing localStorage key "${key}":`, error);
          setStorageError('Changes could not be saved to browser storage.');
        }
        return nextValue;
      });
    },
    [key]
  );

  return [storedValue, setValue, storageError, setStorageError];
}