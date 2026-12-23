// The hero's arrangement view: jobs, school and projects as clips on a shared
// time axis, with a playhead. Clips turn blue while the playhead is over them.
import { useCallback, useEffect, useRef, useState } from "react";
import { TIMELINE, TIMELINE_START } from "../lib/site";

const SWEEP_MS = 9000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Months since the start of the axis. "2025-06" is the start of June; an end month counts in full.
const at = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return (y - TIMELINE_START) * 12 + (m - 1);
};

const label = (month) => {
  const m = Math.floor(month);
  return `${MONTHS[m % 12]} ${TIMELINE_START + Math.floor(m / 12)}`;
};

/** @param {{ now: string, onOpenProject: (id: string) => void }} props `now` is the build month, "YYYY-MM" */
export default function Timeline({ now, onOpenProject }) {
  const total = at(now) + 1;
  const last = total - 0.01;
  const [pos, setPos] = useState(last);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setPlaying(false);
  }, []);

  const play = useCallback(
    (from) => {
      cancelAnimationFrame(raf.current);
      setPlaying(true);
      let start = 0;
      const tick = (t) => {
        start ||= t - (from / total) * SWEEP_MS;
        const next = ((t - start) / SWEEP_MS) * total;
        if (next >= last) {
          setPos(last);
          setPlaying(false);
          return;
        }
        setPos(next);
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    },
    [last, total]
  );

  // One pass on load, then it rests on today. Reduced motion skips it; Play still works.
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) play(0);
    return () => cancelAnimationFrame(raf.current);
  }, [play]);

  const pct = (m) => `${(m / total) * 100}%`;
  const years = [];
  for (let m = 0; m < total; m += 12) years.push(m);

  return (
    <div className="tl">
      <div className="tl-bar">
        <button
          type="button"
          className="tl-play"
          aria-label={playing ? "Pause timeline" : "Play timeline"}
          onClick={() => (playing ? stop() : play(pos >= last ? 0 : pos))}
        >
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d={playing ? "M2 1h3v10H2zM7 1h3v10H7z" : "M2 1l9 5-9 5z"} fill="currentColor" />
          </svg>
          {playing ? "Pause" : "Play"}
        </button>
        <span className="tl-clock" aria-hidden="true">
          {label(pos)}
        </span>
      </div>

      <div className="tl-body">
        <div className="tl-ruler" aria-hidden="true">
          {years.map((m) => (
            <span key={m} style={{ left: pct(m) }}>
              {TIMELINE_START + m / 12}
            </span>
          ))}
        </div>
        {TIMELINE.map((lane) => (
          <div className="tl-lane" key={lane.name}>
            <h2 className="tl-name">{lane.name}</h2>
            <ul className="tl-rows">
              {lane.rows.map((clips, r) => (
                <li key={r} className="tl-row">
                  {clips.map((c) => {
                    const a = c.start ? at(c.start) : 0;
                    const b = c.end ? Math.min(total, at(c.end) + 1) : total;
                    const on = pos >= a && pos < b;
                    // Short clips can't hold their label: put it on whichever side has room.
                    const side = c.inside ? "in" : a > total / 2 ? "before" : "after";
                    const props = {
                      className: `tl-clip tl-clip--${side}${on ? " is-on" : ""}`,
                      style: { left: pct(a), width: pct(b - a) },
                      title: `${c.label}, ${c.start ? `${label(a)} to ` : "until "}${c.end ? label(b - 1) : "now"}`,
                    };
                    return c.project ? (
                      <button key={c.label} type="button" {...props} onClick={() => onOpenProject(c.project)}>
                        <span>{c.label}</span>
                      </button>
                    ) : (
                      <a key={c.label} href="#experience" {...props}>
                        <span>{c.label}</span>
                      </a>
                    );
                  })}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="tl-track" aria-hidden="true">
          {years.slice(1).map((m) => (
            <i key={m} style={{ left: pct(m) }} />
          ))}
          <b style={{ left: pct(pos) }} />
        </div>
      </div>
    </div>
  );
}
