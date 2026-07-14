import { ArrowUpRight } from "lucide-react";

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

export default function ProjectsSection() {
  return (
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
  );
}
