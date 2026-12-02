import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { drawPath, rise, stagger } from "@/animations/variants";
import { useSvgPlayback } from "@/hooks/useSvgPlayback";
import type { ArchitectureDiagram as Diagram, DiagramNode } from "@/types/project";
import "./architecture-diagram.css";

const CELL = { width: 206, height: 104 };
const NODE = { width: 148, height: 60 };
const PAD = 14;

const left = (node: DiagramNode) => PAD + node.col * CELL.width;
const top = (node: DiagramNode) => PAD + node.row * CELL.height;

/** A curve between the facing sides of two nodes. */
function edgePath(from: DiagramNode, to: DiagramNode) {
  const fromY = top(from) + NODE.height / 2;
  const toY = top(to) + NODE.height / 2;

  if (Math.abs(from.col - to.col) < 0.5) {
    const down = to.row > from.row;
    const x1 = left(from) + NODE.width / 2;
    const x2 = left(to) + NODE.width / 2;
    const y1 = top(from) + (down ? NODE.height : 0);
    const y2 = top(to) + (down ? 0 : NODE.height);
    const bend = (y1 + y2) / 2;
    return `M${x1} ${y1}C${x1} ${bend} ${x2} ${bend} ${x2} ${y2}`;
  }

  const forwards = to.col > from.col;
  const x1 = left(from) + (forwards ? NODE.width : 0);
  const x2 = left(to) + (forwards ? 0 : NODE.width);
  const bend = (x1 + x2) / 2;
  return `M${x1} ${fromY}C${bend} ${fromY} ${bend} ${toY} ${x2} ${toY}`;
}

function NodeShape({ kind }: { kind: DiagramNode["kind"] }) {
  const { width: w, height: h } = NODE;
  switch (kind) {
    case "store":
      return (
        <>
          <path className="shape" d={`M0 9V${h - 9}C0 ${h + 3} ${w} ${h + 3} ${w} ${h - 9}V9`} />
          <ellipse className="shape" cx={w / 2} cy="9" rx={w / 2} ry="9" />
        </>
      );
    case "queue":
      return (
        <>
          <rect className="shape" width={w} height={h} rx="4" />
          <path className="detail" d={`M${w - 10} 0V${h}M${w - 18} 0V${h}M${w - 26} 0V${h}`} />
        </>
      );
    default:
      return <rect className="shape" width={w} height={h} rx={kind === "client" ? h / 2 : 6} />;
  }
}

export function ArchitectureDiagram({ diagram, title }: { diagram: Diagram; title: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const [focus, setFocus] = useState<string | null>(null);
  useSvgPlayback(svg);

  const byId = new Map(diagram.nodes.map((node) => [node.id, node]));
  const edges = diagram.edges.flatMap((edge) => {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    return from && to ? [{ ...edge, path: edgePath(from, to), names: [from.label, to.label] }] : [];
  });
  const width = PAD * 2 + Math.max(...diagram.nodes.map((n) => n.col)) * CELL.width + NODE.width;
  const height = PAD * 2 + Math.max(...diagram.nodes.map((n) => n.row)) * CELL.height + NODE.height;

  const related = (id: string) =>
    focus === null ||
    focus === id ||
    edges.some((e) => (e.from === focus && e.to === id) || (e.to === focus && e.from === id));

  return (
    <figure className="diagram">
      <div className="diagram__scroll" tabIndex={0} role="group" aria-label={`Architecture of ${title}, scrollable`}>
        <motion.svg
          ref={svg}
          className="diagram__svg"
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
          variants={stagger(0.06)}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.3 }}
          onPointerLeave={() => setFocus(null)}
        >
          {edges.map((edge, index) => {
            const active = focus !== null && (edge.from === focus || edge.to === focus);
            return (
              <g
                key={`${edge.from}-${edge.to}`}
                className={`edge ${edge.dashed ? "is-dashed" : ""} ${active ? "is-active" : ""}`}
                style={{ opacity: focus === null || active ? 1 : 0.2 }}
              >
                {edge.dashed ? (
                  <motion.path d={edge.path} variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }} />
                ) : (
                  <motion.path d={edge.path} variants={drawPath} />
                )}
                <circle className="edge__dot" r="3.5">
                  <animateMotion
                    dur="3.4s"
                    begin={`${-index * 0.85}s`}
                    repeatCount="indefinite"
                    path={edge.path}
                  />
                </circle>
              </g>
            );
          })}

          {diagram.nodes.map((node) => (
            <g key={node.id} transform={`translate(${left(node)} ${top(node)})`}>
              <motion.g
                className={`node node--${node.kind}`}
                variants={rise}
                onPointerEnter={() => setFocus(node.id)}
              >
                <g className="node__body" style={{ opacity: related(node.id) ? 1 : 0.28 }}>
                  <NodeShape kind={node.kind} />
                  <text
                    className="node__label"
                    x={node.kind === "queue" ? (NODE.width - 26) / 2 : NODE.width / 2}
                    y={(node.note ? 27 : 35) + (node.kind === "store" ? 6 : 0)}
                    textAnchor="middle"
                  >
                    {node.label}
                  </text>
                  {node.note && (
                    <text
                      className="node__note"
                      x={node.kind === "queue" ? (NODE.width - 26) / 2 : NODE.width / 2}
                      y={44 + (node.kind === "store" ? 5 : 0)}
                      textAnchor="middle"
                    >
                      {node.note}
                    </text>
                  )}
                </g>
              </motion.g>
            </g>
          ))}
        </motion.svg>
      </div>
      {diagram.caption && <figcaption>{diagram.caption}</figcaption>}
      <ul className="sr-only">
        {edges.map((edge) => (
          <li key={`${edge.from}-${edge.to}`}>
            {`${edge.names[0]} connects to ${edge.names[1]}${edge.dashed ? " (asynchronous or planned)" : ""}`}
          </li>
        ))}
      </ul>
    </figure>
  );
}
