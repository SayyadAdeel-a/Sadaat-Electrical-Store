// Deterministic product-description generator.
//
// Pure: no filesystem, no network. Given a product name, its raw category and
// broad slug, and (for merged families) the variation labels, it returns a
// short plain-text description followed by emoji bullet lines. Newlines are
// intentional: the storefront renders them with `white-space: pre-line`.
//
// Copy rules: only state what is safe and true for that product type. Specs
// such as wattage, amperage, size or gauge are already part of the product
// name; bullets describe purpose, selection guidance and safe use rather than
// inventing compatibility, certification or warranty claims.

const SPEC = "🔎 Match the required size, rating, model or specifications against the old item or product label before ordering.";
const ELEC = "🛠️ For mains wiring or internal appliance work, use a qualified electrician or technician and disconnect power first.";
const GAS = "⚠️ Gas fittings must be installed and leak-tested by a qualified gas technician.";
const STORE = "📞 Call or WhatsApp Sadaat Electrical Store to confirm compatibility, current price, stock and delivery.";
const PACK = "📦 Review the selected size, option and quantity before adding to your cart.";

// Broad categorySlug fallbacks. Every product has one of these six slugs, so
// this guarantees coverage even for the long tail of small categoryRaw groups.
const SLUG = {
  switches: {
    what: "an electrical wiring fitting used to control, connect, protect or mount power points in homes, shops and commercial buildings",
    bullets: [
      "🔌 Standard wall and panel fittings for switches, sockets, regulators, holders and related wiring work.",
      "🎛️ Smooth operation with a clean finish; choose the matching plate series, colour and gang configuration.",
      "⚡ Select the correct amperage, voltage and configuration (e.g. 1+1, 2+2, 4+2, 6+2) for the installation.",
      "🧩 Modular items are designed to match the same series plate or frame — keep one range and colour for a consistent look.",
      SPEC,
      ELEC,
      STORE,
    ],
  },
  accessories: {
    what: "an electrical and hardware accessory used in installation, repair and maintenance work",
    bullets: [
      "🧰 Practical workshop and installation item for electricians, technicians and general repair work.",
      "🔩 Common sizes and fittings to suit everyday electrical, mounting and hardware jobs.",
      SPEC,
      "🛠️ Disconnect power before working on electrical circuits and fit items securely.",
      STORE,
    ],
  },
  appliances: {
    what: "a home appliance, appliance spare part or service item for electrical equipment, maintenance and repair",
    bullets: [
      "🔧 Replacement and service parts for common home appliances and equipment.",
      "⚡ Check the appliance model, part size, connections and electrical rating before ordering.",
      ELEC,
      STORE,
    ],
  },
  wiring: {
    what: "a wiring and cable-management product used to route, connect, extend, protect or terminate electrical and low-voltage circuits",
    bullets: [
      "🔌 Used for wiring runs, extensions, conduit protection and low-voltage connections.",
      "📏 Select the correct gauge, length, colour, diameter or connector type for the job.",
      ELEC,
      STORE,
    ],
  },
  lighting: {
    what: "a lighting product, lamp or fitting for indoor, outdoor and decorative illumination",
    bullets: [
      "💡 Choose the correct wattage, base type (such as B22, E27 or E14), voltage and colour temperature.",
      "⚡ LED and energy-saving options where indicated; match drivers, holders and fixtures to the lamp.",
      "🏠 Suitable for home, shop, office, outdoor and decorative lighting use.",
      ELEC,
      STORE,
    ],
  },
  fans: {
    what: "a fan or fan component used for air circulation, cooling and ventilation",
    bullets: [
      "🌀 Fans and replacement parts for ceiling, bracket, pedestal and DC fan setups.",
      "🔧 Blades, bearings, motors, brackets and stands should match the fan size, voltage and model.",
      "⚡ Verify AC/DC type, size and mounting before ordering a replacement part.",
      ELEC,
      STORE,
    ],
  },
};

const GENERIC = {
  what: "a product supplied by Sadaat Electrical Store for electrical, hardware and maintenance needs",
  bullets: [
    "✅ Practical item kept for everyday trade and DIY requirements.",
    SPEC,
    STORE,
  ],
};

// Specific categoryRaw configs. Keys must match the source categoryRaw string.
// `what` completes the sentence "The {product name} is {what}."
const RAW = {
  // ---- Appliances & spare parts ----
  "Washing Machine": {
    what: "a spare part for washing machines and dryers, used in servicing and repair",
    bullets: [
      "🔧 Replacement-style part for washer and dryer maintenance, repair and overhaul.",
      "⚙️ Suits common WM and dryer mechanisms; compare the old part's shape, size, terminals and connections.",
      "🔎 WM and dryer spares cover mechanical and electrical items — belts, timers, motors, pumps, valves, seals, wiring and controls.",
      ELEC,
      STORE,
    ],
  },
  Heater: {
    what: "an electric heater or a replacement element/stand for room and kitchen heating",
    bullets: [
      "🔥 Electric heating appliance or service part; available in the wattages and styles shown in the name.",
      "⚡ Match wattage (such as 1000, 2000 or 3000 W) and voltage; elements and stands must match the heater model.",
      "🛠️ Keep away from water and fabrics; internal repair should be done by a qualified technician.",
      STORE,
    ],
  },
  Iron: {
    what: "an electric iron or an iron replacement part such as a knob, bulb, cover, screw or connection",
    bullets: [
      "🔧 Service parts for electric iron repair and maintenance.",
      "⚡ Match the iron model and electrical rating before ordering spare parts.",
      ELEC,
      STORE,
    ],
  },
  Blender: {
    what: "a blender, grinder or blender replacement part such as a jug, blade or switch",
    bullets: [
      "🔧 Jugs, blades, switches and motor parts for blender and grinder servicing.",
      "⚙️ Match the brand/model and fitting type (for example round, push or large switch) to the original.",
      ELEC,
      STORE,
    ],
  },
  Cooler: {
    what: "an air cooler or a cooler replacement part such as a blade, swing, pump, relay or motor",
    bullets: [
      "🔧 Blades, swings, pumps, relays, knobs and motors for air-cooler repair.",
      "⚡ Check AC/DC type, size and electrical connections against the original cooler.",
      ELEC,
      STORE,
    ],
  },
  Gas: {
    what: "a gas appliance fitting or spare part, such as a pipe, clip, joint or knob",
    bullets: [
      "🔩 Gas pipes, clips, adjustable joints, cross-tees and control knobs for gas appliances.",
      GAS,
      SPEC,
      STORE,
    ],
  },
  Geyser: {
    what: "a replacement part for a gas or electric water heater (geyser), such as a thermostat or gasket",
    bullets: [
      "🌡️ Thermostats, gaskets/coasters and related service parts for geyser maintenance.",
      "⚡ Match the geyser model and rating; installation by a qualified technician.",
      STORE,
    ],
  },
  Battery: {
    what: "a battery, battery accessory or DC power item such as a charger, terminal clip or stand",
    bullets: [
      "🔋 Batteries, terminal clips/thimbles, acid, stands and charging accessories.",
      "⚡ Match voltage, capacity (Ah), polarity and terminal type; handle acid and heavy batteries carefully.",
      ELEC,
      STORE,
    ],
  },
  "Sewing machine": {
    what: "a sewing machine spare part such as a belt, motor, foot pedal or lead",
    bullets: [
      "🔧 Belts, motors, foot pedals/starters and connection leads for sewing machine repair.",
      "⚙️ Match the machine type and part fitting before ordering.",
      ELEC,
      STORE,
    ],
  },

  // ---- Wiring, cable & conduit ----
  Wire: {
    what: "electrical wire and cable for fixed wiring, house circuits and shop installations",
    bullets: [
      "🔌 Conductors for power and lighting wiring runs; choose the gauge and colour required.",
      "📏 Common sizes include 3/29 and 7/29 in multiple colours, plus heavier gauges — check the marking.",
      "⚡ Select the correct gauge and current rating for the circuit; fixed wiring by a qualified electrician.",
      STORE,
    ],
  },
  Lintel: {
    what: "used in conduit and cable-management installations to route, join and protect concealed wiring",
    bullets: [
      "🔩 PVC conduit pipes, bends, joints, back boxes and covers for wall and ceiling wiring protection.",
      "📏 Match the diameter (such as 3/4\" or 1\") and box size (such as 3×3 or 6×3) to the installation.",
      "🧰 Durable fittings for tidy, protected conduit runs.",
      STORE,
    ],
  },
  Extension: {
    what: "an extension box, lead or cord used to distribute power to multiple devices",
    bullets: [
      "🔌 Multi-way extension boxes and leads with sockets, switches or buttons (check the specific model).",
      "⚡ Match the number of ways, cable length and current rating to your intended load.",
      "⚠️ Avoid overloading the extension and disconnect when not in use.",
      STORE,
    ],
  },
  "Cable TV": {
    what: "used to split, join or terminate cable-TV and antenna signals with splitters, jointers, pins or brackets",
    bullets: [
      "📺 Splitters, jointers, pins, elbow connectors, sockets and wall stands for cable/antenna wiring.",
      "🔩 Match the connector type (RG6/RG7, F-pin or elbow) and number of outputs.",
      STORE,
    ],
  },
  Telephone: {
    what: "a telephone and low-voltage wiring accessory such as a distribution point, wire or connector",
    bullets: [
      "📞 Telephone distribution points, wire leads and connectors for landline and low-voltage circuits.",
      STORE,
    ],
  },

  // ---- Switches, sockets, protection & controls ----
  "Panel box": {
    what: "used to protect and distribute electrical power within a distribution panel or board",
    bullets: [
      "⚡ MCB/ELCB breakers, distribution boxes, meters, connectors, combs and panel accessories.",
      "🔎 Match amperage (such as 10, 16, 20, 32 or 63 A), poles (single/three-phase) and box size.",
      ELEC,
      STORE,
    ],
  },
  Holder: {
    what: "a lamp holder, bulb adapter or mounting holder for lighting and gate-ball fittings",
    bullets: [
      "💡 B22/E27 holders and adapters, plus gate-ball, pipe and wall-mount holder types.",
      "🔌 Match the base type (B22 or E27) and mounting style before ordering.",
      ELEC,
      STORE,
    ],
  },
  "Switch Socket": {
    what: "a switch, socket or traditional porcelain wiring fitting for home and shop use",
    bullets: [
      "🔌 Bed switches, porcelain sockets and plugs, fuses, indicators and control fittings.",
      "🎛️ Match mounting type, current rating and series; porcelain suits high-temperature or traditional setups.",
      ELEC,
      STORE,
    ],
  },
  "Power Plug": {
    what: "a multi-way power plug, adapter or protector for expanding available outlets",
    bullets: [
      "🔌 Multi-pin plugs and adapters (such as 3in1, 9in1 or 10in1), some with surge/overload protection.",
      "⚡ Match pin type, current rating and number of outlets; avoid overloading.",
      STORE,
    ],
  },
  Bell: {
    what: "a door bell, buzzer, bell push or school/telephone-style ringer",
    bullets: [
      "🔔 Wired and wireless door bells, buzzers, pushes and multi-tone ringers.",
      "🔋 Wireless models use batteries; wired types need the correct voltage and mounting location.",
      STORE,
    ],
  },
  Board: {
    what: "a switch mounting board, gang plate or open frame for modular fittings",
    bullets: [
      "🧩 Gang boards and open plate frames (such as 4x4, 7x4 or 8x10) for switches and sockets.",
      "📏 Match the board/frame size and number of ways to your fittings.",
      STORE,
    ],
  },
  "Main Switch": {
    what: "a high-current main switch or changeover used to control supply to a distribution board",
    bullets: [
      "⚡ Main switches and changeovers in open or porcelain constructions.",
      "🔎 Match amperage (such as 30 A), phase and mounting; installation by a qualified electrician.",
      STORE,
    ],
  },
  Dimmer: {
    what: "a light dimmer or regulator used to adjust the brightness of compatible lamps",
    bullets: [
      "🎛️ Rotary or button dimmers across multiple plate series.",
      "⚡ Check load/wattage compatibility with the lights being controlled and match the plate range.",
      ELEC,
      STORE,
    ],
  },

  // ---- Fans ----
  Fan: {
    what: "an electric fan or fan component for cooling and air circulation",
    bullets: [
      "🌀 Ceiling, bracket and pedestal fans plus bearings, brackets and related parts.",
      "⚡ Check AC/DC type and size (such as 18\" or 24\"); replacement bearings and blades must match the model.",
      ELEC,
      STORE,
    ],
  },
  "DC Fan": {
    what: "a DC-powered fan or DC fan component for battery and solar setups",
    bullets: [
      "🌀 DC fans and parts including blades, motors, stands, pins and car/clip fans.",
      "🔋 Match system voltage (12/24 V), size and connector type for battery or solar use.",
      STORE,
    ],
  },

  // ---- Lighting ----
  "LED Light": {
    what: "an LED or other lamp, plus LED chips, drivers and conventional bulbs",
    bullets: [
      "💡 LED bulbs, DOB chips, drivers and conventional lamps.",
      "⚡ Match base (B22/E27/E14), voltage and wattage; replacement drivers must suit the panel.",
      STORE,
    ],
  },
  SMD: {
    what: "an SMD/COB LED panel, chip or adjustable lighting module",
    bullets: [
      "💡 Surface-mount LED panels, COB chips and adjustable modules.",
      "⚡ Match wattage (such as 12, 18 or 24 W), voltage and frame/cut-out size.",
      STORE,
    ],
  },
  "Decore Light": {
    what: "a decorative and accent light such as a strip, filament lamp, gate light or disco fitting",
    bullets: [
      "✨ Light strips, filament lamps, gate lights, disco lights and decorative fittings.",
      "🎨 Check length, voltage (AC/DC) and base type; for ambience, events and accent lighting.",
      STORE,
    ],
  },
  "Flood Light": {
    what: "an outdoor flood or spot light for yards, shops and security illumination",
    bullets: [
      "🔦 High-power floodlights for wide outdoor and security lighting.",
      "⚡ Match wattage (50/100/150 W), voltage and outdoor rating; mount and wire securely.",
      ELEC,
      STORE,
    ],
  },
  Tube: {
    what: "a tube light or tube fitting/base",
    bullets: [
      "💡 LED or fluorescent tube lights and their bases.",
      "📏 Match length, wattage and holder type before ordering.",
      STORE,
    ],
  },
  "Emergency Lights": {
    what: "a rechargeable emergency light, torch or power-backup lamp",
    bullets: [
      "🔋 Rechargeable emergency lamps, head lights and power-bank lights for load-shedding and outages.",
      "🔌 Charge with the supplied lead; compare brightness, runtime and charging input.",
      STORE,
    ],
  },
  "Pak fitting": {
    what: "a mounting fitting used for conduit, channels, ceiling points and wiring fixtures",
    bullets: [
      "🔩 Ceiling roses, hole covers, mounting channels and tracks for wiring and fixtures.",
      "📏 Match channel size (such as 1\", ¾\", 40×40 or 60×60) and fitting type.",
      STORE,
    ],
  },

  // ---- Accessories, hardware, power & consumables ----
  Hardware: {
    what: "a hardware tool, cutting/drilling accessory or general workshop fitting",
    bullets: [
      "🧰 Hand tools, cutters, drill bits, cutting discs, tape, keys and general hardware.",
      "🔩 Match size and type (for example disc diameter or drill size) to the tool and job.",
      STORE,
    ],
  },
  Electronic: {
    what: "an electronic component, cell, carbon brush or charger part",
    bullets: [
      "🔋 Cells, carbon brushes, small chargers and electronic/spare items.",
      "⚡ Match voltage (such as 3.7 V), size and the device or model being repaired.",
      STORE,
    ],
  },
  Shoe: {
    what: "an electrical connector/contact shoe, male-female connector or holder",
    bullets: [
      "🔌 Meter, generator and computer contact shoes, male/female connectors and holders.",
      "⚡ Match connector type, current rating and the meter/generator model.",
      ELEC,
      STORE,
    ],
  },
  Clip: {
    what: "a mounting fastener used to secure cables, conduit and rods to a surface",
    bullets: [
      "🔩 Clips for tidy cable, conduit and rod mounting.",
      "📏 Select the diameter (such as 4–20 mm) and quantity needed.",
      STORE,
    ],
  },
  Screws: {
    what: "a threaded fastener used with a driver to join or mount materials",
    bullets: [
      "🔩 Assorted machine, wood and geyser screws in common lengths.",
      "📏 Match length, diameter and head type; pair with wall plugs where needed.",
      STORE,
    ],
  },
  Nail: {
    what: "a hardened steel fixing pin driven into wood, masonry or walls",
    bullets: [
      "🔨 Steel nails in common inch and millimetre sizes.",
      "📏 Select the length and gauge for the material being fixed.",
      STORE,
    ],
  },
  "Rawal plug": {
    what: "a masonry anchor that grips a screw inside brick, concrete or a wall",
    bullets: [
      "🔩 Plugs that grip screws in brick, concrete and walls; match plug and screw size.",
      STORE,
    ],
  },
  "Power supply": {
    what: "an AC/DC adapter, battery charger or power converter",
    bullets: [
      "🔌 Adapters and chargers (roughly 3–30 A) for DC devices and battery charging.",
      "⚡ Match output voltage, current (A) and connector polarity to the device.",
      ELEC,
      STORE,
    ],
  },
  DC: {
    what: "used in DC battery and solar power systems, including breakers, pumps, lights, fans and controllers",
    bullets: [
      "🔋 DC breakers, pumps, lights, fans, charge controllers and car/DC gear.",
      "⚡ Match system voltage (12/24 V), current and connector for battery or solar setups.",
      ELEC,
      STORE,
    ],
  },
  Capacitor: {
    what: "a start/run capacitor for motors, fans, coolers and appliances",
    bullets: [
      "⚡ Capacitors for motor starting and running in fans, coolers and appliances.",
      "🔎 Match capacitance (µF) and voltage rating; discharge a capacitor before handling.",
      ELEC,
      STORE,
    ],
  },
  "Cable tie": {
    what: "a bundling consumable used to gather and secure cables, wires and harnesses",
    bullets: [
      "🔗 Bundling ties for cables, harnesses and wiring runs.",
      "📏 Select length (such as 100–350) and pack quantity.",
      STORE,
    ],
  },
  Curtain: {
    what: "a curtain rod, bracket or window-treatment accessory",
    bullets: [
      "🪟 Curtain pipes/rods, brackets, angles, hooks and finials.",
      "📏 Match rod length (such as 12 or 16 ft), diameter and bracket style.",
      STORE,
    ],
  },
  Tools: {
    what: "a hand tool, spanner/wrench or workshop implement",
    bullets: [
      "🔧 Spanners/wrenches, rods and related hand tools in common sizes.",
      "📏 Select the size (such as 8–19 mm) and tool type for the job.",
      STORE,
    ],
  },
};

// Name-based overrides for a few non-standard catalogue rows. Checked before
// category lookup so placeholder/rental/service entries do not get appliance
// spare-part copy.
const SPECIAL = [
  [/^out of stock$/i, GENERIC],
  [/\brent\b|maintenance|services/i, {
    what: "a rental or service item arranged through Sadaat Electrical Store",
    bullets: [
      "🛠️ Rental and maintenance/service listings — call the store to confirm availability, terms and timing.",
      STORE,
    ],
  }],
];

function hash32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function optionsBullet(labels) {
  const clean = [...new Set((labels || []).map((l) => String(l || "").trim()).filter(Boolean))];
  if (!clean.length) return null;
  const shown = clean.slice(0, 8);
  let list = shown.join(", ");
  if (clean.length > shown.length) list += `, +${clean.length - shown.length} more`;
  return `🎛️ Available options: ${list}. Pick the matching size, colour or type from the variation selector above.`;
}

/**
 * Build the description text for one product.
 * @param {{name:string, categoryRaw?:string, categorySlug?:string, familyLabels?:string[]|null}} input
 * @returns {string}
 */
export function descriptionFor({ name, categoryRaw, categorySlug, familyLabels = null }) {
  const display = String(name || "this product").replace(/\s+/g, " ").trim();

  let cfg = null;
  for (const [re, special] of SPECIAL) {
    if (re.test(display)) { cfg = special; break; }
  }
  if (!cfg) {
    cfg = RAW[String(categoryRaw || "").trim()]
      || SLUG[String(categorySlug || "").trim()]
      || GENERIC;
  }

  const intro = `The ${display} is ${cfg.what}.`;
  const lines = [...(cfg.bullets || [])];

  const fam = optionsBullet(familyLabels);
  if (fam) lines.push(fam);

  // Deterministic, light phrasing variation for the opening line.
  const useDash = hash32(display + "|" + (categoryRaw || categorySlug || "")) % 2 === 0;
  const head = useDash ? `${display} — ${cfg.what}.` : intro;

  return `${head}\n\n${lines.join("\n")}`;
}

export const DESCRIPTION_META = { SLUG_KEYS: Object.keys(SLUG), RAW_KEYS: Object.keys(RAW) };
