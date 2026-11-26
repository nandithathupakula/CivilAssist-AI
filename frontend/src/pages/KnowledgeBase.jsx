import { useState, useEffect } from "react";

import {
  Database,
  Search,
  FileText,
  Layers,
  Building2,
  Users,
  FolderOpen,
  ClipboardList,
  FilePenLine,
  ShieldCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Cpu,
} from "lucide-react";

import {
  getKnowledgeStatus,
  searchKnowledge,
  getErrorMessage,
} from "../services/api";

const categories = [
  {
    name: "Company Profile",
    file: "company_profile.md",
    icon: Building2,
    description: "Company capabilities and qualifications",
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Project Portfolio",
    file: "project_portfolio.md",
    icon: FolderOpen,
    description: "Historical engineering project experience",
    color: "bg-violet-100 text-violet-700",
  },
  {
    name: "Personnel Profiles",
    file: "team_profiles.md",
    icon: Users,
    description: "Staff experience, licenses and certifications",
    color: "bg-teal-100 text-teal-700",
  },
  {
    name: "RFP Documents",
    file: "sample_rfp.md",
    icon: ClipboardList,
    description: "Client requirements and evaluation criteria",
    color: "bg-amber-100 text-amber-700",
  },
  {
    name: "Historical Proposals",
    file: "sample_proposal.md",
    icon: FilePenLine,
    description: "Previous technical proposal examples",
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    name: "Proposal Templates",
    file: "proposal_template.md",
    icon: FileText,
    description: "Standard proposal structure and guidelines",
    color: "bg-cyan-100 text-cyan-700",
  },
  {
    name: "Compliance Checklists",
    file: "compliance_checklist.md",
    icon: ShieldCheck,
    description: "Quality assurance and compliance standards",
    color: "bg-emerald-100 text-emerald-700",
  },
];

const examples = [
  "Kentucky PE license requirements",
  "Transportation engineering projects",
  "Stormwater drainage experience",
  "Quality assurance procedures",
];

export default function KnowledgeBase() {
  const [status, setStatus] = useState(null);
  const [query, setQuery] = useState("");
  const [topK, setTopK] = useState(5);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] =
    useState(true);
  const [error, setError] = useState("");
  const [statusError, setStatusError] =
    useState("");
  const [searched, setSearched] = useState(false);
  const [lastQuery, setLastQuery] = useState("");

  useEffect(() => {
    let active = true;

    async function loadStatus() {
      try {
        const response =
          await getKnowledgeStatus();

        if (active) {
          setStatus(response);
        }
      } catch (err) {
        if (active) {
          setStatusError(getErrorMessage(err));
        }
      } finally {
        if (active) {
          setStatusLoading(false);
        }
      }
    }

    loadStatus();

    return () => {
      active = false;
    };
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();

    const text = query.trim();

    if (!text || loading) return;

    setLoading(true);
    setError("");
    setResults([]);
    setSearched(true);
    setLastQuery(text);

    try {
      const response = await searchKnowledge(
        text,
        topK
      );

      setResults(response.results || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      label: "Demo Documents",
      value: 7,
      icon: FileText,
      color: "bg-blue-100 text-blue-700",
    },
    {
      label: "Indexed Chunks",
      value: status?.indexed_chunks ?? "—",
      icon: Layers,
      color: "bg-violet-100 text-violet-700",
    },
    {
      label: "Vector Database",
      value: status?.vector_database ?? "—",
      icon: Database,
      color: "bg-teal-100 text-teal-700",
    },
    {
      label: "Index Status",
      value: statusLoading
        ? "Loading"
        : status?.status === "ready"
          ? "Ready"
          : status?.status === "empty"
            ? "Empty"
            : "Unavailable",
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Page heading */}

      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
          <Database size={28} />
        </div>

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Knowledge Base
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Explore and search internal engineering
            documents using semantic retrieval.
          </p>
        </div>
      </div>

      {/* Database statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-soft"
            >
              <div
                className={`mb-4 inline-flex rounded-lg p-2.5 ${item.color}`}
              >
                <Icon size={21} />
              </div>

              <p className="text-sm text-slate-500">
                {item.label}
              </p>

              <p className="mt-2 break-words text-2xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {statusError && (
        <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          {statusError}
        </div>
      )}

      {/* Embedding information */}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <Cpu
          size={20}
          className="text-blue-600"
        />

        <span className="text-sm font-semibold text-slate-700">
          Embedding Model
        </span>

        <span className="rounded-md bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {status?.embedding_model ||
            "all-MiniLM-L6-v2"}
        </span>

        <span className="text-xs text-slate-500">
          Local semantic search · No Claude API
          request required
        </span>
      </div>

      {/* Search workspace */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">

        <div className="mb-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <Search
              size={21}
              className="text-blue-600"
            />
            Semantic Document Search
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Search by meaning rather than exact
            keywords to find relevant document
            excerpts.
          </p>
        </div>

        <form onSubmit={handleSearch}>
          <div className="flex flex-wrap gap-3">

            <input
              type="text"
              value={query}
              maxLength={2000}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Search engineering documents..."
              className="min-w-[200px] flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <select
              aria-label="Number of search results"
              value={topK}
              onChange={(event) =>
                setTopK(Number(event.target.value))
              }
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700"
            >
              <option value={3}>3 results</option>
              <option value={5}>5 results</option>
              <option value={10}>10 results</option>
              <option value={20}>20 results</option>
            </select>

            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
            >
              {loading ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Search size={18} />
              )}

              Search
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">
            Try:
          </span>

          {examples.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setQuery(example)}
              className="rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-600 hover:border-blue-300 hover:bg-blue-50"
            >
              {example}
            </button>
          ))}
        </div>
      </section>

      {/* Loading */}

      {loading && (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-8 text-sm text-blue-700">
          <Loader2
            size={22}
            className="animate-spin"
          />
          Searching the vector database...
        </div>
      )}

      {/* Error */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle
            size={19}
            className="shrink-0"
          />
          {error}
        </div>
      )}

      {/* Search results */}

      {searched && !loading && !error && (
        <section className="space-y-4">

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Search Results
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {results.length} retrieved excerpts for
              {" “"}{lastQuery}{"”"}
            </p>
          </div>

          {results.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No document excerpts were returned.
            </div>
          )}

          {results.map((item, index) => {
            const metadata = item.metadata || {};

            const filename =
              item.filename ||
              metadata.filename ||
              "Document";

            const source =
              item.source ||
              metadata.source ||
              "";

            const category =
              item.category ||
              metadata.category ||
              "Knowledge";

            const excerpt =
              item.text ||
              item.content ||
              item.document ||
              item.excerpt ||
              item.chunk ||
              "";

            const similarity =
              typeof item.similarity === "number"
                ? item.similarity
                : null;

            return (
              <article
                key={index}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-soft"
              >

                <div className="flex flex-wrap items-start justify-between gap-3">

                  <div className="flex items-start gap-3">

                    <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                      <FileText size={21} />
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
                        Result {index + 1} · {category}
                      </p>

                      <h3 className="mt-1 font-semibold text-slate-900">
                        {filename}
                      </h3>

                      <p className="mt-1 break-all text-xs text-slate-400">
                        {source}
                      </p>
                    </div>
                  </div>

                  {similarity !== null && (
                    <div className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700">
                      Similarity:{" "}
                      {similarity.toFixed(3)}
                    </div>
                  )}
                </div>

                <div className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  {excerpt ||
                    "No excerpt returned by the API."}
                </div>
              </article>
            );
          })}

          <p className="text-xs text-slate-400">
            Similarity scores indicate semantic
            relevance, not factual accuracy or
            confidence.
          </p>
        </section>
      )}

      {/* Document library */}

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">
            Document Library
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Seven documents in the fictional
            engineering demonstration dataset.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <article
                key={category.name}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-soft"
              >

                <div
                  className={`mb-4 inline-flex rounded-xl p-3 ${category.color}`}
                >
                  <Icon size={23} />
                </div>

                <h3 className="font-semibold text-slate-900">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {category.description}
                </p>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <p className="break-all font-mono text-xs text-slate-400">
                    {category.file}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Information notice */}

      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
        <ShieldCheck
          size={20}
          className="shrink-0"
        />

        Document retrieval is performed locally.
        Search results should be verified against
        original engineering records before
        professional use.
      </div>
    </div>
  );
}