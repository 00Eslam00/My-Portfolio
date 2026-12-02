export interface GraphEdge {
  a: number;
  b: number;
  weight: number;
}

export interface SearchFrame {
  /** Node settled in this frame. */
  current: number;
  settled: readonly number[];
  /** Best known distance per node; undefined while undiscovered. */
  distances: readonly (number | undefined)[];
}

/** Dijkstra's algorithm, recording one frame per settled node until the target is reached. */
export function searchFrames(nodeCount: number, edges: readonly GraphEdge[], start: number, target: number) {
  const distances: (number | undefined)[] = Array.from({ length: nodeCount });
  const previous: (number | undefined)[] = Array.from({ length: nodeCount });
  const settled: number[] = [];
  const frames: SearchFrame[] = [];
  distances[start] = 0;

  while (!settled.includes(target)) {
    let current: number | undefined;
    distances.forEach((distance, node) => {
      if (distance === undefined || settled.includes(node)) return;
      if (current === undefined || distance < distances[current]!) current = node;
    });
    if (current === undefined) break;

    settled.push(current);
    for (const { a, b, weight } of edges) {
      const neighbour = a === current ? b : b === current ? a : undefined;
      if (neighbour === undefined || settled.includes(neighbour)) continue;
      const candidate = distances[current]! + weight;
      const known = distances[neighbour];
      if (known === undefined || candidate < known) {
        distances[neighbour] = candidate;
        previous[neighbour] = current;
      }
    }
    frames.push({ current, settled: [...settled], distances: [...distances] });
  }

  const path: number[] = [];
  for (let node: number | undefined = target; node !== undefined; node = previous[node]) path.unshift(node);
  return { frames, path };
}
