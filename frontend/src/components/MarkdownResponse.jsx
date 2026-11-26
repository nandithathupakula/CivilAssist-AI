import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function MarkdownResponse({ content }) {
  return (
    <div className="break-words text-sm leading-relaxed text-slate-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-5 mt-6 border-b border-slate-200 pb-3 text-2xl font-bold text-slate-900">
              {children}
            </h1>
          ),

          h2: ({ children }) => (
            <h2 className="mb-3 mt-7 text-xl font-bold text-slate-900">
              {children}
            </h2>
          ),

          h3: ({ children }) => (
            <h3 className="mb-2 mt-5 text-lg font-semibold text-slate-800">
              {children}
            </h3>
          ),

          h4: ({ children }) => (
            <h4 className="mb-2 mt-4 font-semibold text-slate-800">
              {children}
            </h4>
          ),

          p: ({ children }) => (
            <p className="mb-4 leading-7">
              {children}
            </p>
          ),

          strong: ({ children }) => (
            <strong className="font-semibold text-slate-900">
              {children}
            </strong>
          ),

          ul: ({ children }) => (
            <ul className="mb-4 list-disc space-y-2 pl-6">
              {children}
            </ul>
          ),

          ol: ({ children }) => (
            <ol className="mb-4 list-decimal space-y-2 pl-6">
              {children}
            </ol>
          ),

          li: ({ children }) => (
            <li className="leading-7">
              {children}
            </li>
          ),

          table: ({ children }) => (
            <div className="my-5 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),

          thead: ({ children }) => (
            <thead className="bg-navy-900 text-white">
              {children}
            </thead>
          ),

          tbody: ({ children }) => (
            <tbody className="divide-y divide-slate-200">
              {children}
            </tbody>
          ),

          tr: ({ children }) => (
            <tr className="transition-colors">
              {children}
            </tr>
          ),

          th: ({ children }) => (
            <th className="min-w-[120px] px-4 py-3 font-semibold">
              {children}
            </th>
          ),

          td: ({ children }) => (
            <td className="border-r border-slate-100 px-4 py-3 align-top leading-relaxed">
              {children}
            </td>
          ),

          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-4 border-blue-500 bg-blue-50 p-4 text-slate-700">
              {children}
            </blockquote>
          ),

          hr: () => (
            <hr className="my-6 border-slate-200" />
          ),

          pre: ({ children }) => (
            <pre className="my-4 overflow-x-auto rounded-lg bg-slate-900 p-4 text-slate-100">
              {children}
            </pre>
          ),

          code: ({ children }) => (
            <code className="rounded bg-slate-500/10 px-1.5 py-0.5 font-mono text-xs">
              {children}
            </code>
          ),

          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 underline"
            >
              {children}
            </a>
          ),
        }}
      >
        {content || ""}
      </ReactMarkdown>
    </div>
  );
}