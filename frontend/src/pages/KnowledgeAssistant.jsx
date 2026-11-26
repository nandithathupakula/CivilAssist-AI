import { useState } from "react";

import {
  MessageSquare,
  Sparkles,
  Send,
  Loader2,
  FileText,
  Copy,
  Download,
  AlertCircle,
  ShieldCheck,
  Check,
  Database,
} from "lucide-react";

import {
  askKnowledgeAssistant,
  getErrorMessage,
} from "../services/api";

import MarkdownResponse from "../components/MarkdownResponse";

import {
  downloadMarkdown,
  copyToClipboard,
} from "../utils/download";

const exampleQuestions = [
  "Which projects demonstrate our transportation engineering experience?",

  "Who is qualified to serve as Project Manager for RFP-2026-014?",

  "Does David Chen meet the Kentucky PE requirements?",

  "What engineering software and technical capabilities does our company have?",
];

export default function KnowledgeAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] =
    useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const text = question.trim();

    if (!text || loading) return;

    setError("");
    setLoading(true);
    setQuestion("");

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: text,
      },
    ]);

    try {
      const result =
        await askKnowledgeAssistant(text);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result.answer,
          sources: result.sources || [],
          model: result.model,
          usage: result.usage,
          truncated: result.truncated,
        },
      ]);
    } catch (err) {
      setError(getErrorMessage(err));
      setQuestion(text);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (content, index) => {
    try {
      await copyToClipboard(content);

      setCopiedIndex(index);

      setTimeout(() => {
        setCopiedIndex(null);
      }, 2000);
    } catch {
      setError("Unable to copy the response.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page heading */}

      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-teal-100 p-3 text-teal-700">
          <MessageSquare size={27} />
        </div>

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Knowledge Assistant
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Ask questions across your engineering
            knowledge base and receive
            evidence-based answers.
          </p>
        </div>
      </div>

      {/* Knowledge base information */}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <Database
          size={19}
          className="text-teal-600"
        />

        <span className="text-sm font-medium text-slate-700">
          Retrieval-Augmented Generation
        </span>

        <span className="text-xs text-slate-400">
          Local embeddings · ChromaDB · Claude
        </span>
      </div>

      {/* Chat workspace */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
        <div className="min-h-[380px] space-y-6 p-6">

          {messages.length === 0 && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                <Sparkles size={30} />
              </div>

              <h2 className="text-xl font-bold text-slate-900">
                What would you like to know?
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                Explore company capabilities,
                project experience, personnel
                qualifications and RFP requirements.
              </p>

              <div className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-2">
                {exampleQuestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuestion(item)}
                    className="rounded-xl border border-slate-200 p-4 text-left text-sm leading-relaxed text-slate-600 transition hover:border-teal-300 hover:bg-teal-50"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div key={index}>
              {message.role === "user" ? (
                <div className="flex justify-end">
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-navy-900 px-5 py-4 text-sm leading-relaxed text-white">
                    {message.content}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Sparkles
                        size={18}
                        className="text-teal-600"
                      />

                      <span className="text-sm font-semibold text-slate-800">
                        CivilAssist AI
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        title="Copy response"
                        aria-label="Copy response"
                        onClick={() =>
                          handleCopy(
                            message.content,
                            index
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:text-blue-600"
                      >
                        {copiedIndex === index ? (
                          <Check size={16} />
                        ) : (
                          <Copy size={16} />
                        )}
                      </button>

                      <button
                        type="button"
                        title="Download response"
                        aria-label="Download response"
                        onClick={() =>
                          downloadMarkdown(
                            message.content,
                            `knowledge-response-${index}.md`
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:text-blue-600"
                      >
                        <Download size={16} />
                      </button>
                    </div>
                  </div>

                  <MarkdownResponse
                    content={message.content}
                  />

                  {message.truncated && (
                    <div className="my-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                      This response is incomplete.
                      Ask a narrower question.
                    </div>
                  )}

                  {message.sources?.length > 0 && (
                    <div className="mt-5 border-t border-slate-200 pt-5">
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                        <FileText size={17} />
                        Retrieved Sources
                      </h3>

                      <div className="space-y-2">
                        {message.sources.map(
                          (source, sourceIndex) => (
                            <details
                              key={sourceIndex}
                              className="rounded-lg border border-slate-200 bg-white p-3"
                            >
                              <summary className="cursor-pointer text-sm font-medium text-slate-700">
                                Source {source.source_id}
                                {" · "}
                                {source.filename}
                              </summary>

                              <p className="mt-2 break-all text-xs text-slate-400">
                                {source.source}
                              </p>

                              {typeof source.similarity ===
                                "number" && (
                                <p className="mt-2 text-xs text-teal-700">
                                  Retrieval similarity:{" "}
                                  {source.similarity.toFixed(3)}
                                </p>
                              )}

                              <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                                {source.excerpt}
                              </p>
                            </details>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {message.usage && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-200 pt-4 text-xs text-slate-400">
                      <span>{message.model}</span>

                      <span>
                        Input:{" "}
                        {message.usage.input_tokens}
                      </span>

                      <span>
                        Output:{" "}
                        {message.usage.output_tokens}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 rounded-xl bg-teal-50 p-5 text-sm text-teal-700">
              <Loader2
                size={21}
                className="animate-spin"
              />

              Searching documents and generating
              an evidence-based response...
            </div>
          )}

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
        </div>

        {/* Question input */}

        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200 p-5"
        >
          <div className="flex items-end gap-3">
            <textarea
              value={question}
              onChange={(event) =>
                setQuestion(event.target.value)
              }
              placeholder="Ask about projects, personnel, RFPs or company capabilities..."
              rows={3}
              maxLength={10000}
              className="w-full resize-y rounded-xl border border-slate-300 p-4 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            />

            <button
              type="submit"
              disabled={
                loading || !question.trim()
              }
              className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-40"
            >
              {loading ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Send size={18} />
              )}

              Ask AI
            </button>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Responses are generated using retrieved
            documents and may require verification.
          </p>
        </form>
      </section>

      {/* Responsible AI notice */}

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <ShieldCheck
          size={20}
          className="shrink-0"
        />

        AI-generated answers do not replace
        qualified engineering judgment.
        Verify important claims against the
        original source documents.
      </div>
    </div>
  );
}