import {
  Menu,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import { useLocation } from "react-router-dom";
import { skills } from "../config/skills";

export default function Header({
  onMenuClick,
}) {
  const location = useLocation();

  const currentSkill = skills.find(
    (skill) => skill.path === location.pathname
  );

  const pageName =
    currentSkill?.name ||
    {
      "/": "Overview",
      "/assistant": "Knowledge Assistant",
      "/knowledge": "Knowledge Base",
    }[location.pathname] ||
    "Workspace";

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="hidden text-slate-400 sm:inline">
            Workspace
          </span>

          <ChevronRight
            size={15}
            className="hidden text-slate-400 sm:block"
          />

          <span className="font-semibold text-slate-800">
            {pageName}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 md:flex">
          <ShieldCheck size={15} />
          Human review required
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
            CE
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              Engineering Team
            </p>

            <p className="text-xs text-slate-400">
              Demo workspace
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}