"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Command } from "cmdk";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  CornerDownLeft,
  Flag,
  Github,
  House,
  Linkedin,
  Mail,
  Terminal,
  Timer,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface CommandPaletteProps {
  navigate: (page: string) => void;
  close: () => void;
}

export default function CommandPalette({
  navigate,
  close,
}: CommandPaletteProps) {
  const {
    t: { console: copy, header },
  } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);
  const [output, setOutput] = useState("");

  useLayoutEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    input.current?.focus();
    return () => {
      request.current?.abort();
      panel.close();
    };
  }, []);

  function resetOutput() {
    request.current?.abort();
    setOutput("");
  }

  function showTimings() {
    resetOutput();
    const entries = performance.getEntriesByType("navigation");
    console.table(entries.map((entry) => entry.toJSON()));
    const timing = entries[0];
    setOutput(
      timing
        ? `${copy.timings} · ${Math.round(timing.duration)} ms`
        : copy.unavailable,
    );
  }

  async function showStatus() {
    resetOutput();
    const controller = new AbortController();
    request.current = controller;
    setOutput(copy.checking);
    try {
      const response = await fetch("/api/status", {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error();
      const status = await response.json();
      if (controller.signal.aborted) return;
      console.table(status);
      setOutput(
        [
          copy.status,
          status.status,
          status.environment,
          status.region,
          status.commitSha,
        ]
          .filter(Boolean)
          .join(" · "),
      );
    } catch {
      if (!controller.signal.aborted) setOutput(copy.unavailable);
    }
  }

  function go(page: string) {
    close();
    navigate(page);
  }

  function visit(url: string) {
    window.open(url, "_blank", "noopener,noreferrer");
    close();
  }

  return (
    <dialog
      className="devops-console"
      ref={dialog}
      aria-labelledby="console-title"
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <header>
        <span className="stripes" aria-hidden />
        <h2 id="console-title">{copy.title}</h2>
        <button aria-label={copy.close} onClick={close}>
          <X size={20} />
        </button>
      </header>
      <Command label={copy.search} loop>
        <div className="command-input">
          <Terminal size={20} aria-hidden />
          <Command.Input
            ref={input}
            placeholder={copy.search}
            onValueChange={resetOutput}
          />
        </div>
        <Command.List label={copy.title}>
          <Command.Empty>{copy.empty}</Command.Empty>
          <Command.Group heading={copy.navigation}>
            <Item
              icon={House}
              label={header.home}
              command="goto home"
              run={() => go("home")}
            />
            <Item
              icon={Briefcase}
              label={header.projects}
              command="goto projects"
              run={() => go("projects")}
            />
            <Item
              icon={Flag}
              label={header.skillsTrack}
              command="goto skills-track"
              aliases={["f1", "racetrack"]}
              run={() => go("skills")}
            />
            <Item
              icon={Mail}
              label={header.contact}
              command="goto contact"
              aliases={["deploy contact-form"]}
              run={() => go("contact")}
            />
          </Command.Group>
          <Command.Group heading={copy.system}>
            <Item
              icon={Timer}
              label={copy.timings}
              command="show navigation-timings"
              aliases={["logs"]}
              run={showTimings}
            />
            <Item
              icon={Activity}
              label={copy.status}
              command="systemctl status"
              run={showStatus}
            />
          </Command.Group>
          <Command.Group heading={copy.links}>
            <Item
              icon={Github}
              label="GitHub"
              command="open github"
              external
              run={() => visit("https://github.com/iamtlcs")}
            />
            <Item
              icon={Linkedin}
              label="LinkedIn"
              command="open linkedin"
              external
              run={() => visit("https://linkedin.com/in/iamtlcs")}
            />
          </Command.Group>
        </Command.List>
        <footer>
          <output>{output}</output>
          {!output && (
            <>
              <span>
                <ArrowUp />
                <ArrowDown />
                {copy.move}
              </span>
              <span>
                <CornerDownLeft />
                {copy.run}
              </span>
              <span>
                <kbd>Esc</kbd>
                {copy.close}
              </span>
            </>
          )}
        </footer>
      </Command>
    </dialog>
  );
}

function Item({
  icon: Icon,
  label,
  command,
  aliases = [],
  external,
  run,
}: {
  icon: LucideIcon;
  label: string;
  command: string;
  aliases?: string[];
  external?: boolean;
  run: () => void;
}) {
  return (
    <Command.Item value={command} keywords={[label, ...aliases]} onSelect={run}>
      <Icon size={17} aria-hidden />
      <span>{label}</span>
      <code>{command}</code>
      {external ? (
        <ArrowUpRight size={16} aria-hidden />
      ) : (
        <CornerDownLeft size={16} aria-hidden />
      )}
    </Command.Item>
  );
}
