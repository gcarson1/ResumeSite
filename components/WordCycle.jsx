// Cycles through words with a short fade between them.
// Visual only: callers provide the accessible text separately.
import { useEffect, useState } from "react";

const FADE_MS = 350;

export default function WordCycle({ words, hold = 2800, className = "" }) {
  const [index, setIndex] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let swap = 0;
    const timer = window.setInterval(() => {
      if (reduce) {
        setIndex((i) => (i + 1) % words.length);
        return;
      }
      setOut(true);
      swap = window.setTimeout(() => {
        setIndex((i) => (i + 1) % words.length);
        setOut(false);
      }, FADE_MS);
    }, hold);
    return () => {
      clearInterval(timer);
      clearTimeout(swap);
    };
  }, [words, hold]);

  return (
    <span className={`${className}${out ? " is-out" : ""}`} aria-hidden="true">
      {words[index]}
    </span>
  );
}
