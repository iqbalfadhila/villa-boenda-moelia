import { useEffect, useSyncExternalStore } from 'react';

let openModalCount = 0;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return openModalCount > 0;
}

export function useAnyModalOpen(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function useModalBehavior(
  isOpen: boolean,
  onClose: () => void,
  disabled = false
) {
  useEffect(() => {
    if (!isOpen) return;

    openModalCount += 1;
    document.body.style.overflow = 'hidden';
    notifyListeners();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !disabled) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.body.style.overflow = '';
      }
      notifyListeners();
    };
  }, [isOpen, onClose, disabled]);
}
