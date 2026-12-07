import { useEffect, useRef } from "react";
import Navbar from "../components/navbar";
import PageUp from "../components/pageup";
/**My Components */
import "../App.css";
/**Style */
import HeroSection from "./Hero/heroSection";
import Footer from "../components/footer";
import AboutSection from "./About/aboutSection";
import ProjectSection from "./Projects/projectSection";
// import VideoSection from "./VideoPortfolio/videoSection";
import SectionTransition from "../components/SectionTransition";
import { RoleProvider, useRole } from "../context/RoleContext";
/**Sections */

function isProjectsUrl(loc: Location): boolean {
  const path = loc.pathname.toLowerCase();
  const hash = loc.hash.toLowerCase();
  return (
    path === "/projects" ||
    path === "/projects/" ||
    hash === "#projects" ||
    hash === "#projects-content"
  );
}

function redirectToVideoLanding(behavior: ScrollBehavior) {
  if (isProjectsUrl(window.location)) {
    window.history.replaceState(null, "", `/${window.location.search}`);
  }
  const hero = document.getElementById("hero");
  if (hero) {
    hero.scrollIntoView({ behavior });
  } else {
    window.scrollTo({ top: 0, behavior });
  }
}

function HomeContent() {
  const { activeRole } = useRole();
  const prevRoleRef = useRef(activeRole);
  const isViewingProjectsRef = useRef(false);

  // Track whether the visitor is currently viewing the Projects section in UI/UX mode
  useEffect(() => {
    if (activeRole !== "uiux") {
      isViewingProjectsRef.current = false;
      return;
    }

    const updateViewingProjects = () => {
      const projectsSection = document.getElementById("projects");
      const projectsContent = document.getElementById("projects-content");
      const viewportHeight = window.innerHeight;

      const isElementInView = (el: HTMLElement | null) => {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return (
          rect.top < viewportHeight * 0.75 &&
          rect.bottom > viewportHeight * 0.15
        );
      };

      isViewingProjectsRef.current =
        isElementInView(projectsSection) || isElementInView(projectsContent);
    };

    updateViewingProjects();
    window.addEventListener("scroll", updateViewingProjects, { passive: true });
    window.addEventListener("resize", updateViewingProjects, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateViewingProjects);
      window.removeEventListener("resize", updateViewingProjects);
    };
  }, [activeRole]);

  // Redirect to Video Editor landing page when switching from UI/UX Projects or opening Projects URL in Video mode
  useEffect(() => {
    const switchedToVideo =
      prevRoleRef.current !== "video" && activeRole === "video";
    prevRoleRef.current = activeRole;

    if (activeRole === "video") {
      if (
        isProjectsUrl(window.location) ||
        (switchedToVideo && isViewingProjectsRef.current)
      ) {
        redirectToVideoLanding(switchedToVideo ? "smooth" : "auto");
      }
    } else if (
      window.location.pathname.toLowerCase() === "/projects" ||
      window.location.pathname.toLowerCase() === "/projects/"
    ) {
      const projectsSection = document.getElementById("projects");
      if (projectsSection) {
        projectsSection.scrollIntoView({ behavior: "auto" });
      }
    }
  }, [activeRole]);

  // Guard against direct hash/history navigation to Projects while in Video Editor mode
  useEffect(() => {
    if (activeRole !== "video") return;

    const handleUrlChange = () => {
      if (isProjectsUrl(window.location)) {
        redirectToVideoLanding("smooth");
      }
    };

    window.addEventListener("hashchange", handleUrlChange);
    window.addEventListener("popstate", handleUrlChange);

    return () => {
      window.removeEventListener("hashchange", handleUrlChange);
      window.removeEventListener("popstate", handleUrlChange);
    };
  }, [activeRole]);

  return (
    <>
      <Navbar />
      <div id="hero">
        <HeroSection />
      </div>
      <PageUp />
      <SectionTransition id="about" targetId="about-content" title="About" />
      <div id="about-content">
        <AboutSection />
      </div>
      {activeRole === "uiux" && (
        <>
          <SectionTransition
            id="projects"
            targetId="projects-content"
            title="Projects"
          />
          <div id="projects-content">
            <ProjectSection />
          </div>
        </>
      )}
      {/* <VideoSection /> */}
      <Footer />
    </>
  );
}

export default function Home() {
  return (
    <RoleProvider>
      <HomeContent />
    </RoleProvider>
  );
}
