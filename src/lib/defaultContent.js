// Default marketing page content. This is the fallback when the database
// has no saved content yet. All images default to the Cloudinary ASSETS map
// so nothing displays broken if the CMS table is empty.
import assetsData from "./assets.json" with { type: "json" };
const ASSETS = assetsData.ASSETS;

export const CONTENT_PAGES = ["home", "about", "contact"];

const img = (key) => ASSETS[key];

export const DEFAULT_CONTENT = {
  home: {
    heroImage: img("shopFront"),
    heroTitle: "Genuine electrical products, under one roof in Saidu Sharif",
    heroSubtitle: "Bulbs, wiring, switches, fans and appliances from trusted brands — sealed stock, honest prices and same-day delivery across Swat.",
    categoriesTitle: "Shop by Category",
    categoriesSubtitle: "Pick a category, or browse all products",
    catLightingImage: img("ledLights"),
    catSwitchesImage: img("switchesBedroom"),
    catWiringImage: img("copperWire"),
    catFansImage: img("fanPoster"),
    catAppliancesImage: img("heatingAppliances"),
    catAccessoriesImage: img("pvcConduit"),
    arrivalsTitle: "New Arrivals",
    arrivalsSubtitle: "Fresh stock at in-store prices, delivered across Swat.",
    howTitle: "How Ordering Works",
    howSubtitle: "No account needed. Send us what you need and we handle the rest.",
    step1Title: "Send us your list",
    step1Desc: "Message on WhatsApp or call with the item, size or model — a photo of the old part helps too.",
    step2Title: "We confirm price and stock",
    step2Desc: "We reply with the price, availability and delivery time before you pay anything.",
    step3Title: "Collect or get it delivered",
    step3Desc: "Pick it up from the shop on Faizabad Road or get same-day delivery in Saidu Sharif and Mingora.",
    storeTitle: "Step Inside the Store",
    storeSubtitle: "Real shelves and real stock in Saidu Sharif — come and see before you buy.",
    bulkImage: img("shopFans"),
    bulkTitle: "Contractor and bulk supply",
    bulkBody: "Wiring a house or stocking a shop? Ask for wholesale rates on cable, switches, lights and distribution boards. We quote per quantity and keep every box factory sealed.",
    bulkCta: "Get a bulk quote on WhatsApp",
    whyTitle: "Why Choose Us",
    whySubtitle: "Sealed stock, shop prices and same-day delivery.",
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
