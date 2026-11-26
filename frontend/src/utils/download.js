export function downloadFile(
  content,
  filename,
  mimeType
) {
  const blob = new Blob([content], {
    type: mimeType,
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export function downloadMarkdown(
  content,
  filename = "civilassist-report.md"
) {
  downloadFile(
    content,
    filename,
    "text/markdown;charset=utf-8"
  );
}

export function downloadJSON(
  content,
  filename = "civilassist-report.json"
) {
  downloadFile(
    JSON.stringify(content, null, 2),
    filename,
    "application/json;charset=utf-8"
  );
}

export async function copyToClipboard(content) {
  await navigator.clipboard.writeText(content);
}