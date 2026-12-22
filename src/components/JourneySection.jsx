"use client";

import { useState } from "react";
import Link from "next/link";
import useViewTransition from "@/hooks/useViewTransition";
import { about } from "@/data/about";
import { projects } from "@/data/projects";
import HoverImagePreview from "./HoverImagePreview";

const BIG = "text-[clamp(2.2rem,4.4vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.04em]";
const GRID = "grid gap-6 lg:grid-cols-12 lg:gap-x-8";

// Newest year first
const timeline = [...new Set(projects.map((p) => p.year))]
  .sort()
  .reverse()
  .map((year) => ({ year, items: projects.filter((p) => p.year === year) }));

export default function JourneySection() {
  const [preview, setPreview] = useState(null);
  const { navigateTo } = useViewTransition();
  const { journey } = about;

  const open = (e, href) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setPreview(null);
    navigateTo(href);
  };

  return (
    <section className="border-t border-[#010101] px-6 py-24 md:px-12 lg:py-28">
      <div className={GRID}>
        <span className="block text-[0.75rem] tracking-[0.06em] text-[#6b6b6b] lg:col-span-3">
          {journey.label}
        </span>
        <h2 data-fade className={`${BIG} lg:col-span-9`}>{journey.title}</h2>
      </div>

      {timeline.map(({ year, items }) => (
        <div key={year} className={`mt-20 ${GRID}`}>
          <div className="self-start lg:sticky lg:top-28 lg:col-span-3">
            <p className={BIG}>{year}</p>
            <p className="mt-3 max-w-[26ch] text-[1rem] leading-[1.6] text-[#010101]/65">
              {journey.descriptions[year]}
            </p>
          </div>

          <ul data-stagger className="group/list lg:col-span-9">
            {items.map((project) => (
              <li key={project.slug} data-item className="relative">
                <span data-line aria-hidden="true" className="absolute left-0 top-0 h-px w-full bg-[#010101]/15" />
                <Link
                  href={`/project/${project.slug}`}
                  onMouseEnter={() => setPreview(project.slug)}
                  onMouseLeave={() => setPreview(null)}
                  onClick={(e) => open(e, `/project/${project.slug}`)}
                  className="flex items-baseline gap-6 py-5 transition-opacity duration-300 group-hover/list:opacity-35 hover:opacity-100!"
                >
                  <span className="w-8 shrink-0 text-[0.75rem] tabular-nums text-[#6b6b6b]">{project.number}</span>
                  <p className="flex-1 text-[clamp(1.35rem,2.4vw,2.1rem)] font-medium leading-[1.2] tracking-[-0.03em]">
                    {project.title}
                  </p>
                  <span className="hidden text-right text-[0.8rem] text-[#6b6b6b] md:block">{project.category}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className={`mt-20 border-t border-[#010101]/15 pt-8 ${GRID}`}>
        <p className={`${BIG} text-[#8a8a85] lg:col-span-3`}>{journey.now.title}</p>
        <p className="max-w-[48ch] text-[1.15rem] leading-[1.6] text-[#010101]/65 lg:col-span-9">
          {journey.now.text}
        </p>
      </div>

      <HoverImagePreview projects={projects} activeSlug={preview} />
    </section>
  );
}