// Images for the project page. Nothing is ever cropped: each picture is shown
// whole, over a soft blurred copy of itself that fills the rest of the frame.

const Backdrop = ({ src }) => (
  <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
    <img src={src} alt="" decoding="async" className="h-full w-full scale-125 transform-gpu object-cover opacity-45 blur-3xl saturate-150" />
    <div className="absolute inset-0 bg-[radial-gradient(70%_70%_at_50%_40%,transparent,rgba(0,0,0,0.55))]" />
  </div>
);

export function HeroImage({ src, alt }) {
  return (
    <div className="hero-frame relative h-full w-full overflow-hidden rounded-[1.75rem] bg-[#0c0c0c]">
      <Backdrop src={src} />
      <div className="hero-drift absolute inset-0">
        <div className="absolute inset-6 flex items-center justify-center md:inset-8">
          <img
            fetchPriority="high"
            style={{ clipPath: "inset(100% 0 0 0)" }}
            className="hero-img max-h-full max-w-full rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.45)]"
            src={src}
            alt={alt}
          />
        </div>
      </div>
    </div>
  );
}

export function GallerySlide({ src, title, index, total }) {
  return (
    <section className="slide sticky top-0 h-svh w-full">
      <div className="card relative flex h-full w-full flex-col overflow-hidden rounded-t-[2rem] bg-[#0c0c0c] px-4 pb-6 pt-8 text-white will-change-transform md:px-12 md:pb-8">
        <Backdrop src={src} />

        {/* The picture takes all the space above the caption */}
        <div className="relative min-h-0 flex-1">
          <div className="gallery-img absolute inset-0 flex items-center justify-center will-change-transform">
            <img
              decoding="async"
              src={src}
              alt={`${title} preview ${index + 1}`}
              className="max-h-full max-w-full rounded-2xl shadow-[0_40px_90px_rgba(0,0,0,0.55)] ring-1 ring-white/15"
            />
          </div>
        </div>

        <div className="caption relative mt-6 flex items-center justify-between gap-6 border-t border-white/15 pt-5">
          <p className="text-[1rem]">{title}</p>
          <div aria-hidden="true" className="hidden flex-1 justify-center gap-1.5 sm:flex">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={`block h-0.5 w-6 ${i <= index ? "bg-white" : "bg-white/25"}`} />
            ))}
          </div>
          <p className="text-[0.85rem] tabular-nums text-white/70">
            {index + 1} of {total}
          </p>
        </div>

        <div aria-hidden="true" className="veil pointer-events-none absolute inset-0 bg-black opacity-0" />
      </div>
    </section>
  );
}