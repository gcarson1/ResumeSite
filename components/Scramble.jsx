// Cycles through words with a quick "decoding" scramble between them.
// Visual only: callers provide the accessible text separately.
import { useEffect, useState } from "react";

const CHARS = "abcdefghijklmnopqrstuvwxyz<>/_#*+=";

export default function Scramble({ words, hold = 2600, className }) {
  const [text, setText] = useState(words[0]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index = 0;
    let frame = 0;
    let timer = 0;

    const next = () => {
      const from = words[index];
      index = (index + 1) % words.length;
      const to = words[index];
      if (reduce) {
        setText(to);
        timer = window.setTimeout(next, hold);
        return;
      }
      const len = Math.max(from.length, to.length);
      const start = performance.now();
      const duration = 650;
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const settled = Math.floor(progress * len);
        let out = "";
        for (let i = 0; i < len; i++) {
          if (i < settled) out += to[i] ?? "";
          else if (to[i] === " " || (i >= to.length && progress > 0.5)) out += to[i] ?? "";
          else out += CHARS[(Math.random() * CHARS.length) | 0];
        }
        setText(out);
        if (progress < 1) frame = requestAnimationFrame(tick);
        else timer = window.setTimeout(next, hold);
      };
      frame = requestAnimationFrame(tick);
    };

    timer = window.setTimeout(next, hold);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [words, hold]);

  return (
    <span className={className} aria-hidden="true">
      {text}
    </span>
  );
}
