export const latestWindow = 72 * 60 * 60 * 1000;

export function videoDescription(work, latestUpload, now = Date.now()) {
  const uploaded = Date.parse(work.uploadedAt);
  const age = now - uploaded;
  const latest = uploaded === latestUpload && age >= 0 && age < latestWindow;
  return `${latest ? "最新 · " : ""}${work.kind} / ${work.year} · ${work.duration}`;
}
