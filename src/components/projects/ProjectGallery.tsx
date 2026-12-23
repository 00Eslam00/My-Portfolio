import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { slide, springs } from "@/animations/variants";
import { useCarousel, type Carousel } from "@/hooks/useCarousel";
import { useDialog } from "@/hooks/useDialog";
import type { GalleryImage } from "@/types/project";
import "./project-gallery.css";

const SWIPE_DISTANCE = 70;
const SWIPE_VELOCITY = 420;

interface StageProps {
  images: GalleryImage[];
  carousel: Carousel;
  className?: string;
  onOpen?: () => void;
}

/** One image at a time. Images slide in the direction of travel and can be swiped. */
function Stage({ images, carousel, className, onOpen }: StageProps) {
  const { index, direction, next, previous } = carousel;
  const image = images[index];
  const many = images.length > 1;
  const dragged = useRef(false);
  if (!image) return null;

  const onDragEnd = (_: unknown, { offset, velocity }: PanInfo) => {
    if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) next();
    else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) previous();
    // The click that ends a drag must not open the viewer.
    window.setTimeout(() => {
      dragged.current = false;
    }, 0);
  };

  return (
    <div className={`stage ${className ?? ""}`}>
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={index}
          className={`stage__slide ${onOpen ? "can-open" : ""}`}
          custom={direction}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={springs.layout}
          drag={many ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.5}
          dragSnapToOrigin
          onDragStart={() => {
            dragged.current = true;
          }}
          onDragEnd={onDragEnd}
          onClick={() => {
            if (!dragged.current) onOpen?.();
          }}
        >
          <img src={image.src} alt={image.alt} draggable={false} decoding="async" />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Controls({ carousel, total }: { carousel: Carousel; total: number }) {
  if (total < 2) return null;
  return (
    <div className="gallery__controls">
      <button type="button" className="icon-btn" aria-label="Previous image" onClick={carousel.previous}>
        <ChevronLeft aria-hidden="true" />
      </button>
      <span className="gallery__dots" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <i key={index} className={index === carousel.index ? "is-active" : undefined} />
        ))}
      </span>
      <span className="sr-only" role="status">{`Image ${carousel.index + 1} of ${total}`}</span>
      <button type="button" className="icon-btn" aria-label="Next image" onClick={carousel.next}>
        <ChevronRight aria-hidden="true" />
      </button>
    </div>
  );
}

interface LightboxProps {
  images: GalleryImage[];
  carousel: Carousel;
  onClose: () => void;
}

/** Full-screen image viewer: Escape closes it, arrow keys and swipes move between images. */
export function Lightbox({ images, carousel, onClose }: LightboxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { next, previous } = carousel;
  useDialog(ref, onClose);

  // A layout effect, so it reads the opener before useDialog moves focus in here.
  useLayoutEffect(() => {
    const opener = document.activeElement;
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [next, previous]);

  return (
    <motion.div
      ref={ref}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <button type="button" className="icon-btn lightbox__close" aria-label="Close image viewer" onClick={onClose}>
        <X aria-hidden="true" />
      </button>
      <Stage images={images} carousel={carousel} className="stage--full" />
      <div className="lightbox__bar">
        <p>{images[carousel.index]?.caption}</p>
        <Controls carousel={carousel} total={images.length} />
      </div>
    </motion.div>
  );
}

export function ProjectGallery({ images }: { images: GalleryImage[] }) {
  const carousel = useCarousel(images.length);
  const [full, setFull] = useState(false);
  const thumbs = useRef<HTMLDivElement>(null);

  // Keep the active thumbnail in view without scrolling the window around it.
  useEffect(() => {
    const list = thumbs.current;
    const active = list?.children[carousel.index];
    if (!list || !(active instanceof HTMLElement)) return;
    list.scrollTo({
      left: active.offsetLeft - list.clientWidth / 2 + active.clientWidth / 2,
      behavior: "smooth",
    });
  }, [carousel.index]);

  if (images.length === 0) return null;
  const current = images[carousel.index];

  const onKeyDown = (event: KeyboardEvent) => {
    if (full) return;
    if (event.key === "ArrowRight") carousel.next();
    else if (event.key === "ArrowLeft") carousel.previous();
    else return;
    event.preventDefault();
  };

  return (
    <div className="gallery" role="group" aria-label="Project images" onKeyDown={onKeyDown}>
      <div className="gallery__frame">
        <Stage images={images} carousel={carousel} onOpen={() => setFull(true)} />
        <button
          type="button"
          className="icon-btn gallery__expand"
          aria-label="View image full screen"
          onClick={() => setFull(true)}
        >
          <Maximize2 aria-hidden="true" />
        </button>
      </div>

      <div className="gallery__bar">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={carousel.index}
            className="gallery__caption"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            {current?.caption}
          </motion.p>
        </AnimatePresence>
        <Controls carousel={carousel} total={images.length} />
      </div>

      {images.length > 1 && (
        <div ref={thumbs} className="gallery__thumbs">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              className="gallery__thumb"
              aria-label={`Show image ${index + 1}: ${image.caption ?? image.alt}`}
              aria-current={index === carousel.index ? "true" : undefined}
              onClick={() => carousel.goTo(index)}
            >
              <img src={image.src} alt="" loading="lazy" decoding="async" />
              {index === carousel.index && (
                <motion.span className="gallery__thumb-ring" layoutId="gallery-thumb" transition={springs.snappy} />
              )}
            </button>
          ))}
        </div>
      )}

      {createPortal(
        <AnimatePresence>
          {full && <Lightbox images={images} carousel={carousel} onClose={() => setFull(false)} />}
        </AnimatePresence>,
        document.getElementById("overlays") ?? document.body,
      )}
    </div>
  );
}
