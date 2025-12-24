export function formatDateTime(iso) {
  if (!iso) return "No reminder";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Invalid date";
  return d.toLocaleString();
}
