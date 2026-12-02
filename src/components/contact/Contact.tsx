import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Check, Copy, Download, Mail } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { inView, rise, stagger } from "@/animations/variants";
import { AnimatedText } from "@/components/common/AnimatedText";
import { GithubIcon, LinkedinIcon } from "@/components/common/BrandIcons";
import { MagneticButton } from "@/components/common/MagneticButton";
import { ArchitectureVisual } from "@/components/hero/ArchitectureVisual";
import { profile } from "@/data/profile";
import "./contact.css";

function CopyEmail() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      // Clipboard access can be refused. The address stays visible and selectable.
    }
  };

  return (
    <>
      <button type="button" className="icon-btn" aria-label="Copy email address" onClick={() => void copy()}>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </button>
      <span className="sr-only" role="status">
        {copied ? "Email address copied" : ""}
      </span>
    </>
  );
}

interface Channel {
  label: string;
  value: string;
  href: string;
  icon: ReactNode;
  download?: string;
}

const channels: Channel[] = [
  {
    label: "LinkedIn",
    value: profile.linkedin.replace(/^https:\/\/www\.|\/$/g, ""),
    href: profile.linkedin,
    icon: <LinkedinIcon />,
  },
  {
    label: "GitHub",
    value: profile.github.replace(/^https:\/\//, ""),
    href: profile.github,
    icon: <GithubIcon />,
  },
  ...(profile.resume
    ? [
        {
          label: "Resume",
          value: "Download PDF",
          href: profile.resume,
          icon: <Download aria-hidden="true" />,
          download: "Eslam-Amin-Mostafa-Resume.pdf",
        },
      ]
    : []),
];

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // The layers that came apart in the hero come back together here.
  const spread = useTransform(scrollYProgress, [0.25, 0.95], [0.9, 0]);

  return (
    <section ref={ref} id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact__drawing" aria-hidden="true">
        <ArchitectureVisual spread={spread} bare />
      </div>
      <motion.div
        className="shell contact__content"
        variants={stagger(0.1)}
        initial="hidden"
        whileInView="shown"
        viewport={inView}
      >
        <h2 id="contact-title" className="contact__title">
          <AnimatedText text="Have an Interesting Project in Mind?" />
        </h2>
        <motion.p className="contact__lead" variants={rise}>
          I'm always interested in discussing engineering challenges, building meaningful products, and connecting
          with people who enjoy creating great software.
        </motion.p>

        <motion.div className="contact__email" variants={rise}>
          <MagneticButton strength={0.12}>
            <a className="btn btn--primary" href={`mailto:${profile.email}`}>
              <Mail aria-hidden="true" />
              Send me an email
            </a>
          </MagneticButton>
          <span className="contact__address">
            <a className="draw-link" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <CopyEmail />
          </span>
        </motion.div>

        <motion.ul className="channels" variants={stagger(0.06)}>
          {channels.map((channel) => (
            <motion.li key={channel.label} variants={rise}>
              <a
                href={channel.href}
                download={channel.download}
                {...(channel.download ? {} : { target: "_blank", rel: "noreferrer" })}
              >
                <span className="channels__icon">{channel.icon}</span>
                <span className="channels__label">{channel.label}</span>
                <span className="channels__value">{channel.value}</span>
                <ArrowUpRight className="channels__arrow" aria-hidden="true" />
                {!channel.download && <span className="sr-only">(opens in a new tab)</span>}
              </a>
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
