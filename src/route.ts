import { useEffect, useState } from 'react';

/** Hash routes: "#/" is the grid, "#/r/<id>" is a riddle. Hash routing works on GitHub Pages without server rules. */
export type Route = { name: 'grid' } | { name: 'riddle'; id: string };

function parse(hash: string): Route {
  const match = hash.match(/^#\/r\/([^/]+)$/);
  return match ? { name: 'riddle', id: decodeURIComponent(match[1]) } : { name: 'grid' };
}

export const riddleHref = (id: string) => `#/r/${encodeURIComponent(id)}`;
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
