import type { MotionValue } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { useFinePointer, useReducedMotionPreference } from "@/hooks/useMediaQuery";
import { boxFaces, flatCircle, gridPath, height, project, tracePath } from "@/utils/iso";
import "./architecture-visual.css";

/**
 * The site's signature drawing: a Clean Architecture stack, exploded into its four layers.
 * Commands travel down through the domain; queries read the store directly and skip it (CQRS).
 *
 * One requestAnimationFrame loop positions layers, connectors and packets through refs, so React
 * never re-renders while it runs. The loop stops when the drawing is off screen or the tab is hidden.
 */

const VIEW = { width: 760, height: 780, cx: 418, cy: 412 };
const HALF = 5;
const GAP = 148;
const SLAB = 0.28;

const COMMAND = { x: -1.7, y: 1.7 };
const QUERY = { x: 1.7, y: -1.7 };

const LAYERS = [
  { id: "api", title: "API", note: "REST, SignalR, JWT" },
  { id: "application", title: "Application", note: "commands, queries" },
  { id: "domain", title: "Domain", note: "rules, aggregates" },
  { id: "infrastructure", title: "Infrastructure", note: "storage, search" },
] as const;

/** A fixed point above a layer, in drawing units. Layer -1 is the world outside the API. */
interface Anchor {
  layer: number;
  x: number;
  y: number;
  z: number;
}

const at = (layer: number, spot: { x: number; y: number }, z: number): Anchor => ({
  layer,
  ...spot,
  z,
});

const COMMAND_ROUTE: Anchor[] = [
  at(-1, COMMAND, 0),
  at(0, COMMAND, 1.4),
  at(1, COMMAND, 1.2),
  at(2, COMMAND, 1.7),
  at(3, COMMAND, 1.5),
];

const QUERY_ROUTE: Anchor[] = [
  at(3, QUERY, 1.5),
  at(1, QUERY, 1.2),
  at(0, QUERY, 1.4),
  at(-1, QUERY, 0),
];

/** Connectors grouped by the layer they are drawn behind, so upper layers overlap them. */
const CONNECTORS: { from: Anchor; to: Anchor; behind: number }[] = [
  { from: COMMAND_ROUTE[3]!, to: COMMAND_ROUTE[4]!, behind: 2 },
  { from: QUERY_ROUTE[1]!, to: QUERY_ROUTE[0]!, behind: 2 },
  { from: COMMAND_ROUTE[2]!, to: COMMAND_ROUTE[3]!, behind: 1 },
  { from: COMMAND_ROUTE[1]!, to: COMMAND_ROUTE[2]!, behind: 0 },
  { from: QUERY_ROUTE[2]!, to: QUERY_ROUTE[1]!, behind: 0 },
  { from: COMMAND_ROUTE[0]!, to: COMMAND_ROUTE[1]!, behind: -1 },
  { from: QUERY_ROUTE[3]!, to: QUERY_ROUTE[2]!, behind: -1 },
];

const PACKETS = [
  { route: COMMAND_ROUTE, offset: 0, tone: "command" },
  { route: COMMAND_ROUTE, offset: 0.36, tone: "command" },
  { route: COMMAND_ROUTE, offset: 0.7, tone: "command" },
  { route: QUERY_ROUTE, offset: 0.12, tone: "query" },
  { route: QUERY_ROUTE, offset: 0.46, tone: "query" },
  { route: QUERY_ROUTE, offset: 0.8, tone: "query" },
] as const;

const LANGUAGES = [
  { label: "C#", angle: -58 },
  { label: "TypeScript", angle: -24 },
  { label: "SQL", angle: 12 },
  { label: "Python", angle: 44 },
];

const ORBIT = { rx: 314, ry: 246 };

function Box(props: { x: number; y: number; w: number; d: number; h: number; tone?: string }) {
  const faces = boxFaces(props.x - props.w / 2, props.y - props.d / 2, props.w, props.d, props.h);
  return (
    <g className={`arch-solid ${props.tone ?? ""}`}>
      <polygon className="face-left" points={faces.left} />
      <polygon className="face-right" points={faces.right} />
      <polygon className="face-top" points={faces.top} />
    </g>
  );
}

function Cylinder(props: { x: number; y: number; r: number; h: number; tone?: string }) {
  const [cx, cy] = project(props.x, props.y);
  const { rx, ry } = flatCircle(props.r);
  const h = height(props.h);
  const band = (offset: number) => (
    <path
      className="cyl-band"
      d={`M${cx - rx},${cy - offset}A${rx},${ry} 0 0 0 ${cx + rx},${cy - offset}`}
    />
  );
  return (
    <g className={`arch-solid ${props.tone ?? ""}`}>
      <path
        className="face-right"
        d={`M${cx - rx},${cy}V${cy - h}H${cx + rx}V${cy}A${rx},${ry} 0 0 1 ${cx - rx},${cy}Z`}
      />
      <ellipse className="face-top" cx={cx} cy={cy - h} rx={rx} ry={ry} />
      {band(h * 0.34)}
      {band(h * 0.68)}
    </g>
  );
}

function NodeLabel(props: { x: number; y: number; dy: number; children: string }) {
  const [x, y] = project(props.x, props.y);
  return (
    <text className="arch-node-label" x={x} y={y + props.dy} textAnchor="middle">
      {props.children}
    </text>
  );
}

function Plane({ trace, children }: { trace?: string; children: ReactNode }) {
  const slab = boxFaces(-HALF, -HALF, HALF * 2, HALF * 2, SLAB, -SLAB);
  return (
    <>
      <polygon className="plane-side" points={slab.left} />
      <polygon className="plane-side" points={slab.right} />
      <polygon className="plane-top" points={slab.top} />
      <path className="plane-grid" d={gridPath(HALF, 1)} />
      {trace && <path className="plane-trace" d={trace} />}
      {children}
    </>
  );
}

const LAYER_CONTENT: ReactNode[] = [
  <Plane
    key="api"
    trace={tracePath([
      [COMMAND.x, COMMAND.y],
      [3, 3],
      [QUERY.x, QUERY.y],
    ])}
  >
    <Box x={QUERY.x} y={QUERY.y} w={2} d={2} h={1.1} tone="is-teal" />
    <Box x={COMMAND.x} y={COMMAND.y} w={2} d={2} h={1.1} tone="is-accent" />
    <Box x={3} y={3} w={1.2} d={1.2} h={0.55} />
    <NodeLabel x={COMMAND.x} y={COMMAND.y} dy={42}>
      REST
    </NodeLabel>
    <NodeLabel x={QUERY.x} y={QUERY.y} dy={42}>
      SignalR
    </NodeLabel>
    <NodeLabel x={3} y={3} dy={30}>
      Auth
    </NodeLabel>
  </Plane>,
  <Plane
    key="application"
    trace={tracePath([
      [COMMAND.x, COMMAND.y],
      [QUERY.x, COMMAND.y],
      [QUERY.x, QUERY.y],
    ])}
  >
    <Box x={QUERY.x} y={QUERY.y} w={2.6} d={1.5} h={0.8} />
    <Box x={COMMAND.x} y={COMMAND.y} w={2.6} d={1.5} h={0.8} />
    <NodeLabel x={COMMAND.x} y={COMMAND.y} dy={38}>
      Commands
    </NodeLabel>
    <NodeLabel x={QUERY.x} y={QUERY.y} dy={38}>
      Queries
    </NodeLabel>
  </Plane>,
  <Plane key="domain">
    {/* The query path passes through without touching the domain model. */}
    <ellipse
      className="plane-hole"
      cx={project(QUERY.x, QUERY.y)[0]}
      cy={project(QUERY.x, QUERY.y)[1]}
      {...flatCircle(0.55)}
    />
    <Box x={COMMAND.x} y={COMMAND.y} w={3} d={3} h={0.5} tone="is-accent" />
    <g transform={`translate(0 ${-height(0.5)})`}>
      <Box x={COMMAND.x} y={COMMAND.y} w={1.8} d={1.8} h={0.9} tone="is-accent" />
    </g>
    <NodeLabel x={COMMAND.x} y={COMMAND.y} dy={50}>
      Aggregate
    </NodeLabel>
  </Plane>,
  <Plane
    key="infrastructure"
    trace={tracePath([
      [COMMAND.x, COMMAND.y],
      [3, 3],
      [QUERY.x, QUERY.y],
    ])}
  >
    <Cylinder x={QUERY.x} y={QUERY.y} r={1.05} h={1.3} tone="is-teal" />
    <Cylinder x={COMMAND.x} y={COMMAND.y} r={1.05} h={1.3} tone="is-accent" />
    <Cylinder x={3} y={3} r={0.8} h={0.8} />
    <NodeLabel x={COMMAND.x} y={COMMAND.y} dy={36}>
      SQL Server
    </NodeLabel>
    <NodeLabel x={QUERY.x} y={QUERY.y} dy={36}>
      MongoDB
    </NodeLabel>
    <NodeLabel x={3} y={3} dy={32}>
      Redis
    </NodeLabel>
  </Plane>,
];

interface ArchitectureVisualProps {
  /** 1 is fully exploded, 0 is assembled. */
  spread: MotionValue<number>;
  /** Hides labels and orbit, for use as a background drawing. */
  bare?: boolean;
  className?: string;
}

export function ArchitectureVisual({ spread, bare = false, className }: ArchitectureVisualProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const layerRefs = useRef<(SVGGElement | null)[]>([]);
  const connectorRefs = useRef<(SVGLineElement | null)[]>([]);
  const packetRefs = useRef<(SVGCircleElement | null)[]>([]);
  const languageRefs = useRef<(SVGGElement | null)[]>([]);
  const satelliteRef = useRef<SVGCircleElement>(null);
  const finePointer = useFinePointer();
  const reduced = useReducedMotionPreference();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const target = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    const offsets: { x: number; y: number }[] = LAYERS.map(() => ({ x: 0, y: 0 }));
    let frame = 0;
    let onScreen = false;
    let clock = 0;
    let previous = 0;

    const locate = ({ layer, x, y, z }: Anchor): [number, number] => {
      const [px, py] = project(x, y, z);
      const offset = offsets[Math.max(layer, 0)]!;
      return [px + offset.x, py + offset.y - (layer < 0 ? 118 : 0)];
    };

    const draw = () => {
      const open = spread.get();
      const gap = GAP * (0.2 + 0.8 * open);

      offsets.forEach((offset, index) => {
        const depth = 1.1 - index * 0.55;
        const bob = reduced ? 0 : Math.sin(clock * 0.55 + index * 0.9) * 4 * open;
        offset.x = pointer.x * depth * 12;
        offset.y = (index - 1.5) * gap + bob + pointer.y * depth * 7;
        layerRefs.current[index]?.setAttribute(
          "transform",
          `translate(${offset.x.toFixed(2)} ${offset.y.toFixed(2)})`,
        );
      });

      CONNECTORS.forEach((connector, index) => {
        const line = connectorRefs.current[index];
        if (!line) return;
        const [x1, y1] = locate(connector.from);
        const [x2, y2] = locate(connector.to);
        line.setAttribute("x1", x1.toFixed(1));
        line.setAttribute("y1", y1.toFixed(1));
        line.setAttribute("x2", x2.toFixed(1));
        line.setAttribute("y2", y2.toFixed(1));
        line.style.opacity = String(Math.min(1, open * 1.4));
      });

      PACKETS.forEach((packet, index) => {
        const circle = packetRefs.current[index];
        if (!circle) return;
        const legs = packet.route.length - 1;
        const position = ((clock * 0.085 + packet.offset) % 1) * legs;
        const leg = Math.min(Math.floor(position), legs - 1);
        const raw = position - leg;
        // Ease within each leg, so a packet rests briefly at every node.
        const eased = raw * raw * (3 - 2 * raw);
        const [x1, y1] = locate(packet.route[leg]!);
        const [x2, y2] = locate(packet.route[leg + 1]!);
        circle.setAttribute("cx", (x1 + (x2 - x1) * eased).toFixed(1));
        circle.setAttribute("cy", (y1 + (y2 - y1) * eased).toFixed(1));
        const ends = Math.min(position, legs - position) * 4;
        circle.style.opacity = String(Math.max(0, Math.min(1, ends)) * Math.min(1, open * 1.4));
      });

      LANGUAGES.forEach((language, index) => {
        const radians = (language.angle * Math.PI) / 180;
        const float = reduced ? 0 : Math.sin(clock * 0.7 + index * 1.7) * 5;
        languageRefs.current[index]?.setAttribute(
          "transform",
          `translate(${(Math.cos(radians) * ORBIT.rx + pointer.x * 16).toFixed(1)} ${(
            Math.sin(radians) * ORBIT.ry +
            float +
            pointer.y * 10
          ).toFixed(1)})`,
        );
      });

      const turn = clock * 0.16;
      satelliteRef.current?.setAttribute("cx", (Math.cos(turn) * ORBIT.rx).toFixed(1));
      satelliteRef.current?.setAttribute("cy", (Math.sin(turn) * ORBIT.ry).toFixed(1));
    };

    const tick = (now: number) => {
      const delta = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
      previous = now;
      clock += delta;
      pointer.x += (target.x - pointer.x) * Math.min(1, delta * 4);
      pointer.y += (target.y - pointer.y) * Math.min(1, delta * 4);
      draw();
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (onScreen && !document.hidden && !reduced) frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? false;
      sync();
    });
    observer.observe(svg);
    document.addEventListener("visibilitychange", sync);

    const onPointerMove = (event: PointerEvent) => {
      target.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    if (finePointer && !reduced) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    // Without the loop, the drawing still has to follow `spread`.
    clock = 1.6;
    draw();
    const stopFollowing = spread.on("change", () => {
      if (reduced) draw();
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onPointerMove);
      stopFollowing();
    };
  }, [spread, finePointer, reduced]);

  const connectorsBehind = (layer: number) =>
    CONNECTORS.map((connector, index) =>
      connector.behind === layer ? (
        <line
          key={index}
          ref={(node) => {
            connectorRefs.current[index] = node;
          }}
          className="arch-connector"
        />
      ) : null,
    );

  const [leftEdge] = project(-HALF, HALF);
  const [rightEdge] = project(HALF, -HALF);

  return (
    <svg
      ref={svgRef}
      className={`arch-visual ${bare ? "is-bare" : ""} ${className ?? ""}`}
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      role={bare ? undefined : "img"}
      aria-hidden={bare || undefined}
      aria-label={
        bare
          ? undefined
          : "Exploded drawing of a layered backend: API, application, domain and infrastructure, with commands passing through the domain and queries reading the store directly"
      }
    >
      <g transform={`translate(${VIEW.cx} ${VIEW.cy})`}>
        {!bare && (
          <g className="arch-orbit">
            <ellipse rx={ORBIT.rx} ry={ORBIT.ry} />
            <circle ref={satelliteRef} r="4" />
          </g>
        )}

        {[3, 2, 1, 0].map((index) => {
          const layer = LAYERS[index]!;
          return (
            <g key={layer.id}>
              <g
                ref={(node) => {
                  layerRefs.current[index] = node;
                }}
              >
                <g className="arch-layer" style={{ animationDelay: `${0.2 + (3 - index) * 0.1}s` }}>
                  {LAYER_CONTENT[index]}
                  {!bare && (
                    <g className="arch-callout">
                      <path d={`M${leftEdge - 6},0H${leftEdge - 62}`} />
                      <circle cx={leftEdge - 6} cy="0" r="2.5" />
                      <text x={leftEdge - 70} y="-2" textAnchor="end" className="arch-callout-title">
                        {layer.title}
                      </text>
                      <text x={leftEdge - 70} y="15" textAnchor="end" className="arch-callout-note">
                        {layer.note}
                      </text>
                      <text x={rightEdge + 12} y="4" className="arch-callout-note">
                        {`z ${3 - index}`}
                      </text>
                    </g>
                  )}
                </g>
              </g>
              {connectorsBehind(index - 1)}
            </g>
          );
        })}

        {PACKETS.map((packet, index) => (
          <circle
            key={index}
            ref={(node) => {
              packetRefs.current[index] = node;
            }}
            className={`arch-packet is-${packet.tone}`}
            r="4.5"
          />
        ))}

        {!bare &&
          LANGUAGES.map((language, index) => (
            <g
              key={language.label}
              ref={(node) => {
                languageRefs.current[index] = node;
              }}
              className="arch-language"
            >
              <rect
                x={-language.label.length * 4.2 - 11}
                y="-14"
                width={language.label.length * 8.4 + 22}
                height="28"
                rx="6"
              />
              <text textAnchor="middle" y="4.5">
                {language.label}
              </text>
            </g>
          ))}
      </g>
    </svg>
  );
}
