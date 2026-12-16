import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Database,
  FileSearch,
  Loader2,
  LockKeyhole,
  RefreshCw,
  Send,
  Shield,
  Sparkles,
  Terminal,
} from "lucide-react";

import intelligenceService from "../../services/intelligenceService";
import useAuth from "../../hooks/useAuth";

const suggestedQuestions = [
  "Explain the CIA Triad and how it protects an organization.",
  "What are the most common web application security vulnerabilities?",
  "Explain phishing attacks and how to detect them.",
  "What are the main steps in incident response?",
];

function formatSimilarity(value) {
  if (typeof value !== "number") return "N/A";
  return `${(value * 100).toFixed(1)}%`;
}

export default function ThreatIntelligence() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [knowledge, setKnowledge] = useState(null);

  const [loading, setLoading] = useState(false);
  const [knowledgeLoading, setKnowledgeLoading] = useState(true);
  const [ingesting, setIngesting] = useState(false);

  const [error, setError] = useState("");
  const [knowledgeError, setKnowledgeError] = useState("");
  const [ingestMessage, setIngestMessage] = useState("");

  const loadKnowledge = useCallback(async () => {
    setKnowledgeLoading(true);
    setKnowledgeError("");

    try {
      const data = await intelligenceService.getKnowledge();
      setKnowledge(data);
    } catch (err) {
      setKnowledgeError(
        err.response?.data?.detail ||
          "Unable to load knowledge-base information."
      );
    } finally {
      setKnowledgeLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKnowledge();
  }, [loadKnowledge]);

  const handleAsk = async (event) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (trimmedQuestion.length < 3 || loading) return;

    setLoading(true);
    setError("");
    setAnswer(null);

    try {
      const result = await intelligenceService.ask(trimmedQuestion);
      setAnswer(result);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "The AI service could not process your question. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleIngest = async () => {
    if (!isAdmin || ingesting) return;

    setIngesting(true);
    setIngestMessage("");
    setError("");

    try {
      const result = await intelligenceService.ingest();

      setIngestMessage(
        `Knowledge base updated successfully. ${result.chunks_indexed ?? 0} chunks indexed.`
      );

      await loadKnowledge();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Knowledge ingestion failed. Check administrator permissions and backend logs."
      );
    } finally {
      setIngesting(false);
    }
  };

  const selectQuestion = (value) => {
    setQuestion(value);
    setAnswer(null);
    setError("");
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
            <Shield size={15} />
            CyberShield AI / Intelligence
          </div>

          <h1 className="text-2xl font-bold text-white md:text-3xl">
            Threat Intelligence Center
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Investigate cybersecurity questions with AI-powered retrieval,
            contextual knowledge, and traceable source references.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            RAG Intelligence
          </span>

          <button
            type="button"
            onClick={loadKnowledge}
            disabled={knowledgeLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-blue-500/50 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={knowledgeLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="dashboard-card p-5">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
              <Database size={21} />
            </div>
            <span className="text-xs text-slate-500">Vector database</span>
          </div>

          <div className="mt-4">
            <p className="text-2xl font-bold text-white">
              {knowledgeLoading
                ? "..."
                : knowledge?.total_chunks ?? "—"}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Indexed knowledge chunks
            </p>
          </div>
        </div>

        <div className="dashboard-card p-5">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400">
              <BrainCircuit size={21} />
            </div>
            <span className="text-xs text-slate-500">AI engine</span>
          </div>

          <div className="mt-4">
            <p className="text-lg font-bold text-white">RAG + Groq</p>
            <p className="mt-1 text-sm text-slate-400">
              Retrieval-augmented generation
            </p>
          </div>
        </div>

        <div className="dashboard-card p-5 sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
              <Activity size={21} />
            </div>
            <span className="text-xs text-slate-500">Knowledge collection</span>
          </div>

          <div className="mt-4">
            <p className="truncate text-lg font-bold text-white">
              {knowledgeLoading
                ? "Loading..."
                : knowledge?.collection ?? "Unavailable"}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              {knowledgeError ? "Connection unavailable" : "ChromaDB collection"}
            </p>
          </div>
        </div>
      </div>

      {/* Knowledge status */}
      {knowledgeError && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Knowledge status unavailable</p>
            <p className="mt-1 text-amber-200/70">{knowledgeError}</p>
          </div>
        </div>
      )}

      {ingestMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-300">
          <CheckCircle2 size={18} />
          {ingestMessage}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Request failed</p>
            <p className="mt-1 text-red-200/70">{error}</p>
          </div>
        </div>
      )}

      {/* Main workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="dashboard-card min-w-0 overflow-hidden">
          <div className="border-b border-slate-800 p-5 md:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                <Sparkles size={22} />
              </div>
              <div>
                <h2 className="font-semibold text-white">
                  AI Security Investigation
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Ask questions using your indexed cybersecurity knowledge.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-5 p-5 md:p-6">
            <form onSubmit={handleAsk}>
              <label
                htmlFor="intelligence-question"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Investigation question
              </label>

              <textarea
                id="intelligence-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Example: How can an organization detect and respond to phishing attacks?"
                rows={4}
                maxLength={2000}
                className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950/70 p-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
              />

              <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <p className="text-xs text-slate-500">
                  {question.length}/2000 characters
                </p>

                <button
                  type="submit"
                  disabled={loading || question.trim().length < 3}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Investigating...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Analyze with AI
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Suggested questions */}
            <div>
              <div className="mb-3 flex items-center gap-2">
                <FileSearch size={15} className="text-blue-400" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Suggested investigations
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {suggestedQuestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => selectQuestion(item)}
                    className="group flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-left text-xs leading-5 text-slate-400 transition hover:border-blue-500/40 hover:bg-blue-500/5 hover:text-slate-200"
                  >
                    <span>{item}</span>
                    <ArrowUpRight
                      size={15}
                      className="mt-0.5 shrink-0 text-slate-600 transition group-hover:text-blue-400"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Answer */}
            <div className="border-t border-slate-800 pt-5">
              <div className="mb-4 flex items-center gap-2">
                <Terminal size={17} className="text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">
                  Investigation results
                </h3>
              </div>

              {loading && (
                <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/40 text-center">
                  <Loader2 size={27} className="animate-spin text-blue-400" />
                  <p className="mt-3 text-sm font-medium text-slate-300">
                    Analyzing your question...
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Retrieving relevant knowledge and generating an answer.
                  </p>
                </div>
              )}

              {!loading && !answer && (
                <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/30 px-5 text-center">
                  <div className="rounded-full bg-slate-800/70 p-3 text-slate-500">
                    <BrainCircuit size={24} />
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-300">
                    No investigation yet
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
                    Submit a question to receive an AI-generated answer
                    supported by retrieved knowledge.
                  </p>
                </div>
              )}

              {!loading && answer && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.04] p-4 md:p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300">
                        <Sparkles size={15} />
                        AI Analysis
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          answer.grounded
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {answer.grounded
                          ? "Retrieved context used"
                          : "Insufficient supporting context"}
                      </span>
                    </div>

                    <div className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
                      {answer.answer}
                    </div>

                    {answer.model && (
                      <p className="mt-4 border-t border-slate-800 pt-3 text-[11px] text-slate-500">
                        Model: {answer.model}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="flex items-center gap-2 text-sm font-semibold text-white">
                        <BookOpen size={16} className="text-cyan-400" />
                        Retrieved sources
                      </h4>
                      <span className="text-xs text-slate-500">
                        {answer.sources?.length ?? 0} sources
                      </span>
                    </div>

                    {answer.sources?.length > 0 ? (
                      <div className="space-y-2">
                        {answer.sources.map((source, index) => (
                          <div
                            key={`${source.source}-${source.chunk_index}-${index}`}
                            className="rounded-xl border border-slate-800 bg-slate-950/40 p-4"
                          >
                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-200">
                                  {source.section || "Knowledge source"}
                                </p>
                                <p className="mt-1 truncate text-xs text-slate-500">
                                  {source.source}
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center gap-2">
                                <span className="rounded-md bg-cyan-500/10 px-2 py-1 text-[11px] text-cyan-300">
                                  Similarity {formatSimilarity(source.similarity)}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  Chunk #{source.chunk_index ?? "—"}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-xl border border-slate-800 p-4 text-xs text-slate-500">
                        No source references were returned for this answer.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right sidebar */}
        <aside className="space-y-5">
          <div className="dashboard-card p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                <Database size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-white">Knowledge Base</h3>
                <p className="text-xs text-slate-500">ChromaDB vector store</p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs text-slate-400">Collection</span>
                <span className="max-w-[150px] truncate text-xs text-slate-200">
                  {knowledge?.collection || "—"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Indexed chunks</span>
                <span className="text-sm font-semibold text-white">
                  {knowledge?.total_chunks ?? "—"}
                </span>
              </div>
            </div>

            {isAdmin ? (
              <button
                type="button"
                onClick={handleIngest}
                disabled={ingesting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-xs font-semibold text-blue-300 transition hover:bg-blue-500/20 disabled:opacity-50"
              >
                {ingesting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Indexing documents...
                  </>
                ) : (
                  <>
                    <RefreshCw size={15} />
                    Re-index knowledge base
                  </>
                )}
              </button>
            ) : (
              <div className="mt-5 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/40 p-3 text-xs text-slate-500">
                <LockKeyhole size={14} />
                Knowledge ingestion is admin-only.
              </div>
            )}
          </div>

          <div className="dashboard-card p-5">
            <div className="flex items-center gap-2">
              <Shield size={18} className="text-emerald-400" />
              <h3 className="font-semibold text-white">Investigation Guidelines</h3>
            </div>

            <ul className="mt-4 space-y-3 text-xs leading-5 text-slate-400">
              <li className="flex gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-400" />
                Answers use retrieved knowledge from the configured collection.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-400" />
                Review source sections and similarity scores before relying on an answer.
              </li>
              <li className="flex gap-2">
                <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-400" />
                Similarity is a retrieval score, not proof that a threat is real.
              </li>
              <li className="flex gap-2">
                <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-400" />
                The current knowledge base is not a live threat-intelligence feed.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-blue-500/15 bg-gradient-to-br from-blue-500/10 to-cyan-500/[0.03] p-5">
            <div className="flex items-center gap-2 text-blue-300">
              <BrainCircuit size={18} />
              <span className="text-sm font-semibold">CyberShield AI</span>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              Retrieval-Augmented Generation combines semantic search with
              language-model responses to help investigate cybersecurity topics.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
