import { animate, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Check } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { profile } from "@/data/profile";
import "./id-card.css";

/** The back of the card. Every line comes from the résumé. */
const facts = [
  { title: "Software Engineer", detail: "C# · ASP.NET Core · React" },
  { title: "Teaching Assistant", detail: "Zewail City" },
  { title: "Backend Engineer", detail: "Mr. Road, 2024 to 2025" },
  { title: "Problem solver", detail: "1,000+ problems solved" },
  { title: "Computer Science graduate", detail: "Cairo University · GPA 3.71" },
];

const TILT = 8;

/** Printed under the name. It matches the project in progress, so change it here if that changes. */
const ROLE = "Full Stack & AI Developer";
const CARD_YEAR = 2027;

/**
 * A staff badge on a lanyard. It drops in and swings until it settles, then sways a little, leans
 * towards the pointer, and turns over to show its back on hover, click or tap.
 */
export function IdCard() {
  const reduced = useReducedMotion();
  const finePointer = useFinePointer();
  const [flipped, setFlipped] = useState(false);
  /**
   * The pointer is tracked on this frame, which never turns. Tracking it on the card itself made a
   * loop: half way through the flip the card is edge-on and almost no width, so the pointer "left"
   * it, which flipped it back, which brought the pointer over it again.
   */
  const frame = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const lastPointer = useRef<string>("mouse");

  // Pendulum: starts pulled to one side, swings to rest, then keeps a slow sway.
  const swing = useMotionValue(reduced ? 0 : 14);
  useEffect(() => {
    if (reduced) {
      swing.set(0);
      return;
    }
    let sway: { stop: () => void } | undefined;
    const settle = animate(swing, 0, {
      type: "spring",
      stiffness: 38,
      damping: 3.2,
      delay: 0.5,
      onComplete: () => {
        sway = animate(swing, [0, 1.6, 0, -1.6, 0], {
          duration: 7,
          ease: "easeInOut",
          repeat: Infinity,
        });
      },
    });
    return () => {
      settle.stop();
      sway?.stop();
    };
  }, [swing, reduced]);

  const tiltX = useSpring(0, { stiffness: 120, damping: 20 });
  const tiltY = useSpring(0, { stiffness: 120, damping: 20 });

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const hovers = (event: PointerEvent) => event.pointerType === "mouse" && finePointer;

  /** Hover intent: brushing past the card on the way somewhere else does not turn it. */
  const flipSoon = (value: boolean, delay: number) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setFlipped(value), delay);
  };

  const enter = (event: PointerEvent) => {
    if (hovers(event)) flipSoon(true, 140);
  };

  const leave = (event: PointerEvent) => {
    tiltX.set(0);
    tiltY.set(0);
    if (hovers(event)) flipSoon(false, 180);
  };

  const lean = (event: PointerEvent) => {
    if (reduced || !hovers(event) || !frame.current) return;
    const box = frame.current.getBoundingClientRect();
    const x = Math.min(Math.max((event.clientX - box.left) / box.width - 0.5, -0.5), 0.5);
    const y = Math.min(Math.max((event.clientY - box.top) / box.height - 0.5, -0.5), 0.5);
    tiltY.set(x * TILT * 2);
    tiltX.set(-y * TILT * 2);
  };

  return (
    <motion.div
      className="badge"
      initial={reduced ? false : { y: "-115%", opacity: 0 }}
      animate={{ y: "0%", opacity: 1 }}
      transition={{ type: "spring", stiffness: 70, damping: 11, delay: 0.35 }}
    >
      <motion.div className="badge__swing" style={{ rotate: swing }}>
        <span className="badge__strap" aria-hidden="true">
          <span className="mono">{`${profile.name} · `.repeat(4)}</span>
        </span>
        <span className="badge__clip" aria-hidden="true" />

        <div
          ref={frame}
          className="badge__frame"
          onPointerEnter={enter}
          onPointerLeave={leave}
          onPointerMove={lean}
          onPointerDown={(event) => {
            lastPointer.current = event.pointerType;
          }}
        >
        <motion.div className="badge__tilt" style={{ rotateX: tiltX, rotateY: tiltY }}>
          <button
            type="button"
            className="badge__card"
            data-flipped={flipped || undefined}
            aria-pressed={flipped}
            aria-label={`${profile.name}'s ID card. ${flipped ? "Showing the back" : "Showing the front"}; press to turn it over.`}
            onClick={(event) => {
              // With a mouse the card already turns on hover; a click would only fight it.
              if (finePointer && event.detail > 0 && lastPointer.current === "mouse") return;
              window.clearTimeout(hoverTimer.current);
              setFlipped((value) => !value);
            }}
          >
            <span className="badge__face badge__front" aria-hidden="true">
              <span className="badge__slot" />
              <span className="badge__head">
                <span className="badge__mark">EA</span>
                <span className="badge__head-text">
                  <strong>Engineer ID</strong>
                  <span>Portfolio · {CARD_YEAR}</span>
                </span>
              </span>
              {profile.portrait && (
                <span className="badge__photo">
                  <img src={profile.portrait} alt="" width={560} height={700} decoding="async" draggable={false} />
                </span>
              )}
              <span className="badge__name">{profile.name}</span>
              <span className="badge__role">{ROLE}</span>
              <span className="badge__fields">
                <span>
                  <small>Based</small>
                  {profile.location.split(",")[0]}
                </span>
                <span>
                  <small>Focus</small>
                  Backend
                </span>
                <span>
                  <small>Since</small>
                  2023
                </span>
              </span>
              <span className="badge__barcode" />
              <span className="badge__holo" />
            </span>

            <span className="badge__face badge__back" aria-hidden="true">
              <span className="badge__slot" />
              <span className="badge__back-title">What I am</span>
              <span className="badge__list">
                {facts.map((fact) => (
                  <span key={fact.title} className="badge__item">
                    <span className="badge__tick">
                      <Check />
                    </span>
                    <span>
                      <strong>{fact.title}</strong>
                      <small>{fact.detail}</small>
                    </span>
                  </span>
                ))}
              </span>
              <span className="badge__sign">{profile.name.split(" ")[0]}</span>
              <span className="badge__small mono">{profile.email}</span>
            </span>
          </button>
        </motion.div>
        </div>
      </motion.div>

      {/* The card's text for screen readers, read once rather than per face. */}
      <span className="sr-only">
        {`${profile.name}, ${ROLE}, based in ${profile.location}. `}
        {facts.map((fact) => `${fact.title}: ${fact.detail}.`).join(" ")}
      </span>
    </motion.div>
  );
}
