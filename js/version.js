// The one place to bump for a release: year.month.day.NN (NN = that day's release count, two digits).
// The app shows it (footer, settings, contact mail) and sw.js names its offline cache after it, so a new value = phones update.
// note: internal changelog line, never shown. te / en (optional): a short message for the "new version ready" prompt; leave out for no message.
const RELEASE = { v: "2026.12.09.03", note: "Release to show the reminders message in the update prompt (first version that can read it)",
  te: "ఇప్పుడు పూజ, పండుగ రిమైండర్లు నోటిఫికేషన్లుగా పొందవచ్చు (అమరికలు → రిమైండర్లు)", en: "You can now get pooja and festival reminders as notifications (Settings → Reminders)" };
