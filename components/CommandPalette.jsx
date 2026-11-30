// ⌘K / Ctrl+K palette. Doubles as the mobile menu.
import { useEffect, useMemo, useState } from "react";
import Modal from "./Modal";
import { PROFILE, PROJECTS } from "../lib/site";
import { ArrowUpRight, Copy, FileText, GitHub, Hash, LinkedIn, Search } from "./Icons";

export const SECTIONS = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

function buildCommands({ onCopyEmail, onOpenProject }) {
  // A hash change honors CSS scroll-behavior (incl. reduced motion) and moves the Tab start point.
  const go = (id) => () => {
    window.location.hash = id;
  };
  const open = (url) => () => window.open(url, "_blank", "noopener,noreferrer");
  return [
    ...SECTIONS.map((s) => ({ id: `s-${s.id}`, group: "Go to", label: s.label, icon: Hash, run: go(s.id) })),
    {
      id: "blog",
      group: "Go to",
      label: "Blog",
      icon: FileText,
      run: () => {
        window.location.href = "/blog";
      },
    },
    ...PROJECTS.map((p) => ({
      id: `p-${p.id}`,
      group: "Projects",
      label: p.title,
      icon: ArrowUpRight,
      run: () => onOpenProject(p.id),
    })),
    { id: "copy", group: "Contact", label: "Copy email address", icon: Copy, run: onCopyEmail },
    { id: "gh", group: "Contact", label: "Open GitHub", icon: GitHub, run: open(PROFILE.github) },
    { id: "li", group: "Contact", label: "Open LinkedIn", icon: LinkedIn, run: open(PROFILE.linkedin) },
    { id: "cv", group: "Contact", label: "Open resume (PDF)", icon: FileText, run: open(PROFILE.resume) },
  ];
}

export default function CommandPalette({ open, onClose, onCopyEmail, onOpenProject }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const commands = useMemo(
    () => buildCommands({ onCopyEmail, onOpenProject }),
    [onCopyEmail, onOpenProject]
  );
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? commands.filter((c) => `${c.group} ${c.label}`.toLowerCase().includes(q)) : commands;
  }, [commands, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);
  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    document.getElementById(`cmd-${results[active]?.id}`)?.scrollIntoView({ block: "nearest" });
  }, [active, results]);

  const runAt = (i) => {
    const cmd = results[i];
    if (!cmd) return;
    onClose();
    // Let the dialog close and restore focus before acting.
    setTimeout(cmd.run, 0);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      runAt(active);
    }
  };

  let lastGroup = null;

  return (
    <Modal isOpen={open} onClose={onClose} ariaLabel="Command menu" className="palette">
      <div className="palette-search">
        <Search />
        <input
          data-autofocus
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
          aria-label="Search sections, projects and links"
          placeholder="Search or jump to…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck="false"
        />
        <kbd>esc</kbd>
      </div>
      <p className="palette-empty" role="status">
        {results.length === 0 ? `Nothing matches “${query}”.` : ""}
      </p>
      <ul id="palette-list" role="listbox" className="palette-list" aria-label="Results">
        {results.map((c, i) => {
          const header = c.group !== lastGroup ? c.group : null;
          lastGroup = c.group;
          const Icon = c.icon;
          return (
            <li key={c.id} role="presentation">
              {header && (
                <div className="palette-group" aria-hidden="true">
                  {header}
                </div>
              )}
              <div
                id={`cmd-${c.id}`}
                role="option"
                aria-selected={i === active}
                className="palette-item"
                onMouseMove={() => setActive(i)}
                onClick={() => runAt(i)}
              >
                <Icon />
                <span>{c.label}</span>
                <span className="palette-enter" aria-hidden="true">
                  ↵
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
