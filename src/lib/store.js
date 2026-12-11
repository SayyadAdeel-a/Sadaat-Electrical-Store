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
  // Opening hours from the Google Business listing.
  hours: [
    { days: "Monday - Thursday", open: 8, close: 19 },
    { days: "Friday", open: null, close: null },
    { days: "Saturday", open: 8, close: 19 },
    { days: "Sunday", open: 8, close: 19 },
  ],
};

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
