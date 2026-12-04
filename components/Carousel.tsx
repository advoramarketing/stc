"use client";
import { useEffect, useRef } from "react";
import { VIDS, poster, teaser } from "@/lib/data";
import { Icon } from "./Icon";
import { useSite } from "./Providers";

/* Videocarrousel in een boog. Drie kopieën van de rij, zodat je beide kanten op kan blijven swipen.
   De scroll is echt, de boog is een transform. De beweging wordt rechtstreeks op de DOM gezet,
   React tekent de rij maar één keer. */
export function Carousel() {
  const { openVid, video } = useSite();
  const wrap = useRef<HTMLDivElement>(null);
  const open = useRef(openVid);
  open.current = openVid;
  const api = useRef<{ tease: () => void; stop: () => void } | null>(null);
  const playing = useRef(false);
  playing.current = !!video;

  useEffect(() => {
    const w = wrap.current!;
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const c = w.querySelector<HTMLElement>(".car")!,
      ul = c.querySelector("ul")!,
      cap = w.querySelector<HTMLElement>(".cap")!,
      dots = w.querySelector<HTMLElement>(".dotz")!,
      N = VIDS.length;
    const li = [...ul.children] as HTMLElement[];
    const btn = (l: HTMLElement) => l.firstElementChild as HTMLElement;
    let act = -1,
      raf = 0,
      tm: ReturnType<typeof setTimeout>,
      tm2: ReturnType<typeof setTimeout>,
      vis = false,
      down: { x: number; s: number; k: number } | null = null,
      moved = 0,
      tgt = -1,
      an = 0;
    const per = () => li[1].offsetLeft - li[0].offsetLeft,
      at = (k: number) => li[k].offsetLeft + li[k].offsetWidth / 2 - c.clientWidth / 2,
      near = () => Math.max(0, Math.min(li.length - 1, Math.round((c.scrollLeft - at(0)) / per())));
    const mark = (k: number) =>
      li.forEach((l, j) => {
        const on = j === k;
        l.classList.toggle("on", on);
        btn(l).tabIndex = on ? 0 : -1;
        if (on) l.removeAttribute("aria-hidden");
        else l.setAttribute("aria-hidden", "true");
      });
    function paint() {
      raf = 0;
      const p = per();
      if (!p) return;
      const x = (c.scrollLeft - at(0)) / p;
      li.forEach((l, k) => {
        const d = k - x,
          a = Math.min(Math.abs(d), 4);
        if (a < 4) btn(l).style.transform = `translateY(${(a * a * 13).toFixed(1)}px) rotate(${(d * 5).toFixed(2)}deg) scale(${(1 - Math.min(a, 1) * 0.17).toFixed(3)})`;
      });
      const k = near();
      if (k !== act) set(k);
    }
    function set(k: number) {
      const old = act < 0 ? -1 : act % N;
      act = k;
      mark(k);
      li.forEach((l, j) => j !== k && l.querySelector("video")?.remove());
      const i = k % N;
      if (i !== old) {
        cap.querySelector("h3")!.textContent = VIDS[i].titel;
        cap.querySelector("p")!.textContent = VIDS[i].tekst;
        if (old >= 0) {
          cap.classList.remove("sw-in");
          void cap.offsetWidth;
          cap.classList.add("sw-in");
        }
        [...dots.children].forEach((d, j) => d.classList.toggle("on", j === i));
      }
      clearTimeout(tm2);
      tm2 = setTimeout(tease, 350);
    }
    /* Stille voorproef in de middelste kaart. */
    function tease() {
      const b = li[act] && btn(li[act]);
      if (!b || !vis || calm || playing.current || b.querySelector("video")) return;
      const v = document.createElement("video");
      v.muted = v.loop = v.playsInline = true;
      v.src = teaser(VIDS[act % N].id);
      v.onplaying = () => v.classList.add("ok");
      b.querySelector("img")!.after(v);
      v.play().catch(() => {});
    }
    /* Aan het einde van een kopie springen we onzichtbaar terug naar de middelste. */
    function settle() {
      if (down || an) return;
      tgt = -1;
      const k = near();
      if (k < N || k >= 2 * N) {
        const s = k < N ? N : -N;
        c.style.scrollSnapType = "none";
        c.scrollLeft += s * per();
        const v = li[act]?.querySelector("video");
        const to = k + s;
        if (v) li[to].querySelector("img")!.after(v);
        act = to;
        mark(to);
        v?.play().catch(() => {});
        paint();
        requestAnimationFrame(() => (c.style.scrollSnapType = ""));
      }
    }
    const halt = () => {
      if (an) {
        cancelAnimationFrame(an);
        an = 0;
        tgt = -1;
        c.style.scrollSnapType = "";
      }
    };
    const from = () => (tgt < 0 ? near() : tgt);
    const go = (k: number) => {
      cancelAnimationFrame(an);
      tgt = k = Math.max(0, Math.min(li.length - 1, k));
      const a = c.scrollLeft,
        d = at(k) - a,
        t0 = performance.now(),
        T = calm ? 1 : 560;
      c.style.scrollSnapType = "none";
      const step = (t: number) => {
        const x = Math.min(1, Math.max(0, (t - t0) / T));
        c.scrollLeft = a + d * (1 - Math.pow(1 - x, 4));
        if (x < 1) an = requestAnimationFrame(step);
        else {
          an = 0;
          c.style.scrollSnapType = "";
          settle();
        }
      };
      an = requestAnimationFrame(step);
    };

    const ac = new AbortController(),
      o = { signal: ac.signal },
      po = { signal: ac.signal, passive: true };
    c.addEventListener("touchstart", halt, po);
    c.addEventListener("wheel", (e) => Math.abs(e.deltaX) > Math.abs(e.deltaY) && halt(), po);
    c.addEventListener(
      "scroll",
      () => {
        raf ||= requestAnimationFrame(paint);
        clearTimeout(tm);
        tm = setTimeout(settle, 160);
      },
      po
    );
    c.addEventListener(
      "pointerdown",
      (e) => {
        if (e.pointerType !== "mouse" || e.button) return;
        halt();
        down = { x: e.clientX, s: c.scrollLeft, k: near() };
        moved = 0;
      },
      o
    );
    addEventListener(
      "pointermove",
      (e) => {
        if (!down) return;
        const d = e.clientX - down.x;
        if (Math.abs(d) > 5) {
          moved = 1;
          c.classList.add("drag");
        }
        if (moved) c.scrollLeft = down.s - d;
      },
      o
    );
    addEventListener(
      "pointerup",
      (e) => {
        if (!down) return;
        const d = e.clientX - down.x,
          k0 = down.k;
        down = null;
        if (moved) {
          let k = near();
          if (k === k0 && Math.abs(d) > 40) k = k0 - Math.sign(d);
          c.classList.remove("drag");
          go(k);
          setTimeout(() => (moved = 0), 60);
        }
      },
      o
    );
    c.addEventListener(
      "click",
      (e) => {
        const l = (e.target as HTMLElement).closest("li");
        if (!l || moved) return;
        const k = li.indexOf(l);
        if (k === act) open.current(VIDS[k % N].id);
        else go(k);
      },
      o
    );
    w.addEventListener(
      "keydown",
      (e) => {
        const d = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[e.key];
        if (d) {
          e.preventDefault();
          go(from() + d);
        }
      },
      o
    );
    w.querySelector(".carn")!.addEventListener(
      "click",
      (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>("[data-go]");
        if (b) go(from() + +b.dataset.go!);
      },
      o
    );
    const ro = new ResizeObserver(() => {
      if (c.clientWidth) {
        c.style.scrollSnapType = "none";
        c.scrollLeft = at(act < 0 ? N : act);
        paint();
        requestAnimationFrame(() => (c.style.scrollSnapType = ""));
      }
    });
    ro.observe(c);
    const io = new IntersectionObserver(
      ([x]) => {
        vis = x.isIntersecting;
        if (vis) tease();
        else li[act]?.querySelector("video")?.remove();
      },
      { threshold: 0.35 }
    );
    io.observe(c);
    api.current = { tease, stop: () => li[act]?.querySelector("video")?.remove() };
    return () => {
      ac.abort();
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(an);
      cancelAnimationFrame(raf);
      clearTimeout(tm);
      clearTimeout(tm2);
      api.current = null;
    };
  }, []);

  /* Geen voorproef terwijl de grote speler openstaat. */
  useEffect(() => {
    if (video) api.current?.stop();
    else api.current?.tease();
  }, [video]);

  return (
    <div className="carw" ref={wrap}>
      <div className="cap">
        <h3>{VIDS[0].titel}</h3>
        <p>{VIDS[0].tekst}</p>
      </div>
      <div className="car" role="group" aria-label="Video's, swipe naar de volgende">
        <ul>
          {[0, 1, 2].map((r) =>
            VIDS.map((v, i) => (
              <li key={`${r}-${v.id}`} data-i={i} aria-hidden={r === 1 ? undefined : true}>
                <button type="button" tabIndex={-1} aria-label={`Speel video: ${v.titel}`}>
                  <img src={poster(v.id)} alt="" loading="lazy" draggable={false} />
                  <span className="pl">
                    <Icon name="play" />
                    {v.duur || "Bekijk"}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
      <div className="carn">
        <button className="rb" type="button" data-go="-1" aria-label="Vorige video">
          <Icon name="prev" />
        </button>
        <span className="dotz" aria-hidden="true">
          {VIDS.map((v) => (
            <i key={v.id} />
          ))}
        </span>
        <button className="rb" type="button" data-go="1" aria-label="Volgende video">
          <Icon name="next" />
        </button>
      </div>
    </div>
  );
}
