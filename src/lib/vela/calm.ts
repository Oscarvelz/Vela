/*
  Calm while scrolling (Dec 22 2026): a finger moving the page gets every frame. While the page scrolls, and for a
  breath after, <html data-scrolling> rests the decorations (styles.css) and the drawn skies skip their turn.
  They take up again exactly where they were. Same idea as paging.ts, for the vertical drag.
*/
const REST = 160;
let until = 0;
let timer = 0;

export function isScrolling() {
  return timer !== 0;
}

function check() {
  const left = until - performance.now();
  if (left > 1) {
    timer = window.setTimeout(check, left);
    return;
  }
  timer = 0;
  delete document.documentElement.dataset.scrolling;
}

export function watchScroll() {
  const onScroll = () => {
    until = performance.now() + REST;
    if (timer) return;
    timer = window.setTimeout(check, REST);
    document.documentElement.dataset.scrolling = "";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.clearTimeout(timer);
    timer = 0;
    delete document.documentElement.dataset.scrolling;
  };
}
