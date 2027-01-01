// Single source for store details. Change these values here, not in pages.
export const STORE = {
  name: "Sadaat Electrical Store",
  phone: "+923429619908",
  phoneLabel: "+92 342 9619908",
  whatsapp: "923429619908",
  email: "sayyadzada@hotmail.com",
  address: "Faizabad Rd, Saidu Sharif, 19130, Pakistan",
  area: "Saidu Sharif, Khyber Pakhtunkhwa",
  mapsUrl: "https://www.google.com/maps/place/?q=place_id:ChIJYy1g4yg93DgR_9CdD-FzBQc",
  // Live Google Map embed for the store (owner-provided iframe)
  mapsEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d873.450386853641!2d72.35236094850237!3d34.75878110924138!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38dc3d28e3602d63%3A0x70573e10f9dd0ff!2zU2FkYWF0IEVsZWN0cmljYWwgU3RvcmUg2LPYp9iv2KfYqiDYp9mE24zaqdm52LHbjNqp2YQg2LPZudmI2LE!5e1!3m2!1sen!2s!4v1796991843464!5m2!1sen!2s",
  // Opening hours from the Google Business listing.
  hours: [
    { days: "Monday - Thursday", open: 8, close: 19 },
    { days: "Friday", open: null, close: null },
    { days: "Saturday", open: 8, close: 19 },
    { days: "Sunday", open: 8, close: 19 },
  ],
};

// Canonical public origin. The default Vercel alias is used until the custom
// domain is purchased. To switch domains later: change SITE_URL here, then
// regenerate public/sitemap.xml and update the absolute URLs hardcoded in
// index.html, public/robots.txt and public/llms.txt.
export const SITE_URL = "https://sadaatelectricalstore.vercel.app";

export const SITE_NAME = "Sadaat Electrical Store";

// Service area — Swat district only. Owner to confirm exact delivery scope.
export const STORE_SERVICE_AREA = "Mingora, Saidu Sharif, Matta, Kabal, Khwaza Khela, Bahrain and Kalam (Swat district, KPK, Pakistan)";
export const STORE_SERVICE_AREA_SHORT = "Mingora, Saidu Sharif and all of Swat district";

// Single JSON-LD node id for the one store business, so the static shell
// entity, the contact page and product sellers all merge into one node.
export const STORE_ENTITY_ID = `${SITE_URL}/#store`;

export const STORE_SAME_AS = ["https://www.facebook.com/SadaatElectricalStore"];

export const STORE_LOGO_URL = `${SITE_URL}/sadaat-electric-store-logo.png`;

export const absoluteUrl = (path = "/") =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const toLabel = (hour24) => {
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12} ${suffix}`;
};

export const HOURS_TEXT = "Open 8 AM to 7 PM, Friday closed";

// Finds the next day that is open, starting after today.
function nextOpenLabel(day) {
  for (let step = 1; step <= 7; step++) {
    const probe = (day + step) % 7;
    const row = STORE.hours.find((item) => item.days.includes(DAY_NAMES[probe]));
    if (row && row.open !== null) {
      return `Opens ${toLabel(row.open)} ${step === 1 ? "tomorrow" : DAY_NAMES[probe]}`;
    }
  }
  return "Call us for the next opening time";
}

// Returns { isOpen, text } for the current local time.
export function getOpenState(now = new Date()) {
  const day = now.getDay();
  const today = STORE.hours.find((row) => row.days.includes(DAY_NAMES[day]));
  const minutes = now.getHours() * 60 + now.getMinutes();
  const open = today?.open ?? null;
  const close = today?.close ?? null;

  if (open === null || close === null) {
    return { isOpen: false, text: `Closed today. ${nextOpenLabel(day)}` };
  }
  if (minutes < open * 60) {
    return { isOpen: false, text: `Closed now. Opens ${toLabel(open)} today` };
  }
  if (minutes >= close * 60) {
    return { isOpen: false, text: `Closed now. ${nextOpenLabel(day)}` };
  }
  return { isOpen: true, text: `Open now. Closes ${toLabel(close)}` };
}

export const hourRows = STORE.hours.map((row) => ({
  days: row.days,
  hours: row.open === null ? "Closed" : `${toLabel(row.open)} - ${toLabel(row.close)}`,
  active: row.open !== null,
}));
