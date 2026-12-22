/* Executes a manual «Ver en la app» jump: waits patiently for the target
 * control to exist on the new screen, scrolls it into view, and draws the
 * ring over it for ~2.8 s. The ring is an overlay — the element's own
 * styles are never touched — and it dies on the first pointerdown
 * anywhere (a scroll does not dismiss it: the settle snaps re-seat
 * the ring on the living control instead — Round 6, H5-L2: the
 * header once claimed scroll killed it; only the tap does).
 *
 * The ring is drawn only once the target's rect has SETTLED — two
 * consecutive measurements that agree — because a fold glide (460 ms)
 * and the smooth scroll are still moving the control long after it
 * exists; a single measure at a fixed delay drew the ring on empty
 * space, or off-screen entirely (RT-V5 B2). After the draw, the rect
 * is re-measured twice more and the ring snaps to the living control
 * if the glide's tail moved it. */
import { findOnStage } from "@/lib/vela/on-stage";
import { useEffect, useRef, useState } from "react";
import { HINT_ONLY } from "@/lib/vela/manual";
import { onSpotRequest, takeSpotRequest } from "@/lib/vela/manual-nav";

type Ring = { left: number; top: number; width: number; height: number; radius: string };

export function SpotFocus() {
  const [ring, setRing] = useState<Ring | null>(null);
  const timer = useRef(0);
  const alive = useRef(false);
  // The in-flight intervals live in refs so kill() can actually cancel
  // them: they used to be locals of run(), unreachable from kill — a
  // tap during the settle left the loop running, and it drew its ring
  // AFTER the dismissal, resurrecting what the user had killed
  // (RT2-H5 B2'). The generation counter retires every closure of a
  // superseded or killed run, snap timeouts included.
  const pollRef = useRef(0);
  const settleRef = useRef(0);
  const genRef = useRef(0);

  useEffect(() => {
    const kill = () => {
      genRef.current += 1;
      window.clearTimeout(timer.current);
      window.clearInterval(pollRef.current);
      window.clearInterval(settleRef.current);
      alive.current = false;
      setRing(null);
    };
    const run = () => {
      const req = takeSpotRequest();
      if (!req) return;
      // A new door supersedes whatever the last one left in flight.
      window.clearInterval(pollRef.current);
      window.clearInterval(settleRef.current);
      window.clearTimeout(timer.current);
      alive.current = false;
      /* The superseded run's RING retires with it (Round 5,
       * RT5-H5 L1): the prologue used to retire the old run's
       * timers but never its painting, so when the new request
       * never drew (a targetless door), the previous ring stayed
       * painted on a control the user was no longer being shown —
       * for the rest of its 2.9 s life, or until a pointerdown. */
      setRing(null);
      const gen = (genRef.current += 1);
      const started = Date.now();
      /* ONE resolver for every chain (Round 4, H5-L1): the poll and
       * the settle's re-resolve used to be two hand-copied chains,
       * and the copy omitted the bubble tier — a door that landed on
       * its bubble and lost the node mid-settle rang the fallback
       * element instead, a confident ring on the wrong control. */
      const resolve = (): Element | null => {
        let el: Element | null = null;
        if (req.spot) el = findOnStage(`[data-spot~="${req.spot}"]`);
        if (!el && req.topicId) {
          // The topic's own (?) bubble is the second tier. A HINT_ONLY
          // alias renders its bubble under the ALIAS id, not the
          // topic's — query those too, or the fallback can never match
          // (RT-V5 B7: decisiones / bandeja-decisiones).
          const ids = [req.topicId, ...HINT_ONLY.filter((h) => h.into === req.topicId).map((h) => h.id)];
          for (const id of ids) {
            el = findOnStage(`[data-topic="${id}"] button`) ?? findOnStage(`[data-topic="${id}"]`);
            if (el) break;
          }
        }
        if (!el && req.fallbackSpot) el = findOnStage(`[data-spot~="${req.fallbackSpot}"]`);
        return el;
      };
      const poll = window.setInterval(() => {
        if (gen !== genRef.current) {
          window.clearInterval(poll);
          return;
        }
        const el = resolve();
        if (!el) {
          if (Date.now() - started > 6000) window.clearInterval(poll);
          return;
        }
        window.clearInterval(poll);
        pollRef.current = 0;
        let target = el;
        const foundAt = Date.now();
        target.scrollIntoView({ block: "center", behavior: "smooth" });
        // Measure until the rect settles: two consecutive reads that
        // agree (within a pixel) on every field, taken while the
        // target is actually IN the viewport. A rect can sit perfectly
        // still before the smooth scroll even starts — that false
        // plateau drew rings at pre-scroll positions, thousands of
        // pixels off (rich doors bench). Cap the wait from when the
        // element was FOUND — a target that never settles still gets
        // its ring, at its last measured place, rather than none.
        let last: Ring | null = null;
        let stable = 0;
        const measure = () => {
          // React can replace the node under us; a detached node
          // measures as zeros forever and the ring would freeze at
          // its birth rect. Re-resolve through the same chain.
          if (!target.isConnected) {
            const again = resolve();
            if (!again) return null;
            target = again;
          }
          const r = target.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return null;
          const cs = getComputedStyle(target);
          return { left: r.left - 4, top: r.top - 4, width: r.width + 8, height: r.height + 8, radius: cs.borderRadius || "12px" };
        };
        const inView = (ring: Ring) => ring.top + ring.height > 0 && ring.top < window.innerHeight;
        const settle = window.setInterval(() => {
          if (gen !== genRef.current) {
            window.clearInterval(settle);
            return;
          }
          // The cap is checked FIRST: it used to sit behind the
          // measure, so a target that measured null forever (a
          // detached node, a zero-size control) kept this 90 ms loop
          // alive for the whole life of the page (RT2-H5 B3').
          const capped = Date.now() - foundAt > 6000;
          const next = measure();
          if (!next) {
            if (capped) window.clearInterval(settle);
            return;
          }
          if (last && Math.abs(next.left - last.left) <= 1 && Math.abs(next.top - last.top) <= 1 && Math.abs(next.width - last.width) <= 1 && Math.abs(next.height - last.height) <= 1) stable += 1;
          else stable = 0;
          last = next;
          if ((stable >= 1 && inView(next)) || capped) {
            window.clearInterval(settle);
            settleRef.current = 0;
            alive.current = true;
            setRing(last);
            timer.current = window.setTimeout(() => {
              if (gen !== genRef.current) return;
              alive.current = false;
              setRing(null);
            }, 2900);
            // The glide's tail — and late content above the target —
            // can still move the control after the draw: keep
            // re-measuring through the ring's whole life and snap it
            // to the living control, never resurrecting a ring the
            // user already dismissed. (The rich doors bench caught a
            // reasons card settling 38 px below its ring ~2 s in.)
            for (const delay of [450, 900, 1500, 2100, 2700]) {
              window.setTimeout(() => {
                if (!alive.current || gen !== genRef.current) return;
                const again = measure();
                if (again) setRing(again);
              }, delay);
            }
          }
        }, 90);
        settleRef.current = settle;
      }, 120);
      pollRef.current = poll;
    };
    const off = onSpotRequest(run);
    run();
    const onInteract = () => kill();
    document.addEventListener("pointerdown", onInteract, true);
    return () => {
      off();
      kill();
      document.removeEventListener("pointerdown", onInteract, true);
    };
  }, []);

  if (!ring) return null;
  return (
    <div
      className="mn-ring"
      style={{ left: ring.left, top: ring.top, width: ring.width, height: ring.height, borderRadius: ring.radius }}
      aria-hidden="true"
    />
  );
}
