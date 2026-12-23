"use client";

import useViewTransition from "@/hooks/useViewTransition";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const EASE = "ease-[cubic-bezier(0.76,0,0.24,1)]";
// Strip delays in ms: edges first, like the page transition
const STRIPS = [0, 60, 120, 60, 0];

function PathnameSync({ onChange }) {
  const pathname = usePathname();
  useEffect(() => onChange(pathname), [pathname, onChange]);
  return null;
}

// Part of the name that folds away on scroll (and on phones), leaving "DW"
const Fold = ({ folded, children }) => (
  <span
    className={`inline-block overflow-hidden whitespace-pre align-bottom transition-[max-width,opacity] duration-700 motion-reduce:transition-none max-sm:max-w-0 max-sm:opacity-0 ${EASE} ${
      folded ? "max-w-0 opacity-0" : "max-w-[8ch] opacity-100"
    }`}
  >
    {children}
  </span>
);

const Navbar = () => {
  const { navigateTo } = useViewTransition();
  const [pathname, setPathname] = useState("/");
  const [hovered, setHovered] = useState(null);
  const [hidden, setHidden] = useState(false);
  const [folded, setFolded] = useState(false);
  const progressRef = useRef(null);

  // Project pages count as Home
  const active = pathname.startsWith("/project") ? "/" : pathname;
  // The block sits on the hovered link, otherwise on the current page
  const target = hovered ?? active;

  const handlePathname = useCallback((path) => {
    setPathname(path);
    setHidden(false);
  }, []);

  const handleClick = (e, href) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (pathname === href) window.scrollTo({ top: 0, behavior: "smooth" });
    else navigateTo(href);
  };

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      }
      setFolded(y > 80);
      if (y < 80) setHidden(false);
      else if (Math.abs(y - lastY) > 6) setHidden(y > lastY);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* A real white background is needed for the colour inversion to work */}
      <style>{`html{background:#fff}`}</style>

      <Suspense fallback={null}>
        <PathnameSync onChange={handlePathname} />
      </Suspense>

      {/* Inverts itself, so it reads on white, black and photos */}
      <header
        className={`pointer-events-none fixed left-0 top-0 z-[30] flex h-[5.5rem] w-full items-center justify-between px-6 text-white mix-blend-difference transition-transform duration-700 focus-within:translate-y-0! motion-reduce:transition-none md:px-12 ${EASE} ${
          hidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <Link
          href="/"
          onClick={(e) => handleClick(e, "/")}
          aria-label="Darshan Walher, go home"
          className="pointer-events-auto text-[1.25rem] font-semibold tracking-[0.04em]"
        >
          <span aria-hidden="true">
            D<Fold folded={folded}>ARSHAN </Fold>W<Fold folded={folded}>ALHER</Fold>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          onMouseLeave={() => setHovered(null)}
          className="pointer-events-auto flex gap-1 sm:gap-3"
        >
          {LINKS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              onClick={(e) => handleClick(e, href)}
              onMouseEnter={() => setHovered(href)}
              onFocus={() => setHovered(href)}
              onBlur={() => setHovered(null)}
              aria-current={active === href ? "page" : undefined}
              className="relative px-3 py-1.5 text-[1rem]"
            >
              {/* Five strips rise to form a block behind the word */}
              <span aria-hidden="true" className="absolute inset-0 flex">
                {STRIPS.map((delay, i) => (
                  <span
                    key={i}
                    style={{ transitionDelay: `${delay}ms` }}
                    className={`-mr-px flex-1 origin-bottom bg-white transition-transform duration-500 motion-reduce:transition-none ${EASE} ${
                      target === href ? "scale-y-100" : "scale-y-0"
                    }`}
                  />
                ))}
              </span>
              {/* The word flips colour wherever a strip passes behind it */}
              <span className="relative text-white mix-blend-difference">{label}</span>
            </Link>
          ))}
        </nav>
      </header>

      {/* Scroll progress */}
      <div
        ref={progressRef}
        aria-hidden="true"
        style={{ transform: "scaleX(0)" }}
        className="pointer-events-none fixed left-0 top-0 z-[31] h-[2px] w-full origin-left bg-white mix-blend-difference"
      />
    </>
  );
};

export default Navbar;