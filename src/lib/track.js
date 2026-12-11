// Sends an event to Google Analytics when it is loaded. Does nothing otherwise.
export function track(event, params = {}) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", event, params);
}
