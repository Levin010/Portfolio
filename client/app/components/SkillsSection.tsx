import SkillCarousel from "./SkillCarousel";

export default function SkillsSection() {
  return (
    <section
      id="skills"
      className="relative overflow-hidden border-y border-white/10 bg-[#081523] px-6 py-24 sm:px-10 lg:px-16"
    >
      <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_0%,rgba(125,211,252,0.16)_22%,transparent_42%),linear-gradient(245deg,transparent_12%,rgba(255,255,255,0.08)_38%,transparent_58%),linear-gradient(180deg,#081523_0%,#10243a_48%,#07111f_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:56px_56px] opacity-25" />
      <div className="relative mx-auto max-w-7xl">
        <SkillCarousel />
      </div>
    </section>
  );
}
