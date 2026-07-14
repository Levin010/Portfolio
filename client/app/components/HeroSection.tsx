import Image from "next/image";
import { BriefcaseBusiness, Mail, Sparkles } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[92vh] items-center px-6 py-10 sm:px-10 lg:px-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(34,211,238,0.22),transparent_34%),radial-gradient(circle_at_76%_12%,rgba(148,163,184,0.16),transparent_34%),linear-gradient(135deg,#07111f_0%,#0f2742_48%,#08131f_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:72px_72px] opacity-30" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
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

        <div className="relative hidden mx-auto w-full max-w-[320px] lg:block">
          <div className="absolute -inset-5 rounded-[2rem] border border-cyan-100/10 bg-white/8 shadow-2xl shadow-black/30 backdrop-blur-2xl" />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-white/18 bg-white/12 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="relative aspect-square overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-slate-200 via-cyan-100 to-slate-500">
              <Image
                src="/tech-orbit.png"
                alt="Tech orbit showing Spring Boot, Next.js, Django, and AWS"
                width={320}
                height={320}
                sizes="(min-width: 1024px) 320px, 0px"
                priority
                className="h-auto w-full"
              />
            </div>
            {/* <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-white/12 bg-white/10 p-2">
                <Code2
                  aria-hidden="true"
                  className="mb-3 text-cyan-200"
                  size={18}
                />
                <p className="font-black">Full-stack</p>
                <p className="mt-1 text-slate-300">Web Development</p>
              </div>
              <div className="rounded-lg border border-white/12 bg-white/10 p-2">
                <MapPin
                  aria-hidden="true"
                  className="mb-3 text-cyan-200"
                  size={18}
                />
                <p className="font-black">Nairobi</p>
                <p className="mt-1 text-slate-300">Kenya</p>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </section>
  );
}
