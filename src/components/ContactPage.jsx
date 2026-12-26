"use client";

import { useEffect, useRef, useState } from "react";
import gsap, { useGSAP } from "@/libs/gsap";
import { contact } from "@/data/contact";
import NameFooter from "./NameFooter";

// The "!" beats the font rules that globals.css sets on h1, h2 and span
const SANS = "font-[family-name:var(--font-inter)]!";
const LABEL = "font-[family-name:var(--font-jetbrains-mono)]! text-[0.75rem] tracking-[0.06em] text-(--muted)";
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

// Set data-theme="dark" on <html> to switch themes later
const THEME = `
.contact{--bg:#fff;--fg:#010101;--muted:#6b6b66;--line:#e6e6e1;--soft:#f6f6f3}
[data-theme="dark"] .contact{--bg:#0b0b0a;--fg:#efeae0;--muted:#a39d91;--line:#2b2924;--soft:#141412}
`;

function Field({ label, name, as: Tag = "input", ...props }) {
  return (
    <div data-in className="relative">
      <Tag
        id={name}
        name={name}
        placeholder=" "
        className={`peer block w-full border-b border-(--line) bg-transparent pb-3 pt-7 text-[1.1rem] outline-none ${SANS}`}
        {...props}
      />
      {/* The label sits in the field, then floats up on focus or once filled */}
      <label htmlFor={name} className={`pointer-events-none absolute left-0 top-1 text-[0.75rem] text-(--muted) transition-all duration-300 peer-placeholder-shown:top-7 peer-placeholder-shown:text-[1.1rem] peer-focus:top-1! peer-focus:text-[0.75rem]! ${EASE}`}>
        {label}
      </label>
      <span className={`absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-(--fg) transition-transform duration-700 peer-focus:scale-x-100 ${EASE}`} />
    </div>
  );
}

export default function ContactPage() {
  const root = useRef(null);
  const [topic, setTopic] = useState(contact.topics[0]);
  const [status, setStatus] = useState("");
  const [time, setTime] = useState("--:--");
  const { title, chapters, ending, topics, email, links } = contact;
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const formRef = useRef(null);
  const last = chapters.length - 1;
  const moved = useRef(false);
  const active = topics.indexOf(topic);
  const [filled, setFilled] = useState(0); // 0 to 3 fields completed

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  useGSAP(
    () => {
      window.scrollTo(0, 0);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap
        .timeline({ delay: 0.75, defaults: { ease: "expo.out" } })
        .from(".char", { yPercent: 115, rotate: 14, duration: 1.1, stagger: 0.045 })
        .from(".panel", { clipPath: "inset(100% 0 0 0 round 1rem)", duration: 1.2, clearProps: "clipPath" }, 0.15)
        .from("[data-in]", { y: 24, opacity: 0, duration: 0.9, stagger: 0.06, clearProps: "transform,opacity" }, 0.35)
        .from("[data-line]", { scaleX: 0, transformOrigin: "left", duration: 1.1, stagger: 0.08 }, 0.5);

      // Mouse only: hovering letters, magnetic button, light that follows the cursor
      const mm = gsap.matchMedia();
      mm.add("(hover: hover) and (pointer: fine)", () => {
        const cleanups = [];
        const on = (el, type, fn) => {
          el.addEventListener(type, fn);
          cleanups.push(() => el.removeEventListener(type, fn));
        };

        gsap.utils.toArray(".char").forEach((c) =>
          on(c, "pointerenter", () => {
            if (!gsap.isTweening(c)) gsap.to(c, { y: -16, fontWeight: 800, duration: 0.25, ease: "power2.out", yoyo: true, repeat: 1 });
          })
        );

        gsap.utils.toArray(".magnet").forEach((el) => {
          const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
          const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
          on(el, "pointermove", (e) => {
            const r = el.getBoundingClientRect();
            x((e.clientX - r.left - r.width / 2) * 0.08);
            y((e.clientY - r.top - r.height / 2) * 0.3);
          });
          on(el, "pointerleave", () => { x(0); y(0); });
        });

        const panel = root.current.querySelector(".panel");
        on(panel, "pointermove", (e) => {
          const r = panel.getBoundingClientRect();
          panel.style.setProperty("--mx", `${e.clientX - r.left}px`);
          panel.style.setProperty("--my", `${e.clientY - r.top}px`);
        });

        return () => cleanups.forEach((fn) => fn());
      });
    },
    { scope: root }
  );

  const { contextSafe } = useGSAP({ scope: root });
  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The arrow flies out of its circle and comes back in from the left
  const fly = contextSafe(() => {
    if (still()) return;
    gsap
      .timeline()
      .to(".arrow", { x: 40, y: -40, duration: 0.35, ease: "power3.in" })
      .set(".arrow", { x: -40, y: 40 })
      .to(".arrow", { x: 0, y: 0, duration: 0.7, ease: "expo.out" });
  });

  // A field that fails validation gives a small shake
  const shake = contextSafe((e) => {
    if (still()) return;
    gsap.fromTo(e.target.parentElement, { x: -10 }, { x: 0, duration: 0.6, ease: "elastic.out(1, 0.3)", overwrite: true });
  });

  const track = (e) => {
    const fields = [...e.currentTarget.querySelectorAll("input, textarea")];
    setFilled(fields.filter((f) => f.value.trim() && f.validity.valid).length);
  };

  // Each new chapter slides in, then its first field takes focus
  useGSAP(
    () => {
      if (!moved.current) return;
      const focus = () => root.current.querySelector(`.step-${step} :is(input, textarea, button)`)?.focus({ preventScroll: true });
      if (still()) return focus();
      gsap.fromTo(".chapter", { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.08, onStart: focus });
    },
    { scope: root, dependencies: [step] }
  );

  const go = (n) => {
    moved.current = true;
    setStatus("");
    setStep(n);
  };

  const submit = (e) => {
    e.preventDefault();
    fly();
    if (step < last) return go(step + 1);
    if (!email) return setStatus("The email address is not set up yet. Please use the links on this page.");
    const data = new FormData(e.currentTarget);
    const subject = `${topic} from ${data.get("name")}`;
    const body = `${data.get("message")}\n\n${data.get("name")}\n${data.get("email")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const restart = () => {
    formRef.current.reset();
    setName("");
    setFilled(0);
    setSent(false);
    go(0);
  };

  const blank = (value, hint) => (
    <span className={`border-b-2 pb-0.5 transition-colors duration-500 ${SANS} ${value ? "border-(--fg) text-(--fg)" : "border-(--line) text-(--muted)/60"}`}>
      {value || hint}
    </span>
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email address copied.");
    } catch {
      setStatus(`Copy it from here: ${email}`);
    }
  };

  return (
    <>
    <main ref={root} className={`contact min-h-svh w-full bg-(--bg) text-(--fg) ${SANS}`}>
      <style>{THEME}</style>

      <div className="grid min-h-svh gap-14 px-6 pb-10 pt-28 md:px-12 lg:grid-cols-12 lg:gap-8">
        <section className="flex flex-col justify-between gap-14 lg:col-span-5">
          <div>
            <p data-in className={`flex items-center gap-3 ${LABEL}`}>
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 rounded-full bg-[#1f8a4c] motion-safe:animate-ping" />
                <span className="relative h-2 w-2 rounded-full bg-[#1f8a4c]" />
              </span>
              {contact.status}
            </p>
            <h1 aria-label={title} className={`mt-6 text-[clamp(3.25rem,7vw,6.5rem)] font-medium leading-none tracking-[-0.055em] ${SANS}`}>
              {title.split(" ").map((word, i) => (
                <span key={i} aria-hidden="true" className="mr-[0.22em] inline-block overflow-hidden pb-[0.1em] align-top">
                  {word.split("").map((c, j) => (
                    <span key={j} className={`char inline-block ${SANS}`}>{c}</span>
                  ))}
                </span>
              ))}
            </h1>
            <div data-in className="mt-6 min-h-24">
              <p className="chapter max-w-[34ch] text-[1.35rem] leading-[1.5] text-(--muted)" aria-live="polite">{chapters[step].story}</p>
            </div>
            {/* The visitor's story writes itself as they go */}
            <p data-in className="mt-6 max-w-[30ch] rounded-[1.75rem] bg-(--soft) p-6 text-[1.25rem] font-medium leading-[2] tracking-[-0.02em]">
              Hi Darshan, I’m {blank(name, "your name")} and I’m here about{" "}
              {blank(step > 0 ? (topic === "Hello" ? "saying hello" : topic.toLowerCase()) : "", "something good")}.
            </p>
          </div>

          <ul>
            {email && (
              <li className="relative flex items-center justify-between gap-4 py-4">
                <span data-line className="absolute inset-x-0 top-0 h-px bg-(--line)" />
                <a data-in href={`mailto:${email}`} className="editorial-link break-all">{email}</a>
                <button data-in type="button" onClick={copy} className={`cursor-pointer ${LABEL}`}>copy</button>
              </li>
            )}
            {links.filter((l) => l.href).map((link) => (
              <li key={link.label} className="relative overflow-hidden">
                <span data-line className="absolute inset-x-0 top-0 h-px bg-(--line)" />
                <a data-in href={link.href} target="_blank" rel="noopener noreferrer" className="group relative flex items-center justify-between py-4">
                  <span aria-hidden="true" className={`absolute inset-0 origin-bottom scale-y-0 bg-(--soft) transition-transform duration-500 group-hover:scale-y-100 ${EASE}`} />
                  <span className={`relative transition-transform duration-500 group-hover:translate-x-3 ${SANS} ${EASE}`}>{link.label}</span>
                  <span aria-hidden="true" className={`relative mr-2 inline-block transition-transform duration-500 group-hover:rotate-45 ${EASE}`}>↗</span>
                </a>
              </li>
            ))}
            <li className="relative flex justify-between py-4">
              <span data-line className="absolute inset-x-0 top-0 h-px bg-(--line)" />
              <span data-in className={LABEL}>local time</span>
              <span data-in className={`tabular-nums ${LABEL}`}>{time} IST</span>
            </li>
          </ul>
        </section>

        <section className="panel group/panel relative isolate flex items-center overflow-hidden rounded-[2.5rem] bg-[#0c0c0c] bg-[radial-gradient(60%_60%_at_90%_0%,rgba(255,255,255,0.12),transparent)] text-white [--bg:#0c0c0c] [--fg:#fff] [--muted:#a3a39e] [--line:#333] p-6 md:p-12 lg:col-span-6 lg:col-start-7">
          {/* Progress line and cursor light */}
          <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-[3px] origin-left bg-[#1f8a4c] transition-transform duration-700 ${EASE}`} style={{ transform: `scaleX(${filled / 3})` }} />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/panel:opacity-100 bg-[radial-gradient(320px_circle_at_var(--mx)_var(--my),color-mix(in_srgb,var(--fg)_6%,transparent),transparent)]" />
          {/* Giant chapter number behind the form */}
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -right-4 -z-10 opacity-[0.06]">
            <p className="chapter text-[20rem] font-medium leading-none tracking-[-0.08em]">{step + 1}</p>
          </div>
          <form ref={formRef} inert={sent} onSubmit={submit} onInput={track} onInvalid={shake} className="relative w-full">
            <div data-in className="mb-8 flex gap-2">
              {chapters.map((c, i) => (
                <button key={c.label} type="button" aria-label={c.label} disabled={i >= step} onClick={() => go(i)} className="h-4 flex-1 cursor-pointer py-1.5 disabled:cursor-default">
                  <span className="block h-full overflow-hidden rounded-full bg-(--line)">
                    <span className={`block h-full origin-left bg-(--fg) transition-transform duration-700 ${EASE} ${i <= step ? "scale-x-100" : "scale-x-0"}`} />
                  </span>
                </button>
              ))}
            </div>
            <div data-in className="min-h-24">
              <p className={`chapter ${LABEL}`}>Chapter {step + 1} of {chapters.length} · {chapters[step].label}</p>
              <h2 className={`chapter mt-3 text-[clamp(1.6rem,2.6vw,2.25rem)] font-medium tracking-[-0.035em] ${SANS}`}>
                {step === 1 && name ? `Nice to meet you, ${name}. ` : ""}
                {chapters[step].question}
              </h2>
            </div>

            <div className="mt-8 min-h-56">
            <div className={`chapter step-0 grid content-start gap-6 ${step === 0 ? "" : "hidden"}`}>
              <Field label="Your name" name="name" autoComplete="name" required={step === 0} onChange={(e) => setName(e.target.value.trim().split(" ")[0])} />
              <Field label="Your email" name="email" type="email" autoComplete="email" required={step === 0} />
            </div>

            <div className={`chapter step-1 ${step === 1 ? "" : "hidden"}`}>
            {/* A single pill slides to the chosen topic */}
            <div role="group" aria-label="Topic" className="relative grid grid-cols-2 rounded-xl border border-(--line) bg-(--bg) p-1 sm:flex sm:rounded-full">
              <span aria-hidden="true" className={`absolute bottom-1 left-1 top-1 hidden rounded-full bg-(--fg) transition-transform duration-500 sm:block ${EASE}`} style={{ width: `calc((100% - 0.5rem) / ${topics.length})`, transform: `translateX(${active * 100}%)` }} />
              {topics.map((t) => (
                <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={`relative flex-1 cursor-pointer rounded-lg px-2 py-2.5 text-[0.85rem] transition-colors duration-300 sm:rounded-full ${topic === t ? "bg-(--fg) text-(--bg) sm:bg-transparent" : "text-(--muted) hover:text-(--fg)"}`}>
                  {t}
                </button>
              ))}
            </div>

            </div>

            <div className={`chapter step-2 ${step === 2 ? "" : "hidden"}`}>
              <p className="mb-2 text-[0.95rem] text-(--muted)">It’s about {topic === "Hello" ? "saying hello" : topic.toLowerCase()}.</p>
              <Field label="Your message" name="message" as="textarea" rows={4} required={step === 2} style={{ resize: "none" }} data-lenis-prevent />
            </div>
            </div>

            <button data-in type="submit" className="magnet group mt-10 flex w-full cursor-pointer items-center justify-between rounded-full bg-(--fg) py-2 pl-8 pr-2 text-(--bg) active:scale-[0.99]">
              <span className={`block h-6 overflow-hidden leading-6 ${SANS}`}>
                <span className={`block transition-transform duration-500 group-hover:-translate-y-6 ${EASE} ${SANS}`}>
                  <span className={`block h-6 ${SANS}`}>{step < last ? "Continue" : "Send my story"}</span>
                  <span aria-hidden="true" className={`block h-6 ${SANS}`}>{filled === 3 ? "Ready when you are" : "Let’s talk"}</span>
                </span>
              </span>
              <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-(--bg) text-(--fg)">
                <span className={`arrow inline-block ${SANS}`}>→</span>
              </span>
            </button>
            {step > 0 && (
              <button type="button" onClick={() => go(step - 1)} className={`mt-4 cursor-pointer ${LABEL}`}>← previous chapter</button>
            )}
            <p data-in role="status" className="mt-4 min-h-6 text-[0.9rem] text-(--muted)">{status}</p>
          </form>

          <div
            inert={!sent}
            className={`absolute inset-0 z-10 flex flex-col items-start justify-center gap-6 bg-white p-6 text-[#010101] transition-[clip-path,visibility] duration-[1100ms] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none md:p-12 ${
              sent ? "visible [clip-path:circle(150%_at_50%_80%)]" : "invisible [clip-path:circle(0%_at_50%_80%)]"
            }`}
          >
            <p className="text-[clamp(2.5rem,5vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.05em]">
              Almost there{name ? `, ${name}` : ""}.
            </p>
            <p role="status" className="max-w-[36ch] text-[1.15rem] leading-[1.6] text-[#6b6b66]">{sent ? ending : ""}</p>
            <button type="button" onClick={restart} className="cursor-pointer rounded-full border border-[#010101] px-6 py-3 text-[0.9rem] transition-colors duration-300 hover:bg-[#010101] hover:text-white">
              Write another
            </button>
          </div>
        </section>
      </div>
      <NameFooter />
    </main>
    </>
  );
}