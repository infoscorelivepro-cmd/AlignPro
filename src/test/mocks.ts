import { useEffect } from 'react';

/** Esegue l'effetto "al focus" una volta al montaggio, senza NavigationContainer. */
export function useFocusEffectMock(effect: () => void | (() => void)) {
  useEffect(effect, [effect]);
}

export function navigationMock() {
  return { navigate: jest.fn(), replace: jest.fn(), popToTop: jest.fn() } as any;
}
