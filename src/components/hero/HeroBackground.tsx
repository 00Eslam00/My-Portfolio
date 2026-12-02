/** Blueprint grid with drifting light. Pure CSS, decorative only. */
export function HeroBackground() {
  return (
    <div className="hero-bg" aria-hidden="true">
      <div className="hero-bg__light hero-bg__light--accent" />
      <div className="hero-bg__light hero-bg__light--teal" />
      <div className="hero-bg__grid" />
    </div>
  );
}
