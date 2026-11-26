import {
  Files,
  Database,
  Sparkles,
  Activity,
  ArrowRight,
  ShieldCheck,
  HardHat,
  CheckCircle2,
} from "lucide-react";

import {
  Link,
  useOutletContext,
} from "react-router-dom";

import StatCard from "../components/StatCard";
import SkillCard from "../components/SkillCard";

import { allTools } from "../config/skills";

export default function Dashboard() {
  const { health } = useOutletContext();

  const healthy = health?.status === "healthy";

  return (
    <div className="space-y-8">
      {/* Page heading */}

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
          Engineering Workspace
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Engineering Intelligence
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Your AI-powered workspace for civil
          engineering knowledge, proposals and
          compliance.
        </p>
      </div>

      {/* Welcome banner */}

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-blue-900 p-7 text-white lg:p-9">
        <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />

        <div className="absolute -bottom-32 right-24 h-72 w-72 rounded-full border border-white/10" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs text-blue-100">
            <Sparkles size={14} />
            AI-powered engineering workflows
          </div>

          <h2 className="text-2xl font-bold leading-tight lg:text-3xl">
            From complex requirements
            <br />
            to actionable intelligence.
          </h2>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300">
            Analyze RFPs, discover relevant
            experience, assemble qualified teams
            and create evidence-based proposals
            from your engineering knowledge base.
          </p>

          <Link
            to="/skills/rfp_analyzer"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
          >
            Start RFP Analysis
            <ArrowRight size={17} />
          </Link>
        </div>

        <HardHat
          size={160}
          strokeWidth={0.8}
          className="absolute bottom-8 right-16 hidden text-white/10 xl:block"
        />
      </section>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Knowledge Documents"
          value="7"
          description="Demo knowledge collection"
          icon={Files}
          color="blue"
        />

        <StatCard
          title="Indexed Chunks"
          value={health?.indexed_chunks ?? "—"}
          description="Searchable knowledge segments"
          icon={Database}
          color="teal"
        />

        <StatCard
          title="Available AI Skills"
          value={health?.available_skills ?? "—"}
          description="Specialized engineering tools"
          icon={Sparkles}
          color="violet"
        />

        <StatCard
          title="System Status"
          value={healthy ? "Online" : "Offline"}
          description="Backend connectivity"
          icon={Activity}
          color={healthy ? "green" : "amber"}
        />
      </div>

      {/* AI workflows */}

      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            AI Workflows
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Select a specialized tool to begin
            your engineering workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {allTools.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
            />
          ))}
        </div>
      </section>

      {/* Workflow overview */}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-soft">
        <h2 className="text-lg font-semibold text-slate-900">
          Proposal Development Workflow
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          A structured approach to AI-assisted
          proposal preparation.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-5">
          {[
            "Analyze RFP",
            "Match Projects",
            "Match Personnel",
            "Generate Proposal",
            "Audit Compliance",
          ].map((step, index) => (
            <div
              key={step}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4"
            >
              <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                {index + 1}
              </div>

              <p className="text-sm font-semibold text-slate-700">
                {step}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Responsible AI notice */}

      <section className="flex items-start gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5">
        <ShieldCheck
          size={24}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <div>
          <h3 className="text-sm font-semibold text-amber-900">
            Responsible Engineering AI
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-amber-800">
            CivilAssist AI supports engineering
            professionals but does not replace
            professional judgment. All generated
            documents, qualification assessments
            and technical recommendations require
            qualified human review.
          </p>
        </div>
      </section>

      <footer className="flex items-center justify-between border-t border-slate-200 pt-5 text-xs text-slate-400">
        <span>
          CivilAssist AI · Prototype v0.3.0
        </span>

        <span className="flex items-center gap-1.5">
          <CheckCircle2 size={13} />
          Fictional demonstration data
        </span>
      </footer>
    </div>
  );
}