"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Terminal } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const CommandPalette = dynamic(() => import("./CommandPalette"), {
  ssr: false,
});

export default function CommandPaletteLauncher({
  navigate,
}: {
  navigate: (page: string) => void;
}) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [shortcut, setShortcut] = useState("Ctrl K");

  useEffect(() => {
    if (/mac/i.test(navigator.platform)) setShortcut("⌘ K");
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (
          !event.repeat &&
          !document.querySelector("dialog[open]:not(.devops-console)")
        ) {
          setOpen((value) => !value);
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="Control+k Meta+k"
        onClick={() => setOpen(true)}
        className="console-launch"
      >
        <Terminal aria-hidden size={18} />
        {t.console.title}
        <kbd>{shortcut}</kbd>
      </button>
      {open && (
        <CommandPalette navigate={navigate} close={() => setOpen(false)} />
      )}
    </>
  );
}
