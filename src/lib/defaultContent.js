// Default marketing page content. This is the fallback when the database
// has no saved content yet. All images default to the Cloudinary ASSETS map
// so nothing displays broken if the CMS table is empty.
import assetsData from "./assets.json" with { type: "json" };
const ASSETS = assetsData.ASSETS;

export const CONTENT_PAGES = ["home", "about", "contact"];

const img = (key) => ASSETS[key];

export const DEFAULT_CONTENT = {
  home: {
    heroImage: img("hero"),
    heroTitle: "Electrical Products for Your Home and Business",
    heroSubtitle: "Lighting, wiring and appliances for homes and shops across Swat.",
    heroPrimaryCta: "Shop all products",
    heroSecondaryCta: "Visit the store",
    seasonSummerImage: img("fanPoster"),
    seasonSummerTitle: "Summer products",
    seasonSummerItems: "Fans, exhaust fans and coolers",
    seasonWinterImage: img("heatingAppliances"),
    seasonWinterTitle: "Winter products",
    seasonWinterItems: "Water heaters and room heaters",
    categoriesTitle: "Shop by Category",
    categoriesSubtitle: "Pick a category, or browse all products",
    catLightingImage: img("ledLights"),
    catSwitchesImage: img("switchesBedroom"),
    catWiringImage: img("copperWire"),
    catFansImage: img("fanPoster"),
    catAppliancesImage: img("heatingAppliances"),
    catAccessoriesImage: img("pvcConduit"),
    sellTitle: "What We Sell",
    sellSubtitle: "Electrical goods, lighting and wiring for homes, shops and contractors in Swat.",
    feature1Image: img("componentsCeiling"),
    feature1Title: "Electrical goods",
    feature1Desc: "Bulbs, cables, sockets, breakers and hand tools. Tell us the job and we will find the part.",
    feature1Urdu: "اعلیٰ معیار کے الیکٹریکل پروڈکٹس",
    feature1Cta: "Shop electrical goods",
    feature2Image: img("ledLights"),
    feature2Title: "LED Lighting",
    feature2Desc: "Ceiling lights, panel lights, tube lights and outdoor lamps for rooms, shops and yards.",
    feature2Urdu: "ایل ای ڈی لائٹنگ حل",
    feature2Cta: "See lighting",
    feature3Image: img("switchesBedroom"),
    feature3Title: "Switches and Wiring",
    feature3Desc: "Switches, sockets, plugs and copper wire. Ask us to check the load for each room.",
    feature3Urdu: "سمارٹ سوئچ اور وائرنگ",
    feature3Cta: "See switches",
    summerTitle: "Fans and cooling for summer",
    summerBody: "Stay cool with energy efficient ceiling fans, high speed exhaust fans and inverter friendly cooling appliances built for Swat summers.",
    offer1Image: img("ledLights"),
    offer1Title: "Up to 20% Off",
    offer1Body: "On selected lighting",
    offer1Tag: "Lighting",
    offer1Cta: "Shop Lighting",
    offer2Image: img("copperWire"),
    offer2Title: "Copper Wiring",
    offer2Body: "For home and shop wiring",
    offer2Tag: "Wiring",
    offer2Cta: "Shop wiring",
    rangeTitle: "Explore Our Range",
    range1Image: img("solar"),
    range1Title: "Solar",
    range1Desc: "Inverters, solar panels and DC breakers for backup power.",
    range2Image: img("luxuryLighting"),
    range2Title: "Chandeliers and wall lights",
    range2Desc: "Chandeliers, wall lights and LED fittings for living rooms.",
    range3Image: img("componentsCeiling"),
    range3Title: "Boards and breakers",
    range3Desc: "Distribution boards, circuit breakers and switchgear.",
    switchesImage: img("electricalPoster"),
    switchesTitle: "Touch switches and sockets",
    switchesBody: "Upgrade your walls with modern touch sensitive glass switches, fire retardant polycarbonate plates and universal power sockets for homes and shops.",
    switchesCta: "Shop switches",
    whyTitle: "Why Choose Us",
    whySubtitle: "Sealed stock, shop prices and same day delivery.",
    reason1Title: "Sealed products",
    reason1Desc: "Factory sealed items. Keep your receipt for the maker warranty.",
    reason2Title: "Wholesale and retail prices",
    reason2Desc: "We sell at wholesale and retail rates. Pay cash or card in the shop.",
    reason3Title: "Same day delivery",
    reason3Desc: "We dispatch orders the same day in Saidu Sharif, Mingora and Swat.",
    reason4Title: "Help in the shop",
    reason4Desc: "Ask our staff to check load size, wiring and lighting for your room.",
    visitTitle: "Come Visit Our Store",
    visitBody: "Drop by our showroom in Saidu Sharif to inspect lighting fixtures, switches and cables in person.",
    finalTitle: "Need a part for your job?",
    finalBody: "Tell us the job. We will find the right bulb, wire, switch or fan.",
  },
  about: {
    heroImage: img("shopFront"),
    heroTitle: "Sadaat Electrical Store",
    heroBody: "An electrical store in Saidu Sharif, serving homes and businesses since 2021.",
    sellTitle: "What we sell",
    sellBody1: "We sell bulbs, LED lights, sockets, switches, wire, fans and home appliances. Bring your job to the shop. We will help you pick the right part for a new house, a repair or a small fix.",
    sellBody2: "We are a local store in Saidu Sharif. You can see the products in the shop before you buy, and ask staff about the fit for your job.",
    sellImage: img("shopInterior2"),
    groupsTitle: "Six product groups",
    benefitsTitle: "Why buy from us",
    benefit1Title: "See the product first",
    benefit1Desc: "Come to the shop. Hold the switch, check the size, then buy.",
    benefit2Title: "Sealed packing",
    benefit2Desc: "We sell items in the maker sealed packing. Keep your receipt for warranty.",
    benefit3Title: "Wholesale and retail",
    benefit3Desc: "We sell to homes and to trade. Ask in the shop for bulk rates.",
    ctaImage: img("shopFans"),
    ctaTitle: "Visit the shop",
    ctaBody: "See bulbs, switches, wire and fans on the shelf. Ask our staff if you are not sure which part fits your job.",
    ctaLocation: "Saidu Sharif, KPK",
  },
  contact: {
    heroImage: img("electricalWires"),
    heroTitle: "Contact Us",
    heroBody: "Call the shop, send a WhatsApp message, or visit us in Saidu Sharif.",
    storeTitle: "Visit Our Store",
    cardCallText: "Call Us",
    cardWhatsappText: "Send us a message",
    cardVisitText: "Faizabad Road, Saidu Sharif",
    hoursTitle: "Business Hours",
    faqTitle: "Common Questions",
    faq1Q: "What products do you sell?",
    faq1A: "We sell bulbs, LED lights, sockets, switches, wire and cable, ceiling and exhaust fans, home appliances and accessories.",
    faq2Q: "Do you offer bulk/wholesale pricing?",
    faq2A: "Yes. Call or visit the shop for bulk prices. Rates depend on the items and quantity.",
    faq3Q: "Can I visit the store?",
    faq3A: "Yes. The shop is on Faizabad Road, Saidu Sharif. You can see the products on the shelf before you buy.",
    faq4Q: "Do you provide installation services?",
    faq4A: "We do not install. Ask our staff and we will point you to an electrician nearby.",
    mapTitle: "Our Location",
    ctaTitle: "Visit or call",
    ctaBody: "Come to the shop on Faizabad Road, or call us for a price.",
  },
};

// The keys that must always have a real value, even if the DB row is empty.
export function contentForPage(page, saved) {
  const defaults = DEFAULT_CONTENT[page] || {};
  if (!saved || typeof saved !== "object") return { ...defaults };
  const out = { ...defaults };
  Object.keys(defaults).forEach((key) => {
    const val = saved[key];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      out[key] = val;
    }
  });
  return out;
}
