import type Lenis from 'lenis';

/** The one smooth-scroll instance, so other code can scroll or pause it. */
let instance: Lenis | null = null;
export const setLenis = (lenis: Lenis | null) => { instance = lenis; };
export const getLenis = () => instance;
