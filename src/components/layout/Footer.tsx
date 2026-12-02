import { profile } from "@/data/profile";
import { Monogram } from "./Monogram";
import "./layout.css";

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer__row">
        <p className="footer__name">
          <Monogram />© {new Date().getFullYear()} {profile.name}
        </p>
        <a className="draw-link" href="#home">
          Back to top
        </a>
      </div>
    </footer>
  );
}
