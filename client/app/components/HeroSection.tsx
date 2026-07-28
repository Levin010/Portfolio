import { BriefcaseBusiness, Mail, Sparkles } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[92vh] items-center px-6 py-10 sm:px-10 lg:px-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_24%,rgba(34,211,238,0.14),transparent_34%),linear-gradient(90deg,rgba(7,17,31,0.34)_0%,rgba(7,17,31,0.12)_46%,transparent_72%)]" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[0.98fr_1.02fr]">
        <div className="relative z-10">
          <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-cyan-200/30 bg-white/10 px-4 py-2 text-sm font-bold text-cyan-100 shadow-2xl shadow-cyan-950/20 backdrop-blur">
            <Sparkles aria-hidden="true" size={16} />
            Hello, welcome to my portfolio :)
          </div>

          <h1 className="max-w-4xl text-5xl font-black leading-tight text-white md:text-7xl">
            Levin Oyugi
          </h1>
          <p className="mt-5 text-2xl font-bold text-cyan-100 md:text-3xl">
            Software Developer
          </p>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            I build polished web experiences, backend systems, and cloud-ready
            applications that deliver business value and user satisfaction.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <a
              href="#projects"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-cyan-200 px-6 text-sm font-black text-slate-950 shadow-xl shadow-cyan-950/30 transition hover:-translate-y-0.5 hover:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-100"
            >
              <BriefcaseBusiness aria-hidden="true" size={18} />
              View projects
            </a>
            <a
              href="mailto:oyugilevin10@gmail.com"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 text-sm font-black text-white backdrop-blur transition hover:-translate-y-0.5 hover:border-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-100"
            >
              <Mail aria-hidden="true" size={18} />
              Contact me
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
