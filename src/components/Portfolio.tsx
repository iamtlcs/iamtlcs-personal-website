"use client";

import { useCallback, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import type { DeploymentInfo } from "@/lib/deployment";
import Header from "@/components/Header";
import SystemStatusFooter from "@/components/SystemStatusFooter";
import HomeSection from "@/components/HomeSection";
import HydrationErrorBoundary from "@/components/HydrationErrorBoundary";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import PageTransition from "@/components/PageTransition";

import CommandPaletteLauncher from "@/components/CommandPaletteLauncher";

const F1RaceTrackSkills = dynamic(
  () => import("@/components/F1RaceTrackSkills"),
  {
    ssr: false,
    loading: () => (
      <div className="content-section min-h-[70dvh] p-8" role="status">
        Loading skills track…
      </div>
    ),
  },
);
const ProjectsSection = dynamic(() => import("@/components/ProjectsSection"));
const ContactSection = dynamic(() => import("@/components/ContactSection"));

function subscribeToPage(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function pageFromHash() {
  const hash = window.location.hash.slice(1);
  if (["projects", "operations", "lab", "systems", "archive"].includes(hash)) {
    return "projects";
  }
  return hash === "skills" || hash === "contact" ? hash : "home";
}

export default function Portfolio({
  deploymentInfo,
  year,
}: {
  deploymentInfo: DeploymentInfo;
  year: number;
}) {
  const currentPage = useSyncExternalStore(
    subscribeToPage,
    pageFromHash,
    () => "home",
  );
  const navigate = useCallback((page: string) => {
    window.location.hash = page === "home" ? "" : page;
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, []);

  return (
    <HydrationErrorBoundary>
      <MotionConfig reducedMotion="user">
        <LanguageProvider>
          <ThemeProvider>
            <div className="portfolio">
              <Header navigate={navigate} currentPage={currentPage} />
              <main>
                <PageTransition pageKey={currentPage}>
                  {currentPage === "home" && (
                    <HomeSection navigate={navigate} />
                  )}
                  {currentPage === "skills" && <F1RaceTrackSkills />}
                  {currentPage === "projects" && <ProjectsSection />}
                  {currentPage === "contact" && <ContactSection />}
                </PageTransition>
              </main>
              <SystemStatusFooter deployment={deploymentInfo} year={year} />
              <CommandPaletteLauncher navigate={navigate} />
            </div>
          </ThemeProvider>
        </LanguageProvider>
      </MotionConfig>
    </HydrationErrorBoundary>
  );
}
