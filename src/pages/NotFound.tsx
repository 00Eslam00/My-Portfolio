import { useEffect } from "react";
import { Link } from "react-router";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import "./not-found.css";

export function NotFound() {
  useDocumentMeta("Page not found");
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.append(robots);
    return () => robots.remove();
  }, []);

  return (
    <main className="not-found shell">
      <h1>There is nothing at this address.</h1>
      <p>The project may have been renamed or removed. Everything current is on the home page.</p>
      <Link className="btn btn--primary" to="/">
        Go to the home page
      </Link>
    </main>
  );
}
