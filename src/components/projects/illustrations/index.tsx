import { useRef, type ReactNode } from "react";
import { useSvgPlayback } from "@/hooks/useSvgPlayback";
import type { Illustration } from "@/types/project";
import { boxFaces, gridPath, project as iso, tracePath } from "@/utils/iso";
import { createRandom } from "@/utils/random";
import "./illustrations.css";

/**
 * Cover drawings for projects that have no screenshots. They are drawings of the idea behind a
 * project, never imitations of its interface.
 */

interface DrawingProps {
  seed: string;
}

function Frame({ tone, children }: { tone: string; children: ReactNode }) {
  const ref = useRef<SVGSVGElement>(null);
  useSvgPlayback(ref);
  return (
    <svg
      ref={ref}
      className={`illustration illustration--${tone}`}
      viewBox="0 0 960 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect className="field" width="960" height="600" />
      {children}
    </svg>
  );
}

/** A looping dot along a path. */
function Runner({ path, seconds, className, begin = 0 }: { path: string; seconds: number; className: string; begin?: number }) {
  return (
    <circle className={className} r="6">
      <animateMotion dur={`${seconds}s`} begin={`${-begin}s`} repeatCount="indefinite" path={path} />
    </circle>
  );
}

/** Order saga: forward steps across a board, and the dashed path that undoes them. */
function Saga() {
  const steps = [-9.2, -4.6, 0, 4.6, 9.2];
  const names = ["order", "reserve", "authorize", "ship", "deliver"];
  const forward = tracePath([
    [-12.5, 0],
    [12.5, 0],
  ]);
  const undo = tracePath([
    [4.6, 1.2],
    [4.6, 5.6],
    [-9.2, 5.6],
    [-9.2, 1.2],
  ]);

  return (
    <Frame tone="saga">
      <g transform="translate(480 318) scale(1.04)">
        <path className="fine" d={gridPath(26, 1)} />
        <path className="strong" d={forward} />
        <path className="undo" d={undo} />
        {steps.map((x, index) => {
          const tall = index === 2 ? 2.5 : 1.4;
          const faces = boxFaces(x - 1.2, -1.2, 2.4, 2.4, tall);
          const [tx, ty] = iso(x - 1.2, -1.2, tall);
          return (
            <g key={x} className={`block ${index === 2 ? "is-key" : ""}`}>
              <polygon className="l" points={faces.left} />
              <polygon className="r" points={faces.right} />
              <polygon className="t" points={faces.top} />
              <text x={tx} y={ty - 12} textAnchor="middle">
                {names[index]}
              </text>
            </g>
          );
        })}
        <Runner className="dot" path={forward} seconds={7} />
        <Runner className="dot" path={forward} seconds={7} begin={3.5} />
        <Runner className="dot is-warm" path={undo} seconds={6} />
      </g>
    </Frame>
  );
}

/** Three separate transport networks, each inside its own boundary: tenant isolation. */
function Transit() {
  const networks = [
    {
      zone: "M60 70h330l70 70v190l-60 60H60z",
      lines: ["M100 130h140l90 90h90", "M140 350V230l100-100", "M100 290h150l80-70"],
      stops: [
        [100, 130],
        [240, 130],
        [330, 220],
        [420, 220],
        [140, 350],
        [140, 230],
        [100, 290],
        [250, 290],
      ],
    },
    {
      zone: "M500 70h400v230l-60 60H560l-60-60z",
      lines: ["M540 120h120l100 100h110", "M580 310V210l90-90h190", "M700 320l60-100"],
      stops: [
        [540, 120],
        [660, 120],
        [760, 220],
        [870, 220],
        [580, 310],
        [580, 210],
        [860, 120],
        [700, 320],
      ],
    },
    {
      zone: "M60 430h370l70-30h400v140H60z",
      lines: ["M100 490h300l60-40h200l40 40h160", "M260 490l50 30h420l40-30"],
      stops: [
        [100, 490],
        [260, 490],
        [400, 490],
        [460, 450],
        [660, 450],
        [700, 490],
        [860, 490],
        [520, 520],
      ],
    },
  ];
  return (
    <Frame tone="transit">
      {networks.map((network, index) => (
        <g key={network.zone} className={`net net-${index}`}>
          <path className="zone" d={network.zone} />
          {network.lines.map((line, order) => (
            <path key={line} className={`line line-${order}`} d={line} />
          ))}
          {network.stops.map(([x, y]) => (
            <circle key={`${x}-${y}`} className="stop" cx={x} cy={y} r="8" />
          ))}
          <Runner className="bus" path={network.lines[0]!} seconds={8 + index * 1.5} begin={index * 2} />
        </g>
      ))}
    </Frame>
  );
}

/** Eleven ranks as rising steps, and a rating that climbs through them contest by contest. */
function Ladder() {
  const ranks = Array.from({ length: 11 }, (_, index) => ({
    x: 183 + index * 54,
    top: 490 - index * 34 - index * index * 0.55,
  }));
  const ratings = [
    [205, 470],
    [259, 420],
    [313, 436],
    [367, 356],
    [421, 372],
    [475, 296],
    [529, 252],
    [583, 270],
    [637, 182],
    [691, 150],
    [745, 84],
  ] as const;
  const climb = ratings.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join("");
  return (
    <Frame tone="ladder">
      <g transform="translate(84 62) scale(0.825)">
      {ranks.map((rank, index) => (
        <g key={rank.x}>
          <rect
            className="rank"
            style={{ opacity: 0.18 + index * 0.06 }}
            x={rank.x}
            y={rank.top}
            width="44"
            height={540 - rank.top}
          />
          <line className="rank-cap" x1={rank.x} x2={rank.x + 44} y1={rank.top} y2={rank.top} />
        </g>
      ))}
      <path className="climb" d={climb} />
      {ratings.map(([x, y]) => (
        <circle key={x} className="rating" cx={x} cy={y} r="7" />
      ))}
      <Runner className="climber" path={climb} seconds={9} />
      <line className="base" x1="165" x2="795" y1="540" y2="540" />
      </g>
    </Frame>
  );
}

/** Reports as scattered points; contours close in where the evidence agrees. */
function Signal({ seed }: DrawingProps) {
  const random = createRandom(seed);
  const points = Array.from({ length: 90 }, () => ({
    x: random() * 960,
    y: random() * 600,
    r: 1.4 + random() * 2.2,
  }));
  const centres = [
    { x: 610, y: 270, rings: 9, gap: 25, key: "a" },
    { x: 260, y: 420, rings: 5, gap: 23, key: "b" },
  ];
  const contour = (cx: number, cy: number, radius: number, wobble: number) => {
    const points = Array.from({ length: 28 }, (_, index) => {
      const angle = (index / 28) * Math.PI * 2;
      const r =
        radius *
        (1 + 0.1 * Math.sin(angle * 3 + wobble) + 0.07 * Math.cos(angle * 2 - wobble * 1.6));
      return [cx + Math.cos(angle) * r * 1.2, cy + Math.sin(angle) * r] as const;
    });
    const middle = (a: readonly [number, number], b: readonly [number, number]) =>
      `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
    const start = middle(points.at(-1)!, points[0]!);
    const curves = points.map((point, index) => {
      const next = points[(index + 1) % points.length]!;
      return `Q${point[0].toFixed(1)} ${point[1].toFixed(1)} ${middle(point, next)}`;
    });
    return `M${start}${curves.join("")}Z`;
  };
  return (
    <Frame tone="signal">
      {points.map((point, index) => (
        <circle key={index} className="report" cx={point.x} cy={point.y} r={point.r} />
      ))}
      {centres.map((centre) => (
        <g key={centre.key}>
          {Array.from({ length: centre.rings }, (_, ring) => (
            <path
              key={ring}
              className="contour"
              style={{ opacity: 0.85 - (ring / centre.rings) * 0.7 }}
              d={contour(centre.x, centre.y, 20 + ring * centre.gap, 0.7 + ring * 0.14)}
            />
          ))}
          <circle className="core" cx={centre.x} cy={centre.y} r="8" />
          <circle className="pulse" cx={centre.x} cy={centre.y} r="8" />
        </g>
      ))}
      <path className="trace" d="M260 420 610 270" />
      <Runner className="dot" path="M260 420 610 270" seconds={5} />
    </Frame>
  );
}

/** Default drawing: a seeded network, different for every project slug. */
function Lattice({ seed }: DrawingProps) {
  const random = createRandom(seed);
  const columns = 9;
  const rows = 6;
  const nodes = Array.from({ length: columns * rows }, (_, index) => ({
    x: 70 + (index % columns) * 102 + (random() - 0.5) * 46,
    y: 62 + Math.floor(index / columns) * 95 + (random() - 0.5) * 42,
    r: random() > 0.78 ? 10 : 4,
  }));
  const links: string[] = [];
  nodes.forEach((node, index) => {
    const right = (index + 1) % columns === 0 ? undefined : nodes[index + 1];
    const below = nodes[index + columns];
    if (right && random() > 0.28) links.push(`M${node.x} ${node.y}L${right.x} ${right.y}`);
    if (below && random() > 0.42) links.push(`M${node.x} ${node.y}L${below.x} ${below.y}`);
  });
  const route = nodes
    .filter((_, index) => index % (columns + 1) === 0)
    .map((node, index) => `${index === 0 ? "M" : "L"}${node.x} ${node.y}`)
    .join("");
  return (
    <Frame tone="lattice">
      <path className="link" d={links.join("")} />
      <path className="route" d={route} />
      {nodes.map((node, index) => (
        <circle key={index} className={node.r > 5 ? "hub" : "node"} cx={node.x} cy={node.y} r={node.r} />
      ))}
      <Runner className="dot" path={route} seconds={8} />
    </Frame>
  );
}

const drawings: Record<Illustration, (props: DrawingProps) => ReactNode> = {
  saga: Saga,
  transit: Transit,
  ladder: Ladder,
  signal: Signal,
  lattice: Lattice,
};

export function ProjectIllustration({ name = "lattice", seed }: { name?: Illustration; seed: string }) {
  const Drawing = drawings[name];
  return <Drawing seed={seed} />;
}
