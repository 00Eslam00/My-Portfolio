import { AnimatePresence, motion } from "framer-motion";
import { useId, useRef } from "react";
import { EASE, springs } from "@/animations/variants";
import { useSequence } from "@/hooks/useSequence";
import { useSvgPlayback } from "@/hooks/useSvgPlayback";
import { searchFrames } from "@/utils/shortestPath";

/**
 * Scenes for the About cells. Each one advances in steps: every element has a defined state per step
 * and moves between states, so nothing runs free, overlaps its labels or jumps when the loop restarts.
 */

const smooth = { duration: 0.6, ease: EASE };
const instant = { duration: 0 };

/** The working loop: an arc sweeps to the next stage and names it in the middle. */
export function MindsetFigure() {
  const ref = useRef<SVGSVGElement>(null);
  const stages = ["Understand", "Model", "Build", "Verify"];
  const { step, tick } = useSequence(ref, {
    length: 4,
    interval: 1900,
    rest: 0,
  });
  const centre = { x: 170, y: 100, r: 84 };
  const quarter = (Math.PI * centre.r) / 2;

  return (
    <svg ref={ref} className="figure" viewBox="0 0 340 200">
      <circle className="f-track" cx={centre.x} cy={centre.y} r={centre.r} />
      <motion.g
        style={{ transformBox: "view-box", transformOrigin: "50% 50%" }}
        initial={false}
        animate={{ rotate: tick * 90 }}
        transition={springs.surface}
      >
        {/* A quarter that ends at the top: rotating the group carries it to the active stage. */}
        <circle
          className="f-sweep"
          cx={centre.x}
          cy={centre.y}
          r={centre.r}
          strokeDasharray={`${quarter} ${quarter * 3}`}
          transform={`rotate(180 ${centre.x} ${centre.y})`}
        />
        <circle
          className="f-head"
          cx={centre.x}
          cy={centre.y - centre.r}
          r="9"
        />
      </motion.g>
      {stages.map((stage, index) => {
        const angle = (index * Math.PI) / 2 - Math.PI / 2;
        return (
          <motion.circle
            key={stage}
            className="f-node"
            cx={centre.x + Math.cos(angle) * centre.r}
            cy={centre.y + Math.sin(angle) * centre.r}
            initial={false}
            animate={{
              r: index === step ? 0 : 5.5,
              opacity: index === step ? 0 : 1,
            }}
            transition={{ duration: 0.3 }}
          />
        );
      })}
      <AnimatePresence mode="wait" initial={false}>
        <motion.text
          key={step}
          className="f-word"
          x={centre.x}
          y={centre.y + 8}
          textAnchor="middle"
          initial={{ opacity: 0, y: 9 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -9 }}
          transition={{ duration: 0.24, ease: EASE }}
        >
          {stages[step]}
        </motion.text>
      </AnimatePresence>
    </svg>
  );
}

/** One request through an endpoint. The packet travels between stages and is hidden inside them. */
export function PipelineFigure() {
  const ref = useRef<SVGSVGElement>(null);
  const stages = ["auth", "validate", "handle", "persist"];
  const done = stages.length + 1;
  const { step, tick } = useSequence(ref, {
    length: 8,
    interval: 800,
    rest: done,
  });
  const running = step >= 1 && step <= done;
  const box = { w: 92, h: 52, y: 60, gap: 34, left: 26 };
  const left = (index: number) => box.left + index * (box.w + box.gap);
  const middle = box.y + box.h / 2;
  const end = left(stages.length - 1) + box.w + 30;
  const packetX =
    step === 0 ? 2 : step > stages.length ? end : left(step - 1) + box.w / 2;

  return (
    <svg ref={ref} className="figure" viewBox="-4 14 560 112">
      <text className="f-caption" x="0" y="34">
        POST /orders
      </text>
      <motion.g
        initial={false}
        animate={{
          opacity: step === done || step === done + 1 ? 1 : 0,
          x: step === done || step === done + 1 ? 0 : -8,
        }}
        transition={smooth}
      >
        <rect
          className="f-pill"
          x="422"
          y="17"
          width="114"
          height="26"
          rx="6"
        />
        <text className="f-pill-text" x="479" y="34.5" textAnchor="middle">
          201 Created
        </text>
      </motion.g>

      <path className="f-faint" d={`M2 ${middle}H${end}`} />
      <motion.path
        className="f-line"
        d={`M2 ${middle}H${end}`}
        initial={false}
        animate={{
          pathLength:
            running || step === done + 1
              ? Math.max(0.001, (packetX - 2) / (end - 2))
              : 0,
          opacity: running || step === done + 1 ? 1 : 0,
        }}
        transition={step === 0 ? instant : smooth}
      />
      <motion.circle
        // A new packet per request, so it never travels back across the line.
        key={Math.floor(tick / 8)}
        className="f-dot"
        cy={middle}
        r="6"
        initial={{ cx: 2, opacity: 0 }}
        animate={{ cx: packetX, opacity: step <= done ? 1 : 0 }}
        transition={smooth}
      />

      {stages.map((stage, index) => {
        const state =
          step === index + 1
            ? "active"
            : step > index + 1 && step <= done + 1
              ? "done"
              : "idle";
        return (
          <g key={stage} className={`f-stage is-${state}`}>
            <rect
              x={left(index)}
              y={box.y}
              width={box.w}
              height={box.h}
              rx="6"
            />
            <text
              x={left(index) + box.w / 2}
              y={middle + 4.5}
              textAnchor="middle"
            >
              {stage}
            </text>
            <motion.g
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              initial={false}
              animate={{
                scale: state === "done" ? 1 : 0,
                opacity: state === "done" ? 1 : 0,
              }}
              transition={springs.snappy}
            >
              <circle
                className="f-badge"
                cx={left(index) + box.w - 4}
                cy={box.y + 4}
                r="9"
              />
              <path
                className="f-check"
                d={`M${left(index) + box.w - 8} ${box.y + 4}l3 3 5-6`}
              />
            </motion.g>
          </g>
        );
      })}
    </svg>
  );
}

/** Clean Architecture: satellites circle the outer layers while dependencies flow to the centre. */
export function RingsFigure() {
  const ref = useRef<SVGSVGElement>(null);
  useSvgPlayback(ref);
  const { step } = useSequence(ref, { length: 4, interval: 1100, rest: 2 });
  const centre = { x: 130, y: 112 };
  const rings = [
    { r: 104, label: "infrastructure" },
    { r: 74, label: "application" },
    { r: 41, label: "domain" },
  ];
  const spokes = [25, 90, 155];

  return (
    <svg ref={ref} className="figure" viewBox="0 0 260 224">
      {rings.map((ring, index) => (
        <circle
          key={ring.label}
          className={`f-ring f-ring--${index} ${step === index ? "is-active" : ""}`}
          cx={centre.x}
          cy={centre.y}
          r={ring.r}
        />
      ))}
      {spokes.map((angle) => {
        const radians = (angle * Math.PI) / 180;
        const point = (r: number) =>
          `${centre.x + Math.cos(radians) * r} ${centre.y + Math.sin(radians) * r}`;
        return (
          <path
            key={angle}
            className="f-spoke"
            d={`M${point(102)}L${point(45)}`}
          />
        );
      })}
      <g className="f-orbit">
        <circle className="f-dot" cx={centre.x + 104} cy={centre.y} r="5" />
        <circle className="f-dot" cx={centre.x - 104} cy={centre.y} r="5" />
      </g>
      <g className="f-orbit f-orbit--reverse">
        <circle
          className="f-dot is-accent"
          cx={centre.x}
          cy={centre.y + 74}
          r="4.5"
        />
      </g>
      <text
        className="f-ring-label"
        x={centre.x}
        y={centre.y - 82}
        textAnchor="middle"
      >
        infrastructure
      </text>
      <text
        className="f-ring-label"
        x={centre.x}
        y={centre.y - 53}
        textAnchor="middle"
      >
        application
      </text>
      <text
        className="f-ring-label is-core"
        x={centre.x}
        y={centre.y + 4}
        textAnchor="middle"
      >
        domain
      </text>
    </svg>
  );
}

const POINTS = [
  [24, 112],
  [86, 38],
  [98, 152],
  [166, 92],
  [214, 26],
  [238, 150],
  [312, 74],
] as const;

const EDGES = (
  [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [1, 4],
    [3, 4],
    [2, 5],
    [3, 5],
    [4, 6],
    [5, 6],
    [3, 6],
  ] as const
).map(([a, b]) => ({
  a,
  b,
  weight: Math.round(
    Math.hypot(POINTS[a][0] - POINTS[b][0], POINTS[a][1] - POINTS[b][1]) / 10,
  ),
}));

const SEARCH = searchFrames(POINTS.length, EDGES, 0, 6);

/** Dijkstra's algorithm, run for real: distances settle node by node, then the route is drawn. */
export function PathFigure() {
  const ref = useRef<SVGSVGElement>(null);
  const last = SEARCH.frames.length;
  // One step per settled node, two to show the route, one to fade out.
  const { step } = useSequence(ref, {
    length: last + 4,
    interval: 850,
    rest: last,
  });
  const frame = SEARCH.frames[Math.min(step, last - 1)]!;
  const solved = step >= last;
  const fading = step === last + 3;
  const route = SEARCH.path
    .map(
      (node, index) =>
        `${index === 0 ? "M" : "L"}${POINTS[node]![0]} ${POINTS[node]![1]}`,
    )
    .join("");

  return (
    <svg ref={ref} className="figure" viewBox="0 0 336 184">
      {EDGES.map(({ a, b }) => {
        const reached =
          !fading && (frame.settled.includes(a) || frame.settled.includes(b));
        return (
          <path
            key={`${a}-${b}`}
            className={`f-edge ${reached ? "is-reached" : ""}`}
            d={`M${POINTS[a].join(" ")}L${POINTS[b].join(" ")}`}
          />
        );
      })}
      <motion.path
        className="f-route"
        d={route}
        initial={false}
        animate={{
          pathLength: solved ? 1 : 0,
          opacity: solved && !fading ? 1 : 0,
        }}
        transition={
          solved && !fading
            ? {
                pathLength: { duration: 1.1, ease: EASE },
                opacity: { duration: 0.15 },
              }
            : { pathLength: instant, opacity: { duration: fading ? 0.5 : 0 } }
        }
      />
      {POINTS.map(([x, y], node) => {
        const distance = fading ? undefined : frame.distances[node];
        const settled = !fading && frame.settled.includes(node);
        const onRoute = solved && !fading && SEARCH.path.includes(node);
        const current = !solved && !fading && frame.current === node;
        return (
          <g key={node}>
            <motion.circle
              className="f-halo"
              cx={x}
              cy={y}
              initial={false}
              animate={{ r: current ? 15 : 6, opacity: current ? 0.2 : 0 }}
              transition={springs.layout}
            />
            <circle
              className={`f-vertex ${settled ? "is-settled" : distance !== undefined ? "is-found" : ""} ${onRoute ? "is-route" : ""}`}
              cx={x}
              cy={y}
              r="7"
            />
            <motion.text
              className="f-distance"
              x={x}
              y={y < 50 ? y - 14 : y + 24}
              textAnchor="middle"
              initial={false}
              animate={{ opacity: distance === undefined ? 0 : 1 }}
              transition={{ duration: 0.25 }}
            >
              {frame.distances[node] ?? ""}
            </motion.text>
          </g>
        );
      })}
    </svg>
  );
}

const MILESTONES = [
  { x: 14, y: 138, label: "learn" },
  { x: 86, y: 112, label: "build" },
  { x: 156, y: 82, label: "teach" },
  { x: 228, y: 56, label: "review" },
  { x: 300, y: 26, label: "refine" },
];

const CURVE = MILESTONES.map(({ x, y }, index) => {
  const before = MILESTONES[index - 1];
  if (!before) return `M${x} ${y}`;
  const bend = (before.x + x) / 2;
  return `C${bend} ${before.y} ${bend} ${y} ${x} ${y}`;
}).join("");

/** Each stage lifts the next one: the curve grows from milestone to milestone. */
export function LearningFigure() {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();
  const final = MILESTONES.length - 1;
  // Milestones, a pause on the finished curve, then a fade before it starts again.
  const { step } = useSequence(ref, {
    length: final + 4,
    interval: 950,
    rest: final,
  });
  const reached = Math.min(step, final);
  const fading = step === final + 3;
  const transition = step === 0 ? instant : { duration: 0.85, ease: EASE };
  const edge = MILESTONES[reached]!.x;

  return (
    <svg ref={ref} className="figure" viewBox="0 0 320 164">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <motion.rect
            x="0"
            y="0"
            height="164"
            initial={false}
            animate={{ width: edge }}
            transition={transition}
          />
        </clipPath>
      </defs>
      {[26, 56, 82, 112, 138].map((y) => (
        <path key={y} className="f-grid" d={`M14 ${y}H306`} />
      ))}
      <motion.g
        initial={false}
        animate={{ opacity: fading ? 0 : 1 }}
        transition={{ duration: 0.5 }}
      >
        <g clipPath={`url(#${id}-clip)`}>
          <path
            d={`${CURVE}L300 152L14 152Z`}
            style={{ fill: `url(#${id}-fill)` }}
          />
          <path className="f-route" d={CURVE} />
        </g>
        {MILESTONES.map(({ x, y, label }, index) => {
          const on = index <= reached;
          const active = index === reached;
          return (
            <g key={label}>
              <motion.circle
                className={`f-vertex ${on ? "is-route" : ""}`}
                cx={x}
                cy={y}
                // Lights up as the curve arrives, not before.
                style={{
                  transitionDelay:
                    active && step > 0 && step <= final ? "0.6s" : "0s",
                }}
                initial={false}
                animate={{ r: active ? 8 : 5.5 }}
                transition={{
                  ...springs.snappy,
                  delay: active && step > 0 ? 0.6 : 0,
                }}
              />
              <motion.text
                className="f-milestone"
                x={index === final ? x + 6 : index === 0 ? x - 8 : x}
                y={y - 16}
                textAnchor={
                  index === final ? "end" : index === 0 ? "start" : "middle"
                }
                initial={false}
                animate={{ opacity: active ? 1 : 0, y: active ? 0 : 6 }}
                transition={{
                  duration: 0.35,
                  ease: EASE,
                  delay: active && step > 0 ? 0.35 : 0,
                }}
              >
                {label}
              </motion.text>
            </g>
          );
        })}
      </motion.g>
    </svg>
  );
}
