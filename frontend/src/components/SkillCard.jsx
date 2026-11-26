import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function SkillCard({ skill }) {
  const Icon = skill.icon;

  const colors = {
    blue: "bg-blue-50 text-blue-600",
    teal: "bg-teal-50 text-teal-600",
    violet: "bg-violet-50 text-violet-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <Link
      to={skill.path}
      className="group flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
    >
      <div className="flex items-center justify-between">
        <div
          className={`rounded-xl p-3 ${
            colors[skill.color] || colors.blue
          }`}
        >
          <Icon size={24} />
        </div>

        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-500">
          {skill.category}
        </span>
      </div>

      <h3 className="mt-5 text-lg font-semibold text-slate-900">
        {skill.name}
      </h3>

      <p className="mb-6 mt-2 flex-1 text-sm leading-relaxed text-slate-500">
        {skill.description}
      </p>

      <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
        Open workspace

        <ArrowRight
          size={16}
          className="transition-transform group-hover:translate-x-1"
        />
      </div>
    </Link>
  );
}