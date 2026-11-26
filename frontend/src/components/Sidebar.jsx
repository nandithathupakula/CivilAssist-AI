import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  MessageSquare,
  Database,
  HardHat,
  Layers3,
  X,
} from "lucide-react";

import { skills } from "../config/skills";

export default function Sidebar({
  isOpen,
  onClose,
  healthy,
}) {
  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-3
    rounded-lg text-sm font-medium
    transition-all duration-200
    ${
      isActive
        ? "bg-white/10 text-white border-l-2 border-blue-400"
        : "text-slate-300 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-screen w-64 flex-col
          bg-navy-900 text-white
          transition-transform duration-300
          ${
            isOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
          lg:translate-x-0
        `}
      >
        <div className="flex items-center gap-3 px-5 py-7">
          <div className="rounded-xl bg-blue-600 p-2.5">
            <HardHat size={25} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight">
              CivilAssist AI
            </h1>

            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Engineering Intelligence
            </p>
          </div>

          <button
            onClick={onClose}
            className="ml-auto lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          <div className="space-y-1">
            <NavLink
              to="/"
              end
              className={navClass}
              onClick={onClose}
            >
              <LayoutDashboard size={19} />
              Overview
            </NavLink>

            <NavLink
              to="/assistant"
              className={navClass}
              onClick={onClose}
            >
              <MessageSquare size={19} />
              Knowledge Assistant
            </NavLink>
          </div>

          <p className="mb-3 mt-8 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            AI Workflows
          </p>

          <div className="space-y-1">
            {skills.map((skill) => {
              const Icon = skill.icon;

              return (
                <NavLink
                  key={skill.id}
                  to={skill.path}
                  className={navClass}
                  onClick={onClose}
                >
                  <Icon size={19} />
                  {skill.name}
                </NavLink>
              );
            })}
          </div>

          <p className="mb-3 mt-8 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Resources
          </p>

          <NavLink
            to="/knowledge"
            className={navClass}
            onClick={onClose}
          >
            <Database size={19} />
            Knowledge Base
          </NavLink>
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-4 rounded-xl bg-white/5 p-3">
            <div className="flex items-center gap-2">
              <Layers3
                size={17}
                className="text-blue-400"
              />

              <span className="text-xs font-medium">
                Prototype Workspace
              </span>
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              Crestline Civil Engineering
              <br />
              Internal AI demonstration
            </p>
          </div>

          <div className="flex items-center gap-2 px-1">
            <span
              className={`h-2 w-2 rounded-full ${
                healthy
                  ? "bg-emerald-400"
                  : "bg-amber-400"
              }`}
            />

            <span className="text-xs text-slate-400">
              {healthy
                ? "System operational"
                : "Backend unavailable"}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}