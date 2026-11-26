import { useState, useRef } from "react";
import {
  useParams,
  useNavigate,
  Navigate,
} from "react-router-dom";

import {
  Sparkles,
  Play,
  Loader2,
  FileText,
  Download,
  Copy,
  Check,
  AlertCircle,
  ShieldCheck,
  RotateCcw,
  Braces,
  ArrowRight,
  Trash2,
  Upload,
  Save,
} from "lucide-react";

import { skills } from "../config/skills";

import {
  executeSkill,
  getErrorMessage,
} from "../services/api";

import MarkdownResponse from "../components/MarkdownResponse";
import ComplianceValidation from "../components/ComplianceValidation";
import { exportPDF } from "../utils/exportPDF";

import {
  downloadMarkdown,
  downloadJSON,
  copyToClipboard,
} from "../utils/download";

import {
  saveWorkflowResult,
  getWorkflowResult,
  clearWorkflowResult,
  buildAuditPrompt,
} from "../utils/workflowStorage";

function Workspace({ skill }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const reportRef = useRef(null);

  const isProposal =
    skill.id === "proposal_generator";

  const isAudit =
    skill.id === "compliance_auditor";

  const [proposal, setProposal] = useState(() =>
    isAudit
      ? getWorkflowResult("proposal_generator")
      : null
  );

  const [userInput, setUserInput] = useState(
    skill.prompt
  );

  const [result, setResult] = useState(() =>
    getWorkflowResult(skill.id)
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const Icon = skill.icon;

  const colors = {
    blue: "bg-blue-100 text-blue-700",
    teal: "bg-teal-100 text-teal-700",
    violet: "bg-violet-100 text-violet-700",
    amber: "bg-amber-100 text-amber-700",
  };

  const validProposal = Boolean(
    proposal?.answer?.trim() &&
    !proposal.truncated
  );

  const handleExecute = async (event) => {
    event.preventDefault();

    if (!userInput.trim() || loading) return;

    setError("");
    setNotice("");

    let finalInput = userInput.trim();

    try {
      if (isAudit) {
        if (!validProposal) {
          throw new Error(
            "Generate or import a complete proposal before running the audit."
          );
        }

        finalInput = `
${buildAuditPrompt(proposal)}

ADDITIONAL USER INSTRUCTIONS:

${userInput.trim()}
        `.trim();
      }

      if (finalInput.length > 30000) {
        throw new Error(
          "The combined instructions and proposal exceed the 30,000-character limit."
        );
      }

      setLoading(true);

      const response = await executeSkill(
        skill.id,
        finalInput
      );

      setResult(response);

      const saved = saveWorkflowResult(
        skill.id,
        response
      );

      if (saved) {
        setNotice(
          "Report saved for this browser session."
        );
      } else {
        setNotice(
          "Report generated, but browser storage is unavailable. Download a copy before leaving."
        );
      }
    } catch (err) {
      setError(
        err.response
          ? getErrorMessage(err)
          : err.message || getErrorMessage(err)
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await copyToClipboard(result.answer);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Unable to copy the report.");
    }
  };

  const handlePDFExport = () => {
    setError("");

    try {
      exportPDF({
        title: skill.name + " Report",
        reportElement: reportRef.current,
        model: result.model,
        sources: result.sources || [],
      });
    } catch (err) {
      setError(err.message || "Unable to export PDF.");
    }
  };

  const handleClear = () => {
    try {
      clearWorkflowResult(skill.id);
      setResult(null);
      setError("");
      setNotice("Saved report cleared.");
    } catch {
      setError("Unable to clear saved report.");
    }
  };

  const handleSendToAudit = () => {
    setError("");

    if (!result?.answer || result.truncated) {
      setError(
        "Only complete proposals can be sent for auditing."
      );

      return;
    }

    const saved = saveWorkflowResult(
      "proposal_generator",
      result
    );

    if (!saved) {
      setError(
        "Unable to transfer the proposal. Download its JSON and import it in the auditor."
      );

      return;
    }

    navigate("/skills/compliance_auditor");
  };

  const handleImportProposal = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setNotice("");

    try {
      if (file.size > 1000000) {
        throw new Error(
          "The proposal file exceeds the 1 MB limit."
        );
      }

      const text = await file.text();
      const imported = JSON.parse(text);

      if (
        imported.skill_id !==
        "proposal_generator"
      ) {
        throw new Error(
          "Please select a CivilAssist Proposal Generator JSON report."
        );
      }

      if (
        typeof imported.answer !== "string" ||
        !imported.answer.trim()
      ) {
        throw new Error(
          "The selected file does not contain a valid proposal."
        );
      }

      if (imported.truncated !== false) {
        throw new Error(
          "The proposal is incomplete or its completion status cannot be verified."
        );
      }

      if (
        !Array.isArray(imported.sources) ||
        imported.sources.length === 0
      ) {
        throw new Error(
          "The proposal is missing its source mapping."
        );
      }

      const saved = saveWorkflowResult(
        "proposal_generator",
        imported
      );

      if (isAudit) {
        setProposal(imported);
        setResult(null);
        clearWorkflowResult(skill.id);
      } else {
        setResult(imported);
      }

      setNotice(
        saved
          ? "Proposal imported successfully. No AI request was required."
          : "Proposal imported, but browser storage is unavailable."
      );
    } catch (err) {
      setError(
        err.message || "Unable to import proposal."
      );
    } finally {
      event.target.value = "";
    }
  };

  const handleRemoveProposal = () => {
    setProposal(null);
    setResult(null);
    setNotice("Proposal detached from this audit.");

    try {
      clearWorkflowResult(skill.id);
    } catch {
      setError("Unable to clear previous audit.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Page heading */}

      <div className="flex items-start gap-4">
        <div
          className={`rounded-xl p-3 ${
            colors[skill.color] || colors.blue
          }`}
        >
          <Icon size={28} />
        </div>

        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-blue-600">
            {skill.category}
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {skill.name}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {skill.description}
          </p>
        </div>
      </div>

      {/* Hidden file input */}

      {(isProposal || isAudit) && (
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportProposal}
          className="hidden"
        />
      )}

      {/* Proposal import */}

      {isProposal && (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <div>
            <h3 className="text-sm font-semibold text-blue-900">
              Already have a generated proposal?
            </h3>

            <p className="mt-1 text-xs text-blue-700">
              Import an existing JSON report without
              making another AI request.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              fileInputRef.current?.click()
            }
            className="flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
          >
            <Upload size={16} />
            Import Proposal
          </button>
        </section>
      )}

      {/* Connected proposal */}

      {isAudit && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">

          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-2.5 text-amber-700">
              <ShieldCheck size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Proposal Under Review
              </h2>

              <p className="text-xs text-slate-500">
                Attach the actual proposal before
                performing a compliance audit.
              </p>
            </div>
          </div>

          {validProposal ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">

              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <Check size={18} />
                Proposal attached successfully
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-emerald-700">
                <span>
                  {proposal.answer.length.toLocaleString()}
                  {" characters"}
                </span>

                <span>
                  {proposal.sources?.length || 0}
                  {" supporting documents"}
                </span>

                <span>
                  Complete response
                </span>
              </div>

              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-emerald-800">
                  Preview attached proposal
                </summary>

                <div className="mt-4 max-h-96 overflow-y-auto rounded-lg border border-emerald-200 bg-white p-5">
                  <MarkdownResponse
                    content={proposal.answer}
                  />
                </div>
              </details>

              <button
                type="button"
                disabled={loading}
                onClick={handleRemoveProposal}
                className="mt-4 text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
              >
                Detach proposal
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50 p-5">
              <p className="text-sm font-medium text-amber-800">
                No complete proposal attached.
              </p>

              <p className="mt-2 text-xs text-amber-700">
                Generate a proposal or import an
                existing proposal JSON file.
              </p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                navigate("/skills/proposal_generator")
              }
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <FileText size={16} />
              Proposal Generator
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                fileInputRef.current?.click()
              }
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <Upload size={16} />
              Import Proposal
            </button>
          </div>
        </section>
      )}

      {/* Independent deterministic validation */}

      {isAudit && <ComplianceValidation />}

      {/* Workflow instructions */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">

        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Workflow Instructions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Describe what you want this AI
              skill to accomplish.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              setUserInput(skill.prompt)
            }
            className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw size={14} />
            Reset prompt
          </button>
        </div>

        <form onSubmit={handleExecute}>
          <textarea
            value={userInput}
            onChange={(event) =>
              setUserInput(event.target.value)
            }
            disabled={loading}
            maxLength={30000}
            rows={7}
            placeholder="Enter workflow instructions..."
            className="w-full resize-y rounded-xl border border-slate-300 p-4 text-sm leading-relaxed outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          {isAudit && validProposal && (
            <p className="mt-3 text-xs text-emerald-700">
              The attached proposal and its source
              mapping will automatically be included
              in the audit request.
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

            <span className="text-xs text-slate-400">
              {userInput.length.toLocaleString()}
              {" / 30,000 characters"}
            </span>

            <button
              type="submit"
              disabled={
                loading ||
                !userInput.trim() ||
                (isAudit && !validProposal)
              }
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-40"
            >
              {loading ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Play size={17} />
              )}

              {loading
                ? "Processing..."
                : `Run ${skill.name}`}
            </button>
          </div>
        </form>
      </section>

      {/* Status messages */}

      {notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800"
        >
          <Save size={19} className="shrink-0" />
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />
          {error}
        </div>
      )}

      {/* Loading state */}

      {loading && (
        <section className="rounded-2xl border border-blue-200 bg-white p-10 text-center shadow-soft">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-blue-600"
          />

          <h3 className="mt-5 text-lg font-semibold text-slate-900">
            Executing {skill.name}
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
            CivilAssist AI is processing relevant
            engineering documents and generating
            a structured response.
          </p>
        </section>
      )}

      {/* Empty state */}

      {!result && !loading && (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FileText size={30} />
          </div>

          <h3 className="mt-5 text-lg font-semibold text-slate-700">
            Your results will appear here
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Run the workflow to generate an
            evidence-based report.
          </p>
        </section>
      )}

      {/* Generated report */}

      {result && !loading && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                <Sparkles size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Generated Report
                </h2>

                <p className="text-xs text-slate-400">
                  {result.skill_name || skill.name}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">

              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                {copied ? (
                  <Check size={15} />
                ) : (
                  <Copy size={15} />
                )}

                {copied ? "Copied" : "Copy"}
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadMarkdown(
                    result.answer,
                    `${skill.id}-report.md`
                  )
                }
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Download size={15} />
                Markdown
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadJSON(
                    result,
                    `${skill.id}-report.json`
                  )
                }
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Braces size={15} />
                JSON
              </button>

              <button
                type="button"
                onClick={handlePDFExport}
                disabled={result.truncated}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
              >
                <Download size={15} />
                Export PDF
              </button>

              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 size={15} />
                Clear
              </button>
            </div>
          </div>

          <div className="p-6 lg:p-8">

            {result.truncated && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <AlertCircle
                  size={20}
                  className="shrink-0"
                />

                This report reached the output token
                limit and may be incomplete.
                Do not rely on it for submission.
              </div>
            )}

            {/* Proposal-to-audit action */}

            {isProposal && !result.truncated && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50 p-5">

                <div>
                  <h3 className="text-sm font-semibold text-blue-900">
                    Ready for compliance review?
                  </h3>

                  <p className="mt-1 text-xs text-blue-700">
                    Transfer this proposal and its
                    supporting sources to the auditor.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSendToAudit}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <ShieldCheck size={18} />
                  Send to Compliance Auditor
                  <ArrowRight size={17} />
                </button>
              </div>
            )}

            <div ref={reportRef}>
              <MarkdownResponse
                content={result.answer}
              />
            </div>

            {/* Supporting documents */}

            {result.sources?.length > 0 && (
              <div className="mt-8 border-t border-slate-200 pt-6">

                <h3 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                  <FileText
                    size={19}
                    className="text-blue-600"
                  />
                  Supporting Documents
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  {result.sources.map(
                    (source, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                      >
                        <FileText
                          size={20}
                          className="mt-1 shrink-0 text-blue-500"
                        />

                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-blue-600">
                            Source {source.source_id}
                          </p>

                          <p className="mt-1 break-all text-sm font-medium text-slate-800">
                            {source.filename}
                          </p>

                          <p className="mt-1 break-all text-xs text-slate-400">
                            {source.source}
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Execution details */}

            {result.usage && (
              <div className="mt-8 border-t border-slate-200 pt-6">

                <h3 className="mb-4 text-sm font-semibold text-slate-700">
                  Execution Details
                </h3>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

                  {[
                    {
                      label: "AI Model",
                      value: result.model,
                    },
                    {
                      label: "Input Tokens",
                      value:
                        result.usage.input_tokens,
                    },
                    {
                      label: "Output Tokens",
                      value:
                        result.usage.output_tokens,
                    },
                    {
                      label: "Total Tokens",
                      value:
                        result.usage.input_tokens +
                        result.usage.output_tokens,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg bg-slate-50 p-4"
                    >
                      <p className="text-xs text-slate-500">
                        {item.label}
                      </p>

                      <p className="mt-2 break-all text-sm font-semibold text-slate-900">
                        {typeof item.value ===
                        "number"
                          ? item.value.toLocaleString()
                          : item.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Human review notice */}

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <ShieldCheck
          size={20}
          className="shrink-0"
        />

        All AI-generated engineering reports,
        proposals and compliance assessments
        require qualified human review before
        professional use or submission.
      </div>
    </div>
  );
}

export default function SkillWorkspace() {
  const { skillId } = useParams();

  const skill = skills.find(
    (item) => item.id === skillId
  );

  if (!skill) {
    return <Navigate to="/" replace />;
  }

  return (
    <Workspace
      key={skill.id}
      skill={skill}
    />
  );
}