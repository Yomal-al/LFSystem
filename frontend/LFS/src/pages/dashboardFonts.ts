const FONTS = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap";

/** Loads the dashboard fonts beside the page. An @import in the CSS held the whole page back. */
export function loadDashboardFonts() {
  if (document.querySelector(`link[href="${FONTS}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = FONTS;
  document.head.append(link);
}
