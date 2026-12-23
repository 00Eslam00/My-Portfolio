import { AnimatePresence, motion } from "framer-motion";
import { Maximize2 } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { inView, rise, stagger } from "@/animations/variants";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Lightbox } from "@/components/projects/ProjectGallery";
import { certificates } from "@/data/certificates";
import { useCarousel } from "@/hooks/useCarousel";
import type { GalleryImage } from "@/types/project";
import "./certificates.css";

const images: GalleryImage[] = certificates.map((certificate) => ({
  src: certificate.image,
  alt: certificate.imageAlt,
  caption: `${certificate.title} · ${certificate.issuer}`,
}));

/** Stops the page scrolling behind the viewer, keeping the scrollbar's space so nothing shifts. */
function useScrollLock(locked: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    if (!locked || root.classList.contains("is-locked")) return;
    root.style.setProperty("--scrollbar", `${window.innerWidth - document.body.getBoundingClientRect().width}px`);
    root.classList.add("is-locked");
    return () => root.classList.remove("is-locked");
  }, [locked]);
}

export function Certificates() {
  const carousel = useCarousel(certificates.length);
  const [viewing, setViewing] = useState(false);
  useScrollLock(viewing);

  if (certificates.length === 0) return null;

  const open = (index: number) => {
    carousel.goTo(index);
    setViewing(true);
  };

  return (
    <section id="certificates" className="section certificates" aria-labelledby="certificates-title">
      <div className="shell">
        <SectionHeading
          id="certificates-title"
          title="Certificates"
          lead="Always learning. Open any of them to see the certificate itself."
        />

        <motion.ol
          className="certs"
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="shown"
          viewport={{ ...inView, amount: 0.15 }}
        >
          {certificates.map((certificate, index) => (
            <motion.li key={certificate.title} variants={rise}>
              <button
                type="button"
                className="cert"
                aria-label={`View certificate: ${certificate.title}, ${certificate.issuer}`}
                onClick={() => open(index)}
              >
                <span className="cert__number mono">{String(index + 1).padStart(2, "0")}</span>
                <span className="cert__main">
                  <span className="cert__title">{certificate.title}</span>
                  <span className="cert__issuer">{certificate.issuer}</span>
                  {certificate.detail && <span className="cert__detail">{certificate.detail}</span>}
                </span>
                <span className="cert__date mono">{certificate.date}</span>
                <span className="cert__thumb" aria-hidden="true">
                  <img src={certificate.image} alt="" loading="lazy" decoding="async" draggable={false} />
                  <span className="cert__zoom">
                    <Maximize2 />
                  </span>
                </span>
              </button>
            </motion.li>
          ))}
        </motion.ol>
      </div>

      {createPortal(
        <AnimatePresence>
          {viewing && <Lightbox images={images} carousel={carousel} onClose={() => setViewing(false)} />}
        </AnimatePresence>,
        document.getElementById("overlays") ?? document.body,
      )}
    </section>
  );
}
