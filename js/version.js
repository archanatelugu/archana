// The one place to bump for a release: year.month.day.NN (NN = that day's release count, two digits).
// The app shows it (footer, settings, contact mail) and sw.js names its offline cache after it, so a new value = phones update.
// note: internal changelog line, never shown. te / en (optional): a short message for the "new version ready" prompt; leave out for no message.
const RELEASE = { v: "2026.12.09.09", note: "Update now: one tap goes to the newest release (newer downloads applied without asking for 5 min, max 3 switches)" };
