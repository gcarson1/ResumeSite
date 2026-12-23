// components/Modal.jsx
// Accessible dialog: Escape closes, focus is trapped and restored,
// page scroll is locked and the app is hidden from screen readers.
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Modal({ isOpen, onClose, title, children, ariaLabel, className = "" }) {
  const [node, setNode] = useState(null);
  const cardRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  // Keep the latest onClose without re-running the open effect on every render.
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const el = document.createElement("div");
    el.setAttribute("data-portal", "modal-root");
    document.body.appendChild(el);
    setNode(el);
    return () => el.remove();
  }, []);

  useEffect(() => {
    if (!isOpen || !node) return;
    const lastFocused = document.activeElement;

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
      } else if (e.key === "Tab") {
        const items = cardRef.current?.querySelectorAll(FOCUSABLE);
        if (!items || items.length === 0) {
          e.preventDefault();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    const focusTimer = setTimeout(() => {
      const target = cardRef.current?.querySelector("[data-autofocus]") || cardRef.current;
      target?.focus();
    }, 0);

    const appRoot = document.getElementById("__next");
    const prevHidden = appRoot?.getAttribute("aria-hidden");
    appRoot?.setAttribute("aria-hidden", "true");
    appRoot?.setAttribute("inert", "");

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevOverflow;
      if (prevHidden == null) appRoot?.removeAttribute("aria-hidden");
      else appRoot?.setAttribute("aria-hidden", prevHidden);
      appRoot?.removeAttribute("inert");
      lastFocused?.focus?.();
    };
  }, [isOpen, node]);

  if (!node || !isOpen) return null;

  return createPortal(
    <div
      className="modal-overlay"
      // mousedown, not click: a text selection that ends outside the card must not close it
      onMouseDown={(e) => e.target === e.currentTarget && onCloseRef.current()}
    >
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        {...(title ? { "aria-labelledby": titleId } : { "aria-label": ariaLabel ?? "Dialog" })}
        tabIndex={-1}
        className={`modal-card ${className}`}
      >
        <button type="button" aria-label="Close" className="modal-close" onClick={() => onCloseRef.current()}>
          <span aria-hidden="true">×</span>
        </button>
        {title && (
          <h2 id={titleId} className="modal-title">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>,
    node
  );
}
