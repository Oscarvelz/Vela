/** The first match the person can actually see: views waiting their turn or sliding out (tab-stage.tsx) do not count. */
export function findOnStage<T extends Element = HTMLElement>(selector: string): T | null {
  for (const el of document.querySelectorAll<T>(selector)) {
    if (!el.closest('[data-stage="warm"], [data-stage="leaving"]')) return el;
  }
  return null;
}
