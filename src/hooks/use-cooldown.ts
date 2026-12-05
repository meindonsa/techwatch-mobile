import { useCallback, useEffect, useState } from 'react';

/**
 * Compte à rebours en secondes (par exemple avant de pouvoir renvoyer un email).
 * Il se base sur l'heure de fin, pas sur le nombre de ticks : il reste juste même si l'app
 * passe en arrière-plan pendant le délai.
 */
export function useCooldown() {
  const [endsAt, setEndsAt] = useState(0);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!endsAt) return;
    const update = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemaining(left);
      return left;
    };
    update();
    const timer = setInterval(() => {
      if (update() === 0) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [endsAt]);

  const start = useCallback((seconds: number) => setEndsAt(Date.now() + seconds * 1000), []);

  return { remaining, start };
}
