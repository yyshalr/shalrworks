export function formatDuration(duration) {
  if (!Number.isFinite(duration) || duration < 0) return null;

  const totalSeconds = Math.floor(duration);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const paddedMinutes = String(minutes).padStart(2, "0"); // taste-skill-ignore
  const paddedSeconds = String(seconds).padStart(2, "0"); // taste-skill-ignore

  return hours > 0
    ? `${hours}:${paddedMinutes}:${paddedSeconds}`
    : `${paddedMinutes}:${paddedSeconds}`;
}
