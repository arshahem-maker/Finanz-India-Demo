// Scroll positions of the tab roots, recorded when the learner leaves a tab. In memory only: a reload starts each
// tab at the top. The app scrolls in two places: the window (desktop) and a phone-frame wrapper (mobile). Both are
// handled here, so the position is read from and written to whichever one actually scrolls.
const positions = new Map<string, number>();

function scrollingElement(): Element | Window {
  if (document.documentElement.scrollHeight > window.innerHeight + 4) return window;
  for (const element of Array.from(document.querySelectorAll("*"))) {
    const style = getComputedStyle(element);
    if (
      (style.overflowY === "auto" || style.overflowY === "scroll") &&
      element.scrollHeight > element.clientHeight + 4
    ) {
      return element;
    }
  }
  return window;
}

export function readScroll(): number {
  const target = scrollingElement();
  return target === window ? window.scrollY : (target as Element).scrollTop;
}

export function writeScroll(y: number): void {
  const target = scrollingElement();
  if (target === window) window.scrollTo(0, y);
  else (target as Element).scrollTop = y;
}

/** How far the scrolling area can go. A restore waits until this is at least the remembered position. */
export function scrollRange(): number {
  const target = scrollingElement();
  return target === window
    ? document.documentElement.scrollHeight - window.innerHeight
    : (target as Element).scrollHeight - (target as Element).clientHeight;
}

export function rememberTabScroll(pathname: string, y: number): void {
  positions.set(pathname, y);
}

export function recallTabScroll(pathname: string): number | undefined {
  return positions.get(pathname);
}
