/** Brand mark: three stacked layers, the hero drawing in miniature. */
export function Monogram() {
  return (
    <svg className="monogram" viewBox="0 0 40 40" aria-hidden="true">
      <path className="monogram__layer" d="M20 5 35 13 20 21 5 13Z" />
      <path className="monogram__layer" d="M5 20l15 8 15-8" />
      <path className="monogram__layer" d="M5 27l15 8 15-8" />
    </svg>
  );
}
