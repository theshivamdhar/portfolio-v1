export const DOT_NAV_EVENT = 'dot-nav';

export interface DotNavDetail { id: string; x: number; y: number; }

/** Jump to a section through the dot transition. `from` is the click, so the dots burst from it. */
export function goToSection(id: string, from?: { clientX: number; clientY: number }) {
  // keyboard "clicks" report 0,0: burst from the middle instead
  const clicked = from && (from.clientX || from.clientY);
  window.dispatchEvent(new CustomEvent<DotNavDetail>(DOT_NAV_EVENT, {
    detail: {
      id,
      x: clicked ? from.clientX : window.innerWidth / 2,
      y: clicked ? from.clientY : window.innerHeight / 2,
    },
  }));
}

export function scrollNow(id: string, behavior: ScrollBehavior = 'instant') {
  const el = document.querySelector(`[data-section="${id}"]`);
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 8, behavior });
}
