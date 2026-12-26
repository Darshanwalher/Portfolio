"use client";

import { useEffect, useRef, useState } from "react";
import { Inter } from "next/font/google";
import gsap, { useGSAP } from "@/libs/gsap";

// A single fixed weight gives clean letter outlines
const heavy = Inter({ subsets: ["latin"], weight: "800" });

const NAME = "DARSHAN";
const W = 1200;
const H = 250;
const SIZE = 250;
const BASE = H - 4;
const TOP = BASE - SIZE * 0.727; // top of a capital letter
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const MONO = "font-[family-name:var(--font-jetbrains-mono)]!";

export default function NameFooter() {
  const root = useRef(null);
  const measureRef = useRef(null);
  const cursor = useRef(null);
  const guideX = useRef(null);
  const guideY = useRef(null);
  const [boxes, setBoxes] = useState([]);
  const [picked, setPicked] = useState(0);
  const [inside, setInside] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // Find where each letter sits, once the font is ready
  useEffect(() => {
    let alive = true;
    const measure = () => {
      const t = measureRef.current;
      if (!alive || !t) return;
      setBoxes(
        [...NAME].map((_, i) => {
          const x = t.getStartPositionOfChar(i).x;
          return { x, w: t.getEndPositionOfChar(i).x - x };
        })
      );
    };
    document.fonts.load(`800 100px ${heavy.style.fontFamily}`).then(measure, measure);
    return () => {
      alive = false;
    };
  }, []);

  useGSAP(
    () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!boxes.length) return;

      // Letters rise into place when the footer arrives
      if (!still) {
        gsap.from(".glyph", {
          yPercent: 105,
          duration: 1.4,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });
        // The dashed outline slowly crawls
        gsap.to(".outline", { strokeDashoffset: -28, duration: 1.4, ease: "none", repeat: -1 });
      }

      // The cursor and guide lines trail the pointer
      const to = (el, prop) => gsap.quickTo(el, prop, { duration: still ? 0 : 0.45, ease: "power3" });
      const cx = to(cursor.current, "x");
      const cy = to(cursor.current, "y");
      const gx = to(guideX.current, "x");
      const gy = to(guideY.current, "y");
      const el = root.current;
      const move = (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        cx(x);
        cy(y);
        gx(x);
        gy(y);
      };
      el.addEventListener("pointermove", move);
      return () => el.removeEventListener("pointermove", move);
    },
    { scope: root, dependencies: [boxes.length] }
  );

  const pick = (i, e) => {
    const svg = e.currentTarget.ownerSVGElement;
    const k = svg.clientWidth / W;
    setSize({ w: Math.round(boxes[i].w * k), h: Math.round((BASE - TOP) * k) });
    setPicked(i);
    setInside(true);
  };

  const box = boxes[picked];
  const fade = `transition-opacity duration-500 ${inside ? "opacity-100" : "opacity-0"}`;

  return (
    <footer
      ref={root}
      onPointerLeave={() => setInside(false)}
      className="relative w-full overflow-hidden border-t border-[#010101] bg-white px-6 pb-6 pt-8 text-[#010101] md:px-12 [@media(pointer:fine)]:cursor-none"
    >
      {/* Drafting grid */}
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#0101010a_1px,transparent_1px),linear-gradient(90deg,#0101010a_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:linear-gradient(transparent,#000)]" />
      <div ref={guideX} aria-hidden="true" className={`pointer-events-none absolute inset-y-0 left-0 w-px bg-[#010101]/20 ${fade}`} />
      <div ref={guideY} aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-[#010101]/20 ${fade}`} />

      <div className={`relative flex justify-between text-[0.75rem] text-[#6b6b66] ${MONO}`}>
        <p className={`${MONO}`}>wordmark / hover to edit</p>
        <p className={`tabular-nums ${MONO}`}>{inside ? `layer ${picked + 1} of ${NAME.length}` : "© Darshan Walher"}</p>
      </div>

      <div className="relative mt-16">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={NAME} className="block w-full select-none overflow-visible">
          <text ref={measureRef} x="0" y={BASE} fontSize={SIZE} textLength={W} lengthAdjust="spacingAndGlyphs" className={heavy.className} visibility="hidden">
            {NAME}
          </text>

          {boxes.map((b, i) => {
            const on = inside && picked === i;
            const glyph = { x: b.x, y: BASE, fontSize: SIZE, textLength: b.w, lengthAdjust: "spacingAndGlyphs", className: heavy.className };
            return (
              <g key={i} className="glyph">
                <g className={`transition-[translate] duration-700 ${EASE} ${on ? "-translate-y-3" : ""}`}>
                  <text {...glyph} fill="#010101" className={`${heavy.className} transition-opacity duration-500 ${on ? "opacity-0" : "opacity-100"}`}>
                    {NAME[i]}
                  </text>
                  <text {...glyph} fill="none" stroke="#010101" strokeWidth="1.2" strokeDasharray="4 3" className={`outline ${heavy.className} transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`}>
                    {NAME[i]}
                  </text>
                </g>
                <rect x={b.x} y={TOP - 16} width={b.w} height={BASE - TOP + 16} fill="transparent" onPointerEnter={(e) => pick(i, e)} onPointerDown={(e) => pick(i, e)} />
              </g>
            );
          })}
        </svg>

        {/* One selection box that glides from letter to letter */}
        {box && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute border border-[#1f8a4c] transition-[left,width,opacity] duration-700 ${EASE} ${inside ? "opacity-100" : "opacity-0"}`}
            style={{ left: `${(box.x / W) * 100}%`, width: `${(box.w / W) * 100}%`, top: `${((TOP - 16) / H) * 100}%`, bottom: 0 }}
          >
            {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((pos) => (
              <span key={pos} className={`absolute h-2 w-2 border border-[#1f8a4c] bg-white ${pos}`} />
            ))}
            <span className={`absolute -top-7 left-0 whitespace-nowrap rounded bg-[#1f8a4c] px-2 py-0.5 text-[0.7rem] tabular-nums text-white ${MONO}`}>
              {NAME[picked]} · {size.w} × {size.h}
            </span>
          </div>
        )}
      </div>

      {/* Design-tool cursor with a name tag */}
      <div ref={cursor} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 hidden [@media(pointer:fine)]:block">
        <div className={`-ml-1 -mt-0.5 transition-[scale,opacity] duration-300 ${inside ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}>
          <svg width="22" height="22" viewBox="0 0 22 22">
            <path d="M2 2l7.5 18 2.6-7.9L20 9.5z" fill="#010101" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <span className="ml-4 block w-max rounded-full rounded-tl-none bg-[#010101] px-3 py-1 text-[0.75rem] text-white">You</span>
        </div>
      </div>
    </footer>
  );
}