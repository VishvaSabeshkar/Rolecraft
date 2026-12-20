// Dates are stored in UTC. Pages show them in Sri Lanka time, the same clock as the daily limit.
// Formatted on the server, so the text is the same wherever the visitor is.
const colomboDateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Colombo",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

// "20 Dec 2026, 7:45 pm"
export function formatColomboDateTime(iso: string): string {
  return colomboDateTime.format(new Date(iso));
}
