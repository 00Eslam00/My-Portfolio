import { useLayoutEffect, useRef, type RefObject } from "react";
import { GLIDE } from "@/animations/variants";
import type { Project } from "@/types/project";
import { ProjectMedia } from "./ProjectMedia";

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A cover as it appears on screen: the window it is seen through, and the picture behind it. */
export interface CoverPose {
  frame: Rect;
  picture: Rect;
}

export const toRect = ({ left, top, width, height }: Rect): Rect => ({ left, top, width, height });

const DRAWING_ASPECT = 960 / 600;

/** Where `object-fit: cover` (or an SVG's "slice") puts the whole picture around its box. */
export function coverPose(frame: Element, box: Element = frame): CoverPose {
  const image = frame.querySelector("img");
  const aspect = image?.naturalWidth ? image.naturalWidth / image.naturalHeight : DRAWING_ASPECT;
  const focusY = image ? 0.3 : 0.5;
  const area = toRect(box.getBoundingClientRect());
  const width = Math.max(area.width, area.height * aspect);
  const height = width / aspect;
  return {
    frame: toRect(frame.getBoundingClientRect()),
    picture: {
      left: area.left + (area.width - width) * 0.5,
      top: area.top + (area.height - height) * focusY,
      width,
      height,
    },
  };
}

const mix = (a: Rect, b: Rect, t: number): Rect => ({
  left: a.left + (b.left - a.left) * t,
  top: a.top + (b.top - a.top) * t,
  width: a.width + (b.width - a.width) * t,
  height: a.height + (b.height - a.height) * t,
});

const STEPS = 30;

/**
 * Keyframes for a frame that changes shape around an undistorted picture. Only transforms are
 * animated, so the browser can run them on the compositor: the frame is scaled to size, and the
 * picture inside is scaled back by the inverse.
 */
function keyframes(from: CoverPose, to: CoverPose, base: CoverPose) {
  const frames: Keyframe[] = [];
  const pictures: Keyframe[] = [];
  for (let step = 0; step <= STEPS; step += 1) {
    const t = step / STEPS;
    const frame = mix(from.frame, to.frame, t);
    const picture = mix(from.picture, to.picture, t);
    const sx = frame.width / base.frame.width;
    const sy = frame.height / base.frame.height;
    const x = (picture.left - frame.left) / sx - (base.picture.left - base.frame.left);
    const y = (picture.top - frame.top) / sy - (base.picture.top - base.frame.top);
    frames.push({
      transform: `translate(${frame.left - base.frame.left}px, ${frame.top - base.frame.top}px) scale(${sx}, ${sy})`,
    });
    pictures.push({
      transform: `translate(${x}px, ${y}px) scale(${picture.width / base.picture.width / sx}, ${picture.height / base.picture.height / sy})`,
    });
  }
  return { frames, pictures };
}

const place = (rect: Rect, origin: { left: number; top: number } = { left: 0, top: 0 }) => ({
  left: rect.left - origin.left,
  top: rect.top - origin.top,
  width: rect.width,
  height: rect.height,
});

interface CoverFlightProps {
  project: Project;
  from: CoverPose;
  to: CoverPose;
  /** Seconds. */
  duration: number;
  /** Drawing to pick the animation up from, so its moving parts do not jump. */
  source: SVGSVGElement | null;
  frameRef: RefObject<HTMLDivElement | null>;
  pictureRef: RefObject<HTMLDivElement | null>;
  onLanded: () => void;
}

/** A project's cover travelling between its card and the top of the project window. */
export function CoverFlight({
  project,
  from,
  to,
  duration,
  source,
  frameRef,
  pictureRef,
  onLanded,
}: CoverFlightProps) {
  // Drawn at the larger of the two sizes, so it is never scaled up and stays sharp.
  const base = from.frame.width * from.frame.height > to.frame.width * to.frame.height ? from : to;
  const landed = useRef(onLanded);
  landed.current = onLanded;

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const picture = pictureRef.current;
    if (!frame || !picture) return;

    if (source) frame.querySelector("svg")?.setCurrentTime(source.getCurrentTime());

    const moves = keyframes(from, to, base);
    const timing: KeyframeAnimationOptions = {
      duration: duration * 1000,
      easing: `cubic-bezier(${GLIDE.join(", ")})`,
      fill: "both",
    };
    const outer = frame.animate(moves.frames, timing);
    const inner = picture.animate(moves.pictures, timing);
    outer.onfinish = () => landed.current();
    return () => {
      outer.onfinish = null;
      outer.cancel();
      inner.cancel();
    };
    // One flight per mount: a new flight gets a new key.
  }, []);

  return (
    <div ref={frameRef} className="flight" style={place(base.frame)} aria-hidden="true">
      <div ref={pictureRef} className="flight__picture" style={place(base.picture, base.frame)}>
        <ProjectMedia project={project} decorative eager />
      </div>
    </div>
  );
}
