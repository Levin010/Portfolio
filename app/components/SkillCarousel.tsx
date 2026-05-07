"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Skill = {
  name: string;
  group: string;
  image: string;
  accent: string;
};

const skills: Skill[] = [
  {
    name: "Java Spring Boot",
    group: "Backend",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/spring/spring-original.svg",
    accent: "from-emerald-800 to-lime-600",
  },
  {
    name: "Python Django",
    group: "Backend",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/django/django-plain.svg",
    accent: "from-green-400 to-teal-300",
  },
  {
    name: "Delphi",
    group: "Backend",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/delphi/delphi-original.svg",
    accent: "from-red-400 to-orange-300",
  },
  {
    name: "React",
    group: "Frontend",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
    accent: "from-cyan-600 to-sky-600",
  },
  {
    name: "Next.js",
    group: "Frontend",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
    accent: "from-zinc-100 to-zinc-400",
  },
  {
    name: "Vue.js",
    group: "Frontend",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vuejs/vuejs-original.svg",
    accent: "from-emerald-300 to-cyan-300",
  },
  {
    name: "Tailwind CSS",
    group: "Frontend",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg",
    accent: "from-sky-600 to-teal-600",
  },
  {
    name: "HTML",
    group: "Frontend",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
    accent: "from-orange-400 to-amber-300",
  },
  {
    name: "MySQL",
    group: "Databases",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
    accent: "from-blue-400 to-amber-300",
  },
  {
    name: "PostgreSQL",
    group: "Databases",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
    accent: "from-blue-500 to-indigo-300",
  },
  {
    name: "Git",
    group: "Version Control",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
    accent: "from-orange-400 to-red-300",
  },
  {
    name: "GitHub",
    group: "Version Control",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
    accent: "from-zinc-200 to-zinc-500",
  },
  {
    name: "Apache Subversion",
    group: "Version Control",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/subversion/subversion-original.svg",
    accent: "from-sky-400 to-blue-300",
  },
  {
    name: "AWS",
    group: "Cloud Computing",
    image:
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg",
    accent: "from-amber-600 to-orange-600",
  },
];

const getVisibleSkillCount = () => {
  if (typeof window === "undefined") {
    return 1;
  }

  if (window.matchMedia("(min-width: 1024px)").matches) {
    return 4;
  }

  if (window.matchMedia("(min-width: 640px)").matches) {
    return 2;
  }

  return 1;
};

export default function SkillCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleSkillCount, setVisibleSkillCount] = useState(1);
  const [isHovering, setIsHovering] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);

  const visibleSkills = useMemo(
    () =>
      Array.from({ length: visibleSkillCount }, (_, offset) => {
        const index = (activeIndex + offset) % skills.length;
        return skills[index];
      }),
    [activeIndex, visibleSkillCount],
  );

  useEffect(() => {
    const updateVisibleSkillCount = () => {
      setVisibleSkillCount(getVisibleSkillCount());
    };

    updateVisibleSkillCount();
    window.addEventListener("resize", updateVisibleSkillCount);

    return () => window.removeEventListener("resize", updateVisibleSkillCount);
  }, []);

  useEffect(() => {
    if (isHovering || isManuallyPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + visibleSkillCount) % skills.length);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [isHovering, isManuallyPaused, visibleSkillCount]);

  const move = (direction: "next" | "previous") => {
    setIsManuallyPaused(true);
    setActiveIndex((current) => {
      if (direction === "next") {
        return (current + visibleSkillCount) % skills.length;
      }

      return (current - visibleSkillCount + skills.length) % skills.length;
    });
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-200">
            My Expertise
          </p>
          <h2 className="mt-2 text-3xl font-black text-white md:text-4xl">
            Skills & Technologies
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous skill"
            onClick={() => move("previous")}
            className="grid size-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white shadow-lg shadow-black/10 backdrop-blur transition hover:border-cyan-200 hover:bg-cyan-200/20 focus:outline-none focus:ring-2 focus:ring-cyan-200"
          >
            <ChevronLeft aria-hidden="true" size={20} />
          </button>
          <button
            type="button"
            aria-label="Next skill"
            onClick={() => move("next")}
            className="grid size-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white shadow-lg shadow-black/10 backdrop-blur transition hover:border-cyan-200 hover:bg-cyan-200/20 focus:outline-none focus:ring-2 focus:ring-cyan-200"
          >
            <ChevronRight aria-hidden="true" size={20} />
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleSkills.map((skill) => (
          <article
            key={`${skill.name}-${activeIndex}`}
            className="skill-card group min-h-[260px] overflow-hidden rounded-[1.35rem] p-5 transition duration-500 hover:-translate-y-1"
          >
            <div className="relative z-10">
              <div
                className={`skill-logo-panel relative mb-8 flex h-24 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br ${skill.accent} p-4 transition duration-500`}
              >
                <Image
                  src={skill.image}
                  alt={`${skill.name} logo`}
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain transition duration-500 group-hover:scale-110"
                />
              </div>
              <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-cyan-100">
                {skill.group}
              </span>
              <h3 className="mt-5 text-xl font-black text-white">
                {skill.name}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Practical experience building dependable, production-ready
                software with this part of the stack.
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
