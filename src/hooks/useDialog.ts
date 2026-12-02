import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Open dialogs, topmost last. Only the topmost one reacts to keys. */
const stack: symbol[] = [];

/**
 * Modal behaviour for a dialog element: initial focus, focus trap and Escape.
 * Nested dialogs (the image viewer above the project window) are handled by the stack.
 * Pass `active: false` while the dialog is animating out.
 */
export function useDialog(
  ref: RefObject<HTMLElement | null>,
  onEscape: () => void,
  active = true,
) {
  const escape = useRef(onEscape);
  useEffect(() => {
    escape.current = onEscape;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !active) return;
    const token = Symbol("dialog");
    stack.push(token);

    if (!dialog.contains(document.activeElement)) dialog.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (stack.at(-1) !== token) return;

      if (event.key === "Escape") {
        event.preventDefault();
        escape.current();
        return;
      }
      if (event.key !== "Tab") return;

      const items = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (item) => item.getClientRects().length > 0,
      );
      const first = items[0];
      const last = items.at(-1);
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      const current = document.activeElement;
      const outside = !dialog.contains(current);
      if (event.shiftKey && (current === first || current === dialog || outside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (current === last || outside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const index = stack.indexOf(token);
      if (index >= 0) stack.splice(index, 1);
    };
  }, [ref, active]);
}
