import type { ReactNode } from "react";

/* The real marks of the tools Pulse connects to, in their own colours, so a connector looks like
   the app it connects. Each is the owner's logo, used only to name that product.
   Sources: the "logos" set (gilbarbara/logos, CC0) and Simple Icons (CC0). Generated, so add a tool
   by adding an entry of the same shape: its viewBox, the tile colour its app icon sits on, and its
   drawing. Keys are the tool's name in lower case with no spaces. */
/* `body` takes a prefix for its gradient ids, so two copies of one logo on a page never share an id. */
export type Mark = { name: string; viewBox: string; tile: string; body: (p: string) => ReactNode };

export const MARKS: Record<string, Mark> = {
  gmail: {
    name: "Gmail",
    viewBox: "0 0 256 204",
    tile: "#fff",
    body: (p) => (
      <>
        <defs>
          <linearGradient id={p + "bmgmailSVGHzDbHcwG"} x1="165" x2="165" y1="44" y2="166" gradientUnits="userSpaceOnUse">
            <stop stopColor="#60d673" />
            <stop offset=".17" stopColor="#42c868" />
            <stop offset=".39" stopColor="#0ebc5f" />
            <stop offset=".62" stopColor="#00a9bb" />
            <stop offset=".86" stopColor="#3c90ff" />
            <stop offset="1" stopColor="#3186ff" />
          </linearGradient>
          <linearGradient id={p + "bmgmailSVG41ATXboZ"} x1="8" x2="184" y1="46.13" y2="46.13" gradientUnits="userSpaceOnUse">
            <stop offset=".08" stopColor="#ff63a0" />
            <stop offset=".3" stopColor="#fc413d" />
            <stop offset=".5" stopColor="#fc413d" />
            <stop offset=".65" stopColor="#fc413d" />
            <stop offset=".72" stopColor="#fc5c30" />
            <stop offset=".86" stopColor="#feb10c" />
            <stop offset=".91" stopColor="#fec700" />
            <stop offset=".96" stopColor="#ffdb0f" />
          </linearGradient>
        </defs>
        <path fill={"url(#" + p + "bmgmailSVGHzDbHcwG)"} d="M146 44h38v110c0 6.627-5.373 12-12 12h-20a6 6 0 0 1-6-6z" transform="translate(-11.636 -37.818)scale(1.45454)" />
        <path fill="#fc413d" d="M55.273 26.182H0v160c0 9.638 7.816 17.454 17.455 17.454h29.09a8.727 8.727 0 0 0 8.728-8.728z" />
        <path fill={"url(#" + p + "bmgmailSVG41ATXboZ)"} d="M39.226 30.456c-8.033-6.752-20.018-5.714-26.77 2.319c-6.752 8.032-5.714 20.017 2.319 26.77l76.078 63.949a8 8 0 0 0 10.295 0l76.078-63.95c8.032-6.752 9.07-18.737 2.318-26.77c-6.752-8.032-18.737-9.07-26.769-2.318L96 78.18z" transform="translate(-11.636 -37.818)scale(1.45454)" />
      </>
    ),
  },
  whatsapp: {
    name: "WhatsApp",
    viewBox: "0 0 256 258",
    tile: "#fff",
    body: (p) => (
      <>
        <defs>
          <linearGradient id={p + "bmwhatsappSVGK3KZq49U"} x1="50%" x2="50%" y1="100%" y2="0%">
            <stop offset="0%" stopColor="#1faf38" />
            <stop offset="100%" stopColor="#60d669" />
          </linearGradient>
          <linearGradient id={p + "bmwhatsappSVGefMkoEOd"} x1="50%" x2="50%" y1="100%" y2="0%">
            <stop offset="0%" stopColor="#f9f9f9" />
            <stop offset="100%" stopColor="#fff" />
          </linearGradient>
        </defs>
        <path fill={"url(#" + p + "bmwhatsappSVGK3KZq49U)"} d="M5.463 127.456c-.006 21.677 5.658 42.843 16.428 61.499L4.433 252.697l65.232-17.104a123 123 0 0 0 58.8 14.97h.054c67.815 0 123.018-55.183 123.047-123.01c.013-32.867-12.775-63.773-36.009-87.025c-23.23-23.25-54.125-36.061-87.043-36.076c-67.823 0-123.022 55.18-123.05 123.004" />
        <path fill={"url(#" + p + "bmwhatsappSVGefMkoEOd)"} d="M1.07 127.416c-.007 22.457 5.86 44.38 17.014 63.704L0 257.147l67.571-17.717c18.618 10.151 39.58 15.503 60.91 15.511h.055c70.248 0 127.434-57.168 127.464-127.423c.012-34.048-13.236-66.065-37.3-90.15C194.633 13.286 162.633.014 128.536 0C58.276 0 1.099 57.16 1.071 127.416m40.24 60.376l-2.523-4.005c-10.606-16.864-16.204-36.352-16.196-56.363C22.614 69.029 70.138 21.52 128.576 21.52c28.3.012 54.896 11.044 74.9 31.06c20.003 20.018 31.01 46.628 31.003 74.93c-.026 58.395-47.551 105.91-105.943 105.91h-.042c-19.013-.01-37.66-5.116-53.922-14.765l-3.87-2.295l-40.098 10.513z" />
        <path fill="#fff" d="M96.678 74.148c-2.386-5.303-4.897-5.41-7.166-5.503c-1.858-.08-3.982-.074-6.104-.074c-2.124 0-5.575.799-8.492 3.984c-2.92 3.188-11.148 10.892-11.148 26.561s11.413 30.813 13.004 32.94c1.593 2.123 22.033 35.307 54.405 48.073c26.904 10.609 32.379 8.499 38.218 7.967c5.84-.53 18.844-7.702 21.497-15.139c2.655-7.436 2.655-13.81 1.859-15.142c-.796-1.327-2.92-2.124-6.105-3.716s-18.844-9.298-21.763-10.361c-2.92-1.062-5.043-1.592-7.167 1.597c-2.124 3.184-8.223 10.356-10.082 12.48c-1.857 2.129-3.716 2.394-6.9.801c-3.187-1.598-13.444-4.957-25.613-15.806c-9.468-8.442-15.86-18.867-17.718-22.056c-1.858-3.184-.199-4.91 1.398-6.497c1.431-1.427 3.186-3.719 4.78-5.578c1.588-1.86 2.118-3.187 3.18-5.311c1.063-2.126.531-3.986-.264-5.579c-.798-1.593-6.987-17.343-9.819-23.64" />
      </>
    ),
  },
  excel: {
    /* Simplified drawing of the Excel app icon (approximation, not the vector file). */
    name: "Excel",
    viewBox: "0 0 32 32",
    tile: "#fff",
    body: () => (
      <>
        <path fill="#185C37" d="M10 4h18a1 1 0 0 1 1 1v6H9V5a1 1 0 0 1 1-1z" />
        <path fill="#21A366" d="M9 11h20v7H9z" />
        <path fill="#107C41" d="M9 18h20v8a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1z" />
        <path fill="#33C481" d="M19 4h9a1 1 0 0 1 1 1v6H19z" />
        <rect x="2" y="8" width="16" height="16" rx="1.5" fill="#107C41" />
        <path fill="#fff" d="M5.6 12h2.7l1.7 3 1.7-3h2.6l-2.9 4 2.9 4h-2.7L10 16.9 8.3 20H5.7l2.9-4z" />
      </>
    ),
  },
  onedrive: {
    /* Simplified drawing of the OneDrive cloud (approximation, not the vector file). */
    name: "OneDrive",
    viewBox: "0 0 32 32",
    tile: "#fff",
    body: () => (
      <>
        <circle cx="13" cy="15" r="7" fill="#0364B8" />
        <circle cx="20" cy="14" r="6" fill="#0078D4" />
        <circle cx="24.5" cy="19" r="4.5" fill="#1490DF" />
        <rect x="6" y="17" width="23.5" height="7" rx="3.5" fill="#28A8EA" />
      </>
    ),
  },
  dropbox: {
    name: "Dropbox",
    viewBox: "0 0 24 24",
    tile: "#fff",
    body: () => (
      <>
        <path fill="#0061FF" d="M6 1.807L0 5.629l6 3.822 6.001-3.822L6 1.807zM18 1.807l-6 3.822 6 3.822 6-3.822-6-3.822zM0 13.274l6 3.822 6.001-3.822L6 9.452l-6 3.822zM18 9.452l-6 3.822 6 3.822 6-3.822-6-3.822zM6 18.371l6.001 3.822 6-3.822-6-3.822L6 18.371z" />
      </>
    ),
  },
  bankfeed: {
    /* Not a brand: a plain bank glyph for the proposed bank feed, which is simulated in this demo. */
    name: "Bank feed (simulated)",
    viewBox: "0 0 24 24",
    tile: "#fff",
    body: () => (
      <>
        <path fill="#35564C" d="M12 2.5 2.5 7.5V9.5h19V7.5z" />
        <path fill="#35564C" d="M4.5 11h2.5v7H4.5zM10.75 11h2.5v7h-2.5zM17 11h2.5v7H17z" />
        <path fill="#35564C" d="M2.5 19.5h19v2h-19z" />
      </>
    ),
  },
};

/** The mark for a tool, by id or by the name people write ("WhatsApp", "whatsapp", "WhatsApp Business"). */
export const markOf = (tool: string): Mark | undefined => {
  const key = String(tool || "").trim().toLowerCase().replace(/\s+/g, "");
  return MARKS[key] || MARKS[key.replace(/business$/, "")];
};
