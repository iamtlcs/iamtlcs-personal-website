"use client";

import { useEffect } from "react";
import { brand, homeTitle } from "@/lib/brand";
import { Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage, type Language } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

export default function Header({
  navigate,
  currentPage,
}: {
  navigate: (page: string) => void;
  currentPage: string;
}) {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const links: Record<string, string> = {
    home: t.header.home,
    projects: t.header.projects,
    skills: t.header.skillsTrack,
    contact: t.header.contact,
  };
  const title =
    currentPage === "home" ? homeTitle : `${links[currentPage]} | ${brand}`;
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <header className="mast">
      <button
        className="wordmark"
        onClick={() => navigate("home")}
        aria-label="Simon Cheung"
      >
        <span className="stripes" aria-hidden />
        {brand}
      </button>
      <nav aria-label={t.home.name}>
        {Object.entries(links).map(([key, label]) => (
          <button
            key={key}
            aria-current={key === currentPage ? "page" : undefined}
            onClick={() => navigate(key)}
          >
            {label}
            {key === currentPage && (
              <motion.span
                aria-hidden
                className="nav-line"
                layoutId="active-page"
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </button>
        ))}
      </nav>
      <div className="preferences">
        <select
          aria-label={t.portfolio.language}
          value={language}
          onChange={(e) => setLanguage(e.target.value as Language)}
        >
          <option value="en">EN</option>
          <option value="zh-HK">繁中</option>
          <option value="fr">FR</option>
        </select>
        <button
          onClick={toggleTheme}
          aria-label={t.portfolio.switchTheme}
          aria-pressed={theme === "dark"}
        >
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </div>
    </header>
  );
}
