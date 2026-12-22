import { memo, useEffect, useRef } from "react";
import CarouselCard from "./CarouselCard";
import gsap from "@/libs/gsap";


// ORIGINAL file, unchanged
const CARD_W = 300;
const CARD_H = 420;
const SCALE = 1.35;
const CARD_GAP = 27;

const DURATION = 25;

const TRACK_H = CARD_H * SCALE;

const InfiniteCarousel = ({ projects }) => {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);
  const progressRef = useRef(0);

  useEffect(() => {
    const singleWidth = projects.length * (CARD_W + CARD_GAP);

    const tween = gsap.fromTo(
      trackRef.current,
      { x: 0 },
      {
        x: -singleWidth,
        ease: "none",
        duration: DURATION,
        repeat: -1,
      }
    );
    tween.progress(progressRef.current); // carry on from where it was
    tweenRef.current = tween;

    return () => {
      progressRef.current = tween.progress(); // remember the position
      tween.kill();
    };
  }, [projects]);

  const doubled = [...projects, ...projects];

  return (
    <div
      style={{
        padding: `${TRACK_H * 0.5}px 0 24px`,
      }}
      className="overflow-hidden"
    >
      <div
        ref={trackRef}
        style={{
          gap: `${CARD_GAP}px`,
          width: "max-content",
          height: `${TRACK_H}px`,
        }}
        className="track flex items-center "
      >
        {doubled.map((project, i) => (
          <CarouselCard
            key={i}
            project={project}
            onHoverStart={() => tweenRef.current?.pause()}
            onHoverEnd={() => tweenRef.current?.play()}
          />
        ))}
      </div>
    </div>
  );
};

export default memo(InfiniteCarousel);