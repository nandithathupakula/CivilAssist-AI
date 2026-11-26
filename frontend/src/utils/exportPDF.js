export function exportPDF({
  title,
  reportElement,
  model,
  sources = [],
}) {
  if (!reportElement) {
    throw new Error("No report is available to export.");
  }

  const printWindow = window.open(
    "",
    "_blank",
    "width=1000,height=800"
  );

  if (!printWindow) {
    throw new Error(
      "Please allow pop-ups to export the PDF."
    );
  }

  const escapeHTML = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character]
    );

  const reportTitle = escapeHTML(title);
  const modelName = escapeHTML(model || "Not recorded");

  const generatedDate = new Date().toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  const sourceList = sources
    .map(
      (source) => `
        <li>
          <strong>
            Source ${escapeHTML(source.source_id)}:
            ${escapeHTML(source.filename)}
          </strong>
          <div class="source-path">
            ${escapeHTML(source.source)}
          </div>
        </li>
      `
    )
    .join("");

  const reportClone = reportElement.cloneNode(true);

  reportClone
    .querySelectorAll(
      "script, iframe, object, embed, img, button, input"
    )
    .forEach((element) => element.remove());

  reportClone
    .querySelectorAll("*")
    .forEach((element) => {
      Array.from(element.attributes).forEach(
        (attribute) => {
          if (
            attribute.name.startsWith("on") ||
            attribute.name === "style"
          ) {
            element.removeAttribute(attribute.name);
          }
        }
      );
    });

  const reportHTML = reportClone.innerHTML;

  printWindow.document.open();

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />

        <meta
          http-equiv="Content-Security-Policy"
          content="default-src 'none'; style-src 'unsafe-inline';"
        />

        <title>${reportTitle}</title>

        <style>
          @page {
            size: A4;
            margin: 18mm;
          }

          * {
            box-sizing: border-box;
          }

          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #263548;
            font-size: 11pt;
            line-height: 1.6;
            margin: 0;
            background: white;
          }

          .header {
            border-bottom: 3px solid #2563eb;
            padding-bottom: 20px;
            margin-bottom: 24px;
          }

          .brand {
            color: #10243b;
            font-size: 25px;
            font-weight: bold;
            letter-spacing: -0.5px;
          }

          .tagline {
            color: #64748b;
            font-size: 10px;
            letter-spacing: 2px;
            text-transform: uppercase;
          }

          .company {
            margin-top: 15px;
            font-size: 12px;
            color: #475569;
          }

          .report-title {
            font-size: 26px;
            line-height: 1.3;
            color: #10243b;
            margin: 24px 0 12px;
          }

          .metadata {
            color: #64748b;
            font-size: 10px;
            margin-bottom: 20px;
          }

          .draft {
            background: #fff7ed;
            border: 1px solid #fed7aa;
            color: #9a3412;
            padding: 12px;
            margin-bottom: 24px;
            font-size: 10px;
            font-weight: bold;
          }

          h1, h2, h3, h4 {
            color: #10243b;
            break-after: avoid;
            page-break-after: avoid;
          }

          h1 {
            font-size: 21px;
          }

          h2 {
            font-size: 17px;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 6px;
            margin-top: 24px;
          }

          h3 {
            font-size: 14px;
            margin-top: 20px;
          }

          h4 {
            font-size: 12px;
          }

          p {
            margin: 8px 0 14px;
            orphans: 3;
            widows: 3;
          }

          ul, ol {
            padding-left: 24px;
          }

          li {
            margin-bottom: 5px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin: 16px 0;
            font-size: 9px;
            table-layout: auto;
          }

          thead {
            display: table-header-group;
          }

          th {
            background: #10243b;
            color: white;
            text-align: left;
            padding: 9px;
            border: 1px solid #cbd5e1;
          }

          td {
            padding: 8px;
            border: 1px solid #cbd5e1;
            vertical-align: top;
            overflow-wrap: anywhere;
          }

          tr {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          tbody tr:nth-child(even) {
            background: #f8fafc;
          }

          blockquote {
            border-left: 3px solid #2563eb;
            padding: 10px 15px;
            background: #eff6ff;
            margin: 16px 0;
          }

          strong {
            color: #10243b;
          }

          pre, code {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            font-family: monospace;
          }

          hr {
            border: none;
            border-top: 1px solid #cbd5e1;
            margin: 20px 0;
          }

          .sources {
            margin-top: 30px;
            border-top: 2px solid #2563eb;
            padding-top: 15px;
          }

          .sources li {
            break-inside: avoid;
            margin-bottom: 12px;
          }

          .source-path {
            color: #64748b;
            font-size: 9px;
            overflow-wrap: anywhere;
          }

          .footer {
            border-top: 1px solid #cbd5e1;
            margin-top: 30px;
            padding-top: 12px;
            font-size: 9px;
            color: #64748b;
          }

          @media screen {
            body {
              max-width: 210mm;
              margin: 25px auto;
              padding: 18mm;
              box-shadow: 0 0 20px #00000015;
            }
          }

          @media print {
            body {
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
          }
        </style>
      </head>

      <body>

        <header class="header">
          <div class="brand">
            CivilAssist AI
          </div>

          <div class="tagline">
            Engineering Intelligence
          </div>

          <div class="company">
            Crestline Civil Engineering
            | Prototype Workspace
          </div>
        </header>

        <h1 class="report-title">
          ${reportTitle}
        </h1>

        <div class="metadata">
          Exported: ${escapeHTML(generatedDate)}
          <br />
          AI Model: ${modelName}
        </div>

        <div class="draft">
          DRAFT — FOR HUMAN REVIEW ONLY
          <br />
          AI-generated content using fictional
          engineering demonstration data.
          Not approved for professional submission.
        </div>

        <main>
          ${reportHTML}
        </main>

        ${
          sourceList
            ? `
              <section class="sources">
                <h2>Supporting Documents</h2>
                <ol>${sourceList}</ol>
              </section>
            `
            : ""
        }

        <footer class="footer">
          Generated using CivilAssist AI.
          All engineering findings, qualifications,
          technical claims and compliance assessments
          require qualified human verification.
        </footer>

      </body>
    </html>
  `);

  printWindow.document.close();

  setTimeout(() => {
    if (!printWindow.closed) {
      printWindow.focus();
      printWindow.print();
    }
  }, 500);
}