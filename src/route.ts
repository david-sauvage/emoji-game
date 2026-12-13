import { useEffect, useState } from 'react';

/** Hash routes: "#/" is the grid, "#/r/<id>" is a riddle. Hash routing works on GitHub Pages without server rules. */
export type Route = { name: 'grid' } | { name: 'riddle'; id: number };

function parse(hash: string): Route {
  const match = hash.match(/^#\/r\/(\d+)$/);
  return match ? { name: 'riddle', id: Number(match[1]) } : { name: 'grid' };
}

export const riddleHref = (id: number) => `#/r/${id}`;
export const gridHref = '#/';

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parse(location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
