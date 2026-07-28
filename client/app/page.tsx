import ContactSection from "./components/ContactSection";
import HeroSection from "./components/HeroSection";
import ProjectsSection from "./components/ProjectsSection";
import ShootingStarBackground from "./components/webgl/ShootingStarBackground";
import SkillsSection from "./components/SkillsSection";

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#07111f] text-white">
      <div className="relative isolate bg-[#07111f]">
        <ShootingStarBackground />
        <div className="relative z-10">
          <HeroSection />
          <SkillsSection />
          <ProjectsSection />
        </div>
      </div>
      <ContactSection />
    </main>
  );
}
