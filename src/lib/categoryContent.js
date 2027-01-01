// Unique, factual landing content for the six public product families.
// Grounded in the real catalogue (see scripts/import/category-map.json and
// the 1294-row normalized import). Rules: no invented prices, ratings,
// brand/series ownership, compatibility guarantees or delivery promises.
// Ordering facts (phone/WhatsApp, Faizabad Road shop, hours, cash on
// delivery / bank transfer, receipt-based warranty questions) are existing
// store claims; delivery and warranty are always confirmed with the store.

export const CATEGORY_LABELS = {
  all: "All Products",
  lighting: "Lighting",
  switches: "Switches and Sockets",
  wiring: "Wiring",
  fans: "Fans",
  appliances: "Home Appliances",
  accessories: "Accessories",
};

export function categoryLabel(slug) {
  if (!slug) return CATEGORY_LABELS.all;
  return (
    CATEGORY_LABELS[slug] ||
    String(slug).charAt(0).toUpperCase() + String(slug).slice(1)
  );
}

const ORDER_CTA =
  "You can order by phone or WhatsApp, or visit the shop on Faizabad Road, Saidu Sharif. Confirm price, availability and delivery with the store before ordering.";

export const CATEGORY_CONTENT = {
  lighting: {
    metaDescription:
      "LED bulbs, tube and flood lights, decorative strips, emergency lights and fittings at Sadaat Electrical Store, Saidu Sharif, Swat. Order by phone or WhatsApp.",
    heading: "Lighting, bulbs and fittings",
    intro:
      "The lighting aisle covers finished bulbs and fixtures together with the drivers, chips and holders used to install or repair them. Stock includes LED, SMD and COB light sources, tube and basin lights, flood and decorative strip lights, emergency lights and ceiling fittings, plus holders, ceiling roses and related installation parts. " +
      ORDER_CTA + " Available at Sadaat Electrical Store, Faizabad Road, Saidu Sharif — serving Mingora and all of Swat district.",
    highlights: [
      "LED bulbs, drivers and light chips (SMD/COB/DOB types)",
      "Tube, panel and basin lights",
      "Flood, garden and decorative strip/chain lights",
      "Emergency and rechargeable lights",
      "Lamp holders, ceiling roses and fitting accessories",
    ],
    faqs: [
      {
        q: "Do you sell complete lights as well as replacement parts?",
        a: "Yes. The range includes finished bulbs, tubes, flood and decorative lights, and also drivers, chips, holders and fittings used by installers and repairers. If you are unsure which part matches an existing fitting, send the name or a photo by WhatsApp before ordering.",
      },
      {
        q: "Are decorative and emergency lighting options available?",
        a: "The catalogue lists decorative strip and chain lights, flood lights and emergency lights alongside everyday bulbs and tubes. Availability changes with stock, so confirm the specific type and quantity with the store.",
      },
      {
        q: "Can I get help choosing the right bulb or fitting?",
        a: "Yes. Call or WhatsApp the product name, wattage or a photo of the existing light and the team can help identify a matching option. Electrical and fitting compatibility should be confirmed before purchase.",
      },
    ],
    related: ["switches", "wiring", "accessories"],
  },

  switches: {
    metaDescription:
      "Wall switches, sockets, dimmers, door bells, plugs and switchgear at Sadaat Electrical Store, Saidu Sharif. Multiple series; order by phone or WhatsApp.",
    heading: "Switches, sockets and switchgear",
    intro:
      "This aisle brings together wall switches and power sockets, dimmers, door bells and buzzers, lamp holders, adapters and multi-plugs, along with main switches, breakers and distribution/protection items. Several decorative and value switch series are stocked. The broader breakers, ELCB, meter and panel-distribution range is currently grouped under this family in the store catalogue. " +
      ORDER_CTA + " Available at Sadaat Electrical Store, Faizabad Road, Saidu Sharif — serving Mingora and all of Swat district.",
    highlights: [
      "Wall switches, sockets and dimmers across multiple series and finishes",
      "Door bells, buzzers and indicator fittings",
      "Lamp holders, plugs, adapters and multi-plugs",
      "Main switches, breakers and distribution/protection items",
      "Replacement modules and installation accessories",
    ],
    faqs: [
      {
        q: "Do you stock complete switch series as well as replacement modules?",
        a: "Yes. The range includes complete switches, sockets and frames in several named series, plus individual modules, holders and adapters for repairs or extensions. Series names and finishes vary; ask for what is currently in stock.",
      },
      {
        q: "Are dimmers and door bells available?",
        a: "The catalogue includes dimmers, door bells and buzzers alongside standard switches and sockets. Compatibility with the existing wiring and load should be confirmed with an electrician or the store.",
      },
      {
        q: "Do you carry breakers and distribution boards?",
        a: "Main switches, breakers, ELCB, meters and panel/distribution items are listed within this store family. These are safety-rated devices, so confirm the exact rating, type and compatibility with the existing installation before purchase; the store can help identify the correct part from a photo or rating label.",
      },
    ],
    related: ["wiring", "lighting", "accessories"],
  },

  wiring: {
    metaDescription:
      "Electrical wire and cable, extension leads, conduit, clips, back boxes and TV/telephone connectors at Sadaat Electrical Store, Saidu Sharif.",
    heading: "Wire, cable and wiring accessories",
    intro:
      "The wiring range covers the cable and installation materials used to connect and protect electrical circuits. It includes common wire and cable sizes, extension leads and reels, conduit, channel and fixing clips, flush and surface mounting boxes, plus cable-TV and telephone splitters, jointers and connection wire. " +
      ORDER_CTA + " Available at Sadaat Electrical Store, Faizabad Road, Saidu Sharif — serving Mingora and all of Swat district.",
    highlights: [
      "Electrical wire and cable in common sizes",
      "Extension leads, reels and power connectors",
      "Conduit, channel, clips and cable management",
      "Flush and back/mounting boxes",
      "Cable TV splitters/connectors and telephone wire/DP hardware",
    ],
    faqs: [
      {
        q: "Which wire and cable sizes do you stock?",
        a: "Common house-wiring sizes such as 7/29 and 3/29 are listed, along with other cable and connection wire. The correct size depends on the circuit load and installation method, so it should be selected against the electrical plan or an electrician's advice; the store can confirm what is available.",
      },
      {
        q: "Do you have extension reels and mounting boxes?",
        a: "Yes. Extension leads and reels, flush/back boxes, conduit, channel and fixing clips are all part of the wiring accessories range.",
      },
      {
        q: "Are TV and telephone connection parts available?",
        a: "The catalogue includes cable-TV splitters and connectors, telephone wire and DP/connection hardware. Confirm the connector type and number of outlets needed when ordering.",
      },
    ],
    related: ["switches", "accessories", "lighting"],
  },

  fans: {
    metaDescription:
      "Ceiling, bracket and AC/DC fans plus bearings, blades and spare parts at Sadaat Electrical Store, Saidu Sharif, Swat. Order by phone or WhatsApp.",
    heading: "Fans and fan spare parts",
    intro:
      "The fan range includes ceiling, bracket and AC/DC fans together with common repair parts such as bearings and blades. Selected cooler and motor-related components are also listed, though availability of complete cooling appliances versus individual spares varies. " +
      ORDER_CTA + " Available at Sadaat Electrical Store, Faizabad Road, Saidu Sharif — serving Mingora and all of Swat district.",
    highlights: [
      "Ceiling, bracket and AC/DC fan models",
      "Fan bearings, blades and common spare parts",
      "Selected motor and cooler-related components",
      "Mounting and installation accessories",
    ],
    faqs: [
      {
        q: "Do you sell complete fans as well as spare parts?",
        a: "Yes. The catalogue lists complete ceiling, bracket and AC/DC fans along with bearings, blades and other common replacement parts. For spares, share the fan brand, model or the old part so compatibility can be checked.",
      },
      {
        q: "Are AC/DC and bracket fans available?",
        a: "The range includes ceiling, bracket and AC/DC fan types. Stock and specifications vary by season and shipment, so confirm availability and the exact model with the store.",
      },
      {
        q: "Do you keep cooler parts?",
        a: "Some cooler and fan/motor components are mapped into this family. These are individual parts rather than a full cooler line; send the part name or photo to check whether it is stocked and compatible.",
      },
    ],
    related: ["appliances", "accessories", "wiring"],
  },

  appliances: {
    metaDescription:
      "Small home appliances and repair spares: geysers, heaters, stoves, irons, blender and washer parts at Sadaat Electrical Store, Saidu Sharif.",
    heading: "Small appliances and appliance spares",
    intro:
      "This family focuses on small home appliances and the replacement parts used to maintain and repair them. Listed items include gas and electric geysers and their thermostats/parts, room heaters and electric stoves/hot plates, electric irons and spare components, blenders, jugs and blender parts, plus washing-machine/dryer and sewing-machine spares, gas parts and fridge bulbs. It is primarily a small-appliance and repair-parts range rather than large white goods such as full-size refrigerators or washing machines. " +
      ORDER_CTA + " Available at Sadaat Electrical Store, Faizabad Road, Saidu Sharif — serving Mingora and all of Swat district.",
    highlights: [
      "Gas/electric geysers, thermostats and geyser parts",
      "Room heaters, electric stoves and hot plates",
      "Electric irons and iron/spare components",
      "Blenders, jugs and blender replacement parts",
      "Washing-machine/dryer and sewing-machine motors, belts, timers and spares",
      "Gas components, fridge bulbs and small appliance consumables",
    ],
    faqs: [
      {
        q: "Do you sell finished appliances or only spare parts?",
        a: "Both. Selected finished small appliances such as geysers, heaters, electric stoves, irons and blenders are listed, alongside a large range of replacement spares for these and other household machines.",
      },
      {
        q: "Do you stock full-size refrigerators or washing machines?",
        a: "The catalogue is focused on small appliances and repair/installation parts rather than large white goods. Some machines and many of their components are listed, but full-size refrigerator or complete washing-machine availability is limited; ask the store directly if you need a specific large appliance.",
      },
      {
        q: "Are geyser, heater and washing-machine parts available?",
        a: "Yes, many. Thermostats, gas/geyser components, heating and stove parts, and washing-machine/dryer motors, pipes and timers are among the listed spares. Compatibility depends on brand and model, so share the nameplate details, old part or a photo when ordering.",
      },
    ],
    related: ["fans", "accessories", "switches"],
  },

  accessories: {
    metaDescription:
      "Electrical accessories, tools, cable clips and ties, fasteners, capacitors, adapters and installation consumables at Sadaat Electrical Store.",
    heading: "Accessories, tools and consumables",
    intro:
      "Accessories are the items that do not fit a single main aisle: tools and hardware, cable ties, clips, nails, screws and wall plugs, capacitors, AC/DC adapters and power supplies, mounting brackets, and assorted electrical and electronics components used in installation and repair. " +
      ORDER_CTA + " Available at Sadaat Electrical Store, Faizabad Road, Saidu Sharif — serving Mingora and all of Swat district.",
    highlights: [
      "Tools, cutters and general electrical hardware",
      "Cable ties, clips, nails, screws and rawl/wall plugs",
      "Capacitors, adapters and power-supply units",
      "Curtain and mounting brackets plus installation consumables",
      "Assorted DC, power and electronics components",
    ],
    faqs: [
      {
        q: "What kinds of items are in the accessories family?",
        a: "It is the general aisle for installation and repair consumables: fasteners and clips, cable management, small tools, capacitors, adapters, brackets and mixed electrical/electronics parts. If an item is not clearly lighting, wiring or a main appliance, it is often found here.",
      },
      {
        q: "Do you stock fixing and cable-management consumables?",
        a: "Yes. Cable ties, fixing clips, nails, screws and wall/rawl plugs are listed, along with conduit/channel accessories and mounting brackets.",
      },
      {
        q: "Are adapters, power supplies and capacitors available?",
        a: "The catalogue includes AC/DC adapters, power supplies and capacitors. Voltage, wattage, capacitance and connector size vary, so confirm the required ratings or send a photo of the existing part before ordering.",
      },
    ],
    related: ["wiring", "switches", "appliances"],
  },
};

export function getCategoryContent(slug) {
  return CATEGORY_CONTENT[slug] || null;
}
