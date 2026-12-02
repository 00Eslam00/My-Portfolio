import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router";
import { WINDOW_TIMING } from "@/animations/variants";
import { projects } from "@/content/projects";
import { useReducedMotionPreference } from "@/hooks/useMediaQuery";
import { announcePageLock } from "@/hooks/useSvgPlayback";
import type { Project } from "@/types/project";
import { CoverFlight, coverPose, toRect, type CoverPose, type Rect } from "./CoverFlight";
import { ProjectDetail } from "./ProjectDetail";
import { wasOpenedHere } from "./projectNavigation";
import "./project-window.css";

interface Flight {
  id: number;
  project: Project;
  from: CoverPose;
  to: CoverPose;
  kind: "opening" | "closing";
  source: SVGSVGElement | null;
}

const isOnScreen = (rect: Rect) =>
  rect.top + rect.height > 60 && rect.top < window.innerHeight - 60 && rect.width > 0;

const cardCover = (slug: string) =>
  document.querySelector<HTMLElement>(`[data-project-media="${slug}"]`);

const cardLink = (slug: string) =>
  document.querySelector<HTMLElement>(`a[data-project="${slug}"]`);

/** The card zooms its picture on hover, so the picture is measured on the inner element. */
const cardPose = (card: HTMLElement) => coverPose(card, card.firstElementChild ?? card);

const drawing = (element: Element | null) => element?.querySelector("svg") ?? null;

const shift = (rect: Rect, x: number, y: number): Rect => ({
  ...rect,
  left: rect.left + x,
  top: rect.top + y,
});

/**
 * Stops the page scrolling behind the window. The scrollbar's space stays reserved, so the page
 * does not reflow; the window covers that space using --scrollbar.
 */
function lockPage() {
  const root = document.documentElement;
  if (root.classList.contains("is-locked")) return;
  root.style.setProperty("--scrollbar", `${window.innerWidth - document.body.getBoundingClientRect().width}px`);
  root.classList.add("is-locked");
}

const unlockPage = () => document.documentElement.classList.remove("is-locked");

/** Where the cover will rest once the window has finished sliding in. */
function restingPose(cover: HTMLElement, dialog: HTMLElement): CoverPose {
  const now = dialog.getBoundingClientRect();
  const x = dialog.offsetLeft - now.left;
  const y = dialog.offsetTop - now.top;
  const { frame, picture } = coverPose(cover);
  return { frame: shift(frame, x, y), picture: shift(picture, x, y) };
}

export function ProjectWindow({ project }: { project: Project | undefined }) {
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = useReducedMotionPreference();

  const dialogRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const flightFrame = useRef<HTMLDivElement>(null);
  const flightPicture = useRef<HTMLDivElement>(null);
  const previous = useRef<Project | undefined>(undefined);
  const opener = useRef<Element | null>(null);
  const awayCard = useRef<HTMLElement | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [direction, setDirection] = useState(1);

  const close = useCallback(() => {
    // Ignore a second request while the window is already sliding out.
    if (!previous.current) return;
    if (wasOpenedHere(location.state)) void navigate(-1);
    else void navigate("/", { replace: true });
  }, [location.state, navigate]);

  const open = useCallback(
    (next: Project, towards: 1 | -1) => {
      setDirection(towards);
      // Replaces the entry, so "back" always returns to the page and not through every project.
      void navigate(`/work/${next.slug}`, { replace: true, state: location.state as unknown });
    },
    [location.state, navigate],
  );

  /**
   * Leaves a card's place empty while its cover is away. Done on the element rather than through
   * state: re-rendering the grid in the first frame of the animation would make it stutter.
   */
  const setAway = useCallback((slug: string | undefined) => {
    const card = slug ? cardCover(slug) : null;
    if (awayCard.current && awayCard.current !== card) awayCard.current.style.visibility = "";
    if (card) card.style.visibility = "hidden";
    awayCard.current = card;
  }, []);

  /**
   * Takes the page behind out of reach. This restyles the whole page, so it waits until the window
   * has arrived; focus is already trapped inside the window before then.
   */
  const setPageInert = useCallback((inert: boolean) => {
    const page = document.getElementById("page");
    if (!page || page.inert === inert) return;
    page.inert = inert;
    announcePageLock();
  }, []);

  // Start a flight whenever the window opens or closes, however that was triggered.
  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = project;
    const cover = coverRef.current;
    const dialog = dialogRef.current;

    // An interrupted flight continues from wherever the cover is now.
    const inFlight: CoverPose | undefined =
      flightFrame.current && flightPicture.current
        ? {
            frame: toRect(flightFrame.current.getBoundingClientRect()),
            picture: toRect(flightPicture.current.getBoundingClientRect()),
          }
        : undefined;

    if (!before && project) {
      opener.current = document.activeElement;
      // Locked before measuring, so the window has its final size.
      lockPage();
      const card = cardCover(project.slug);
      const from = inFlight ?? (card ? cardPose(card) : undefined);
      if (cover) cover.style.visibility = "";
      if (cover && dialog && from && isOnScreen(from.frame) && !reduced) {
        const to = restingPose(cover, dialog);
        cover.style.visibility = "hidden";
        const source = drawing(flightFrame.current ?? card);
        setFlight((last) => ({ id: (last?.id ?? 0) + 1, project, from, to, kind: "opening", source }));
      }
      setAway(project.slug);
      return;
    }

    if (before && !project) {
      const from = inFlight ?? (cover ? coverPose(cover) : undefined);
      // Cards drop any hover lift before the landing spot is measured.
      document.documentElement.classList.add("is-flying");
      unlockPage();
      setPageInert(false);
      const card = cardCover(before.slug);
      const to = card ? cardPose(card) : undefined;
      if (cover && from && to && isOnScreen(from.frame) && isOnScreen(to.frame) && !reduced) {
        cover.style.visibility = "hidden";
        const source = drawing(flightFrame.current ?? cover);
        setFlight((last) => ({ id: (last?.id ?? 0) + 1, project: before, from, to, kind: "closing", source }));
      } else {
        // No flight: nothing needs to hold still.
        document.documentElement.classList.remove("is-flying");
        setFlight(null);
        setAway(undefined);
      }
      return;
    }

    if (project) setAway(project.slug);
  }, [project, reduced, setAway, setPageInert]);

  // Lock the page while open; hand focus back afterwards.
  const isOpen = project !== undefined;
  const lastSlug = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (project) lastSlug.current = project.slug;
  }, [project]);

  useEffect(() => {
    if (!isOpen) return;
    lockPage();
    return () => {
      unlockPage();
      setPageInert(false);
      const origin = opener.current;
      const link = lastSlug.current ? cardLink(lastSlug.current) : null;
      const target =
        origin instanceof HTMLElement && origin !== document.body && origin.isConnected
          ? origin
          : link;
      if (!target) return;
      const visible = isOnScreen(toRect(target.getBoundingClientRect()));
      target.focus({ preventScroll: true });
      if (!visible) target.scrollIntoView({ block: "center", behavior: "instant" });
    };
  }, [isOpen, setPageInert]);

  // While a cover flies, cards hold still: a card lifting on hover would move its landing spot.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("is-flying", flight !== null);
  }, [flight]);

  const land = () => {
    if (!flight) return;
    const opening = flight.kind === "opening";
    const target = drawing(opening ? coverRef.current : awayCard.current);
    const current = drawing(flightFrame.current);
    if (target && current) target.setCurrentTime(current.getCurrentTime());
    if (opening) {
      if (coverRef.current) coverRef.current.style.visibility = "";
    } else {
      setAway(undefined);
    }
    // The real cover paints first, so there is no empty frame when the flying one goes.
    const { id } = flight;
    requestAnimationFrame(() => setFlight((active) => (active?.id === id ? null : active)));
  };

  const index = project ? projects.indexOf(project) : -1;
  const neighbour = (step: 1 | -1) =>
    projects.length > 1 ? projects[(index + step + projects.length) % projects.length] : undefined;

  return createPortal(
    <>
      <AnimatePresence>
        {project && (
          <ProjectDetail
            key="project-window"
            project={project}
            number={index + 1}
            total={projects.length}
            direction={direction}
            previous={neighbour(-1)}
            next={neighbour(1)}
            onOpen={open}
            onClose={close}
            dialogRef={dialogRef}
            coverRef={coverRef}
            onSettled={() => setPageInert(true)}
          />
        )}
      </AnimatePresence>

      {flight && (
        <CoverFlight
          key={flight.id}
          project={flight.project}
          from={flight.from}
          to={flight.to}
          duration={flight.kind === "opening" ? WINDOW_TIMING.open : WINDOW_TIMING.close}
          source={flight.source}
          frameRef={flightFrame}
          pictureRef={flightPicture}
          onLanded={land}
        />
      )}
    </>,
    document.getElementById("overlays") ?? document.body,
  );
}
