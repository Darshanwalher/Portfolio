import { useEffect, useRef } from "react";
import gsap from "@/libs/gsap";
import TextReveal from "./TextReveal";
import useViewTransition from "@/hooks/useViewTransition";

// ---- ORIGINAL sizes and hover motion (unchanged) ----
const CARD_W = 300;
const CARD_H = 420;
const SCALE = 1.35;

// ---- NEW text reveal behaviour (the only thing changed) ----
const TEXT_DELAY = 0.12; // text starts once the card is already moving
const TITLE_OFFSET = 0.06; // title follows the number
const TEXT_DURATION = 0.45;
const TEXT_LEAVE_SPEED = 1.8; // text clears quickly on leave

// How far the card's top edge moves up when it grows (it grows from the centre)
const DELTA = (CARD_H * SCALE - CARD_H) / 2;

const CarouselCard = ({ project, onHoverStart, onHoverEnd }) => {
  const cardRef = useRef(null);
  const imgRef = useRef(null);
  const panelRef = useRef(null);
  const numberRef = useRef(null);
  const titleRef = useRef(null);
  const calls = useRef([]);

  const clearCalls = () => {
    calls.current.forEach((c) => c.kill());
    calls.current = [];
  };

  useEffect(() => {
    const card = cardRef.current;
    const img = imgRef.current;
    const panel = panelRef.current;
    return () => {
      clearCalls();
      gsap.killTweensOf([card, img, panel]);
      gsap.set(card, { width: CARD_W, height: CARD_H });
      gsap.set(img, { scale: 1.6 });
      gsap.set(panel, { y: 0 });
    };
  }, []);

  const onEnter = () => {
  onHoverStart?.();
  clearCalls();

  gsap.to(cardRef.current, {
    width: CARD_W * SCALE,
    height: CARD_H * SCALE,
    duration: 0.4,
    ease: "power3.out",
    overwrite: "auto",
  });
  gsap.to(imgRef.current, {
    scale: 1,
    duration: 0.42,
    ease: "power3.out",
    overwrite: "auto",
  });
  gsap.to(panelRef.current, {
    y: DELTA,
    duration: 0.4,
    ease: "power3.out",
    overwrite: "auto",
  });

  calls.current.push(
    gsap.delayedCall(TEXT_DELAY, () => numberRef.current?.play()),
    gsap.delayedCall(TEXT_DELAY + TITLE_OFFSET, () => titleRef.current?.play())
  );
};

const onLeave = () => {
  onHoverEnd?.();
  clearCalls();

  gsap.to(cardRef.current, {
    width: CARD_W,
    height: CARD_H,
    duration: 0.17,
    ease: "power3.out",
    overwrite: "auto",
  });
  gsap.to(imgRef.current, {
    scale: 1.6,
    duration: 0.19,
    ease: "power3.out",
    overwrite: "auto",
  });
  gsap.to(panelRef.current, {
    y: 0,
    duration: 0.17,
    ease: "power3.out",
    overwrite: "auto",
  });

  numberRef.current?.reverse(TEXT_LEAVE_SPEED);
  titleRef.current?.reverse(TEXT_LEAVE_SPEED);
};

  const { navigateTo, prefetch } = useViewTransition();

  const handleEnter = () => {
    prefetch(`/project/${project.slug}`);
    onEnter();
  };

  const handleClick = () => {
    // Navigate to the project page with a transition effect
    navigateTo(`/project/${project.slug}`);
  };

  return (
    <div
      ref={cardRef}
      onClick={handleClick}
      onMouseEnter={handleEnter}
      onMouseLeave={onLeave}
      style={{
        width: CARD_W,
        height: CARD_H,
        flexShrink: 0,
        overflow: "visible",
        cursor: "pointer",
      }}
      className="relative"
    >
      {/* Title Panel */}
      <div
        ref={panelRef}
        style={{ bottom: `calc(100% + 1.5rem + ${DELTA}px)` }}
        className="titlePanel absolute left-0 pointer-events-none flex flex-col gap-[0.8rem]"
      >
        <TextReveal
          ref={numberRef}
          duration={TEXT_DURATION}
          trigger="manual"
          splitBy="chars"
        >
          <h3 className="text-[1.2rem] text-[#010101]">{project.number}</h3>
        </TextReveal>
        <TextReveal
          ref={titleRef}
          duration={TEXT_DURATION}
          trigger="manual"
          splitBy="words"
        >
          <h3 className="text-[1.2rem] text-[#010101]">{project.title}</h3>
        </TextReveal>
      </div>

      <div className="imageDiv absolute h-full w-full overflow-hidden ">
        <img
          style={{ transformOrigin: "center center", userSelect: "none" }}
          className="h-full scale-[1.6] w-full  object-cover "
          ref={imgRef}
          src={project.coverImage.replace("w=1600", "w=1200")} decoding="async"
          alt={project.title}
        />
      </div>
    </div>
  );
};

export default CarouselCard;