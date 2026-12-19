import { useEffect, useState } from 'react';

/** Hash routes: "#/" opens on a riddle picked for the player, "#/r/<id>" on that riddle. Hash routing works on GitHub Pages without server rules. */
export type Route = { name: 'home' } | { name: 'riddle'; id: number };

function parse(hash: string): Route {
  const match = hash.match(/^#\/r\/(\d+)$/);
  return match ? { name: 'riddle', id: Number(match[1]) } : { name: 'home' };
}

export const riddleHref = (id: number) => `#/r/${id}`;
export const homeHref = '#/';

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parse(location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
