'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

/** Indique quand le préchargement est terminé, pour lancer l'entrée du hero au bon moment. */
const IntroContext = createContext<{ ready: boolean; setReady: (v: boolean) => void }>({
  ready: true,
  setReady: () => {},
});

export function IntroProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  return <IntroContext.Provider value={{ ready, setReady }}>{children}</IntroContext.Provider>;
}

export const useIntro = () => useContext(IntroContext);

/** Pour les pages sans préchargement : signale « prêt » immédiatement. */
export function IntroReady() {
  const { setReady } = useIntro();
  useEffect(() => setReady(true), [setReady]);
  return null;
}
