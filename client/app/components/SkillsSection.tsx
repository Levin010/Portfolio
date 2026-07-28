import SkillCarousel from "./SkillCarousel";

export default function SkillsSection() {
  return (
    <section
      id="skills"
      className="relative overflow-hidden bg-transparent px-6 py-24 sm:px-10 lg:px-16"
    >
      <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_0%,rgba(125,211,252,0.08)_22%,transparent_44%),linear-gradient(245deg,transparent_16%,rgba(255,255,255,0.035)_40%,transparent_62%),linear-gradient(180deg,rgba(8,21,35,0.14)_0%,rgba(16,36,58,0.08)_48%,rgba(7,17,31,0.18)_100%)]" />
      <div className="relative mx-auto max-w-7xl">
        <SkillCarousel />
      </div>
    </section>
  );
}
