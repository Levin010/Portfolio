import { Mail } from "lucide-react";

export default function ContactSection() {
  return (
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
  );
}
