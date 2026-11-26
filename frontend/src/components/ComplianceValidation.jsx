import { useState, useEffect } from "react";

import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  FileText,
  Cpu,
} from "lucide-react";

import api, {
  getErrorMessage,
} from "../services/api";

function StatusLabel({ status }) {
  const colors = {
    COMPLIANT: "bg-emerald-100 text-emerald-700",
    "NOT VERIFIED": "bg-amber-100 text-amber-800",
    "NON-COMPLIANT": "bg-red-100 text-red-700",
    "NOT APPLICABLE": "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold ${
        colors[status] || colors["NOT APPLICABLE"]
      }`}
    >
      {status}
    </span>
  );
}

export default function ComplianceValidation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadValidation() {
      setLoading(true);
      setError("");

      try {
        const response = await api.get(
          "/api/compliance/validate"
        );

        if (active) {
          setData(response.data);
        }
      } catch (err) {
        if (active) {
          setData(null);
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadValidation();

    return () => {
      active = false;
    };
  }, [refresh]);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">

        <div className="flex items-start gap-3">

          <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Independent Compliance Validation
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Rule-based verification of demo
              personnel qualifications.
            </p>

            <div className="mt-2 flex items-center gap-2 text-xs font-medium text-emerald-700">
              <Cpu size={14} />
              Deterministic engine · No AI API cost
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => setRefresh((value) => value + 1)}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Revalidate
        </button>
      </div>

      {/* Loading */}

      {loading && (
        <div className="flex items-center justify-center gap-3 p-10 text-sm text-slate-500">
          <Loader2
            size={22}
            className="animate-spin text-blue-600"
          />
          Checking structured qualification records...
        </div>
      )}

      {/* Error */}

      {error && (
        <div className="m-6 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Validation findings */}

      {data && !loading && (
        <div className="space-y-6 p-6">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                {data.rfp_id}
              </p>

              <p className="mt-1 text-sm font-medium text-slate-700">
                {data.project}
              </p>
            </div>

            <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
              {data.total_personnel} personnel assessed
            </span>
          </div>

          {/* Summary cards */}

          <div className="grid gap-3 sm:grid-cols-3">

            {[
              {
                label: "Compliant (checked criteria)",
                value: data.summary.compliant,
                color: "bg-emerald-50 text-emerald-700",
                icon: CheckCircle2,
              },
              {
                label: "Not Verified",
                value: data.summary.not_verified,
                color: "bg-amber-50 text-amber-700",
                icon: ShieldAlert,
              },
              {
                label: "Non-Compliant",
                value: data.summary.non_compliant,
                color: "bg-red-50 text-red-700",
                icon: AlertCircle,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className={`rounded-xl p-5 ${item.color}`}
                >
                  <Icon size={22} />

                  <p className="mt-3 text-3xl font-bold">
                    {item.value}
                  </p>

                  <p className="mt-1 text-xs font-medium">
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Readiness */}

          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <ShieldAlert
              size={22}
              className="shrink-0 text-amber-700"
            />

            <div>
              <p className="text-sm font-semibold text-amber-900">
                {data.readiness}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                Qualification checks do not constitute
                overall proposal approval. Missing
                evidence must be verified before
                submission.
              </p>
            </div>
          </div>

          {/* Personnel table */}

          <div>
            <h3 className="mb-4 font-semibold text-slate-900">
              Personnel Qualification Matrix
            </h3>

            <div className="overflow-x-auto rounded-xl border border-slate-200">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-100 text-xs text-slate-600">
                  <tr>
                    <th className="p-4">Personnel</th>
                    <th className="p-4">Experience</th>
                    <th className="p-4">License Evidence</th>
                    <th className="p-4">License Status</th>
                    <th className="p-4">Checked Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">

                  {data.findings.map((person) => (
                    <tr
                      key={person.name}
                      className="align-top hover:bg-slate-50"
                    >

                      <td className="p-4">
                        <p className="font-semibold text-slate-900">
                          {person.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {person.role}
                        </p>
                      </td>

                      <td className="p-4">
                        <p className="font-medium text-slate-700">
                          {person.actual_experience ?? "Unknown"}
                          {" / "}
                          {person.required_experience} years
                        </p>

                        <div className="mt-2">
                          <StatusLabel
                            status={person.experience_status}
                          />
                        </div>
                      </td>

                      <td className="p-4">
                        <p className="text-xs text-slate-500">
                          Required:
                        </p>

                        <p className="font-medium text-slate-700">
                          {person.required_license_state ||
                            "Not applicable"}
                        </p>

                        <p className="mt-2 text-xs text-slate-500">
                          Documented:
                        </p>

                        <p className="text-xs text-slate-700">
                          {person.documented_license_states
                            ?.join(", ") || "None listed"}
                        </p>
                      </td>

                      <td className="p-4">
                        <StatusLabel
                          status={person.license_status}
                        />
                      </td>

                      <td className="p-4">
                        <StatusLabel
                          status={person.overall_status}
                        />
                      </td>

                    </tr>
                  ))}

                </tbody>
              </table>
            </div>
          </div>

          {/* Critical interpretation */}

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-blue-900">
              <ShieldCheck size={18} />
              Evidence Interpretation Rule
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-blue-800">
              A missing professional license record
              is classified as NOT VERIFIED, not
              NON-COMPLIANT. Confirmed non-compliance
              requires affirmative evidence that a
              mandatory requirement is not satisfied.
            </p>

            <p className="mt-2 text-xs text-blue-700">
              If an AI-generated report conflicts with
              these structured findings, flag the
              discrepancy for human review.
            </p>
          </div>

          {/* Evidence sources */}

          <div className="border-t border-slate-200 pt-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <FileText size={17} />
              Validation Evidence Sources
            </h3>

            {[
              ...new Set(
                data.findings.flatMap(
                  (person) => person.source_documents || []
                )
              ),
            ].map((source) => (
              <p
                key={source}
                className="mb-2 break-all rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-600"
              >
                {source}
              </p>
            ))}
          </div>

          {/* Limitations */}

          <details className="rounded-xl border border-slate-200 bg-slate-50 p-4">

            <summary className="cursor-pointer text-sm font-semibold text-slate-700">
              Validation scope and limitations
            </summary>

            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-500">
              {data.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}

              <li>
                This panel checks the predefined demo
                team, not personnel extracted from
                the attached proposal.
              </li>
            </ul>

          </details>

        </div>
      )}
    </section>
  );
}