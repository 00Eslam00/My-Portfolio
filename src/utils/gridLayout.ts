import type { Project } from "@/types/project";

export type Span = 5 | 7 | 12;

/**
 * Editorial distribution on a 12-column grid. Rows hold two sheets and alternate 7/5 and 5/7, a
 * featured project takes the larger cell of its row, and a sheet left over spans the full width.
 */
export function assignSpans(projects: readonly Project[]): Span[] {
  const spans: Span[] = [];

  for (let index = 0; index < projects.length; index += 2) {
    const first = projects[index];
    const second = projects[index + 1];
    if (!second) {
      spans.push(12);
      break;
    }
    let firstIsLarge = (index / 2) % 2 === 0;
    if (Boolean(first?.featured) !== Boolean(second.featured)) {
      firstIsLarge = Boolean(first?.featured);
    }
    spans.push(...((firstIsLarge ? [7, 5] : [5, 7]) as Span[]));
  }

  return spans;
}
