import { Activity, startTransition, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useJournal } from "@/lib/vela/store";
import { isPaging } from "@/lib/vela/paging";
import { isScrolling } from "@/lib/vela/calm";
import type { TabId } from "@/lib/vela/types";

/*
  The stage the tabs come out on (Dec 22 2026).

  Changing tab used to build the next view from nothing while the finger was already gone: the old page left, the
  screen stood empty while the new one was being built, and only then it came in. Now the other tabs are built
  ahead, one at a time, while nobody is touching the phone, and wait undrawn. The change only has to show one.

  - A waiting view has run none of its effects (React's Activity): it opens no back layer, marks nothing as seen
    and writes nothing. It is as if it were not there, except that showing it is cheap.
  - Every visit is still a new one, as it always was: a view that leaves is let go, never kept with its filters.
  - A waiting view is only used if it still says what a new one would: same journal and choices, same day, and
    prepared a short while ago. Otherwise the view is built on the spot, as before.
  - Its styles and measures are worked out ahead too (dress), so showing it does not stop the slide to do it.
  - During a swipe the view that leaves stays for the length of the slide, so both pages travel together.
*/

export type ViewKey = TabId | "settings";
type Item = { id: ViewKey; key: string; node: ReactNode; enter: boolean };
type Warm = Item & { seen: Record<string, unknown>; at: number; day: string };
type Stage = { live: Item; leaving: Item | null; warm: Warm[] };

const ORDER: TabId[] = ["home", "calendar", "history", "insights"];
const FRESH_MS = 10 * 60_000;
const QUIET_MS = 900; // nobody has touched or scrolled for this long
/** What a view never reads: a change there does not make a waiting view old. */
const NOT_READ = new Set(["tab", "toast", "toastAction", "lastActivity", "cloudPhase", "manualTopic", "manualFrom", "settingsOpen", "editingId"]);

/** The entrance animations of a dressed view, held at their first frame until it is shown. */
const held = new WeakMap<Element, Animation[]>();
const canDress = typeof CSS !== "undefined" && CSS.supports?.("content-visibility", "hidden");

/** Works out one waiting view's styles and measures while it stays undrawn (content-visibility in styles.css).
 *  Returns whether there may be more to do. */
function dress(): boolean {
  if (!canDress) return false;
  const view = document.querySelector<HTMLElement>('[data-stage="warm"]:not([data-dressed])');
  if (!view) return false;
  const inner = view.firstElementChild as HTMLElement;
  if (!inner.childElementCount) return true; // React is still building it
  // React keeps a waiting view at display: none; here the wrapper already hides it. React clears it itself on showing.
  for (const child of inner.children) (child as HTMLElement).style.removeProperty("display");
  view.dataset.dressed = "";
  inner.getBoundingClientRect();
  const entrances = inner.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().iterations !== Infinity);
  for (const animation of entrances) animation.pause();
  held.set(view, entrances);
  return true;
}

function undress(view: HTMLElement) {
  for (const animation of held.get(view) ?? []) {
    animation.currentTime = 0;
    animation.play();
  }
  held.delete(view);
}

let made = 0;
const today = () => new Date().toDateString();

function stillTrue(warm: Warm) {
  if (warm.day !== today() || Date.now() - warm.at > FRESH_MS) return false;
  const now = useJournal.getState() as unknown as Record<string, unknown>;
  for (const key of Object.keys(now)) if (!NOT_READ.has(key) && now[key] !== warm.seen[key]) return false;
  return true;
}

/** Phones with little memory keep one view at a time, as before. */
const roomy = () => ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) >= 4;

export function useTabStage(view: ViewKey, build: (view: ViewKey) => ReactNode) {
  /** Set by the pager just before it changes the tab: the view on screen stays for the slide. */
  const together = useRef(false);
  const fresh = (id: ViewKey): Item => ({ id, key: `${id}-${(made += 1)}`, node: build(id), enter: true });
  const [stage, setStage] = useState<Stage>(() => ({ live: fresh(view), leaving: null, warm: [] }));
  let shown = stage;
  if (stage.live.id !== view) {
    const ready = stage.warm.find((item) => item.id === view && stillTrue(item));
    const live = ready ? { id: ready.id, key: ready.key, node: ready.node } : fresh(view);
    shown = {
      live: { ...live, enter: !together.current },
      leaving: together.current ? stage.live : null,
      warm: stage.warm.filter((item) => item.id !== view),
    };
    setStage(shown);
  }

  const liveKey = shown.live.key;
  useLayoutEffect(() => {
    const view = document.querySelector<HTMLElement>('[data-stage="live"]');
    if (view) undress(view);
  }, [liveKey]);

  const buildRef = useRef(build);
  buildRef.current = build;
  const liveId = shown.live.id;
  const waiting = useRef<Warm[]>([]);
  waiting.current = shown.warm;
  useEffect(() => {
    if (!roomy()) return;
    let timer = 0;
    let idle = 0;
    let touching = false;
    let calmFrom = performance.now() + QUIET_MS;
    const ask = window.requestIdleCallback;
    const next = () => {
      const at = ORDER.indexOf(liveId as TabId);
      const near = at < 0 ? [] : [1, 3, 2].map((step) => ORDER[(at + step) % ORDER.length]);
      return near.find((id) => !waiting.current.some((item) => item.id === id && stillTrue(item)));
    };
    const busy = () => {
      const s = useJournal.getState();
      const typing = document.activeElement?.matches("input, textarea, [contenteditable=true]");
      return touching || typing || isPaging() || isScrolling() || document.hidden || s.editingId !== null || s.manualTopic !== null;
    };
    const plan = (ms = QUIET_MS) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(tick, ms);
    };
    const undone = () => canDress && document.querySelector('[data-stage="warm"]:not([data-dressed])') !== null;
    const prepare = () => {
      idle = 0;
      if (busy() || performance.now() < calmFrom) return plan();
      if (undone() && dress()) return plan(250);
      const id = next();
      if (!id) return;
      const seen = { ...(useJournal.getState() as unknown as Record<string, unknown>) };
      const item: Warm = { id, key: `${id}-${(made += 1)}`, node: buildRef.current(id), enter: false, seen, at: Date.now(), day: today() };
      startTransition(() => setStage((s) => (s.live.id === id ? s : { ...s, warm: [...s.warm.filter((w) => w.id !== id), item] })));
      plan(250);
    };
    const tick = () => {
      if (!undone() && !next()) return;
      const wait = calmFrom - performance.now();
      if (busy() || wait > 0) return plan(Math.max(wait, 300));
      if (ask) idle = ask(prepare, { timeout: 3000 });
      else prepare();
    };
    const stir = () => {
      calmFrom = performance.now() + QUIET_MS;
      plan();
    };
    const down = () => {
      touching = true;
      stir();
    };
    const up = (event: TouchEvent) => {
      touching = event.touches.length > 0;
      stir();
    };
    const opts = { passive: true, capture: true } as const;
    window.addEventListener("scroll", stir, opts);
    window.addEventListener("touchstart", down, opts);
    window.addEventListener("touchend", up, opts);
    window.addEventListener("touchcancel", up, opts);
    window.addEventListener("keydown", stir, opts);
    document.addEventListener("visibilitychange", stir);
    const forget = useJournal.subscribe(stir);
    plan(1600);
    return () => {
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback?.(idle);
      window.removeEventListener("scroll", stir, opts);
      window.removeEventListener("touchstart", down, opts);
      window.removeEventListener("touchend", up, opts);
      window.removeEventListener("touchcancel", up, opts);
      window.removeEventListener("keydown", stir, opts);
      document.removeEventListener("visibilitychange", stir);
      forget();
    };
  }, [liveId]);

  /** The slide is over: the view that left is let go. */
  const settle = () => startTransition(() => setStage((s) => (s.leaving ? { ...s, leaving: null } : s)));
  return { stage: shown, together, settle };
}

export function TabStage({ stage }: { stage: Stage }) {
  const { live, leaving, warm } = stage;
  const items = [...(leaving ? [leaving] : []), live, ...warm];
  return items.map((item) => {
    const role = item === live ? "live" : item === leaving ? "leaving" : "warm";
    return (
      <div
        key={item.key}
        data-view={item.id}
        data-stage={role}
        className={role === "warm" ? undefined : item.enter ? "ag-enter" : undefined}
        // Not inert, nor without pointer events: both are inherited, and handing them to a whole page made the browser
        // work out every element of it again. A waiting view cannot be reached, and no touch counts during the slide.
        aria-hidden={role !== "live" || undefined}
      >
        <div>
          <Activity mode={role === "warm" ? "hidden" : "visible"}>{item.node}</Activity>
        </div>
      </div>
    );
  });
}
