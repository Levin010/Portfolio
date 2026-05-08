import Image from "next/image";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  Mail,
  MapPin,
  Sparkles,
} from "lucide-react";
import SkillCarousel from "./components/SkillCarousel";

const projects = [
  {
    title: "LawConnect",
    href: "https://law-connect2-0.vercel.app/",
    description:
      "A legal services platform experience focused on connecting users with law-related support through a clean web interface.",
    stack: ["Spring Boot", "Next.js", "Tailwind CSS", "PostgreSQL"],
  },
  {
    title: "Task Management",
    href: "https://task-management-mu-bice.vercel.app/",
    description:
      "A task workflow application for organizing work, tracking responsibilities, and keeping project execution visible.",
    stack: ["Django", "Vue.js", "Tailwind CSS", "PostgreSQL"],
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#07111f] text-white">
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
              I build polished web experiences, backend systems, and
              cloud-ready applications that deliver business value and user satisfaction.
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

      <section
        id="projects"
        className="relative overflow-hidden bg-[linear-gradient(180deg,#07111f_0%,#0d1f32_100%)] px-6 py-24 sm:px-10 lg:px-16"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(125,211,252,0.16),transparent_32%),radial-gradient(circle_at_78%_58%,rgba(255,255,255,0.08),transparent_28%),linear-gradient(125deg,transparent_0%,rgba(125,211,252,0.08)_36%,transparent_58%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] opacity-20" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-200">
                My work
              </p>
              <h2 className="mt-2 text-3xl font-black text-white md:text-4xl">
                Projects
              </h2>
            </div>
            <p className="max-w-xl text-base leading-7 text-slate-300">
              Live applications you can explore.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-2">
            {projects.map((project) => (
              <a
                key={project.title}
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="project-card group block min-h-[340px] overflow-hidden rounded-[1.35rem] p-8 transition hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-cyan-100"
              >
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-100">
                      Live project
                    </p>
                    <h3 className="mt-4 text-2xl font-black text-white">
                      {project.title}
                    </h3>
                  </div>
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-cyan-200 text-slate-950 transition group-hover:-translate-y-1 group-hover:translate-x-1">
                    <ArrowUpRight aria-hidden="true" size={22} />
                  </span>
                </div>
                <p className="mt-6 max-w-xl text-base leading-7 text-slate-300">
                  {project.description}
                </p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {project.stack.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/14 bg-white/10 px-3 py-1 text-xs font-bold text-cyan-100"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f6fbff] px-6 py-20 text-slate-950 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 rounded-lg border border-slate-200 bg-white/80 p-8 shadow-2xl shadow-slate-200/70 backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.28em] text-cyan-700">
              Contact
            </p>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              Let&apos;s build something useful.
            </h2>
            <p className="mt-4 max-w-2xl leading-7 text-slate-600">
              Reach out for collaboration, project work, or a quick technical
              conversation.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="mailto:oyugilevin10@gmail.com"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-slate-950 px-6 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-600"
            >
              <Mail aria-hidden="true" size={18} />
              oyugilevin10@gmail.com
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
