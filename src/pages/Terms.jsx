import LegalPage from "../components/LegalPage";

const sections = [
  {
    heading: "Products and prices",
    body: [
      "We try to keep product names, photos, prices and stock numbers correct. A price can change without notice. If a price on the site is wrong, the shop will tell you the correct price before you buy.",
      "All prices are in Pakistani Rupees (Rs).",
    ],
  },
  {
    heading: "Orders",
    body: [
      "An order is a request, not a contract. The site sends your list to WhatsApp. The order is confirmed only when the shop replies and agrees the items, the price and the delivery.",
      "Stock is limited. An item can sell out between your message and our reply.",
    ],
  },
  {
    heading: "Payment and delivery",
    body: [
      "There is no online payment on this site. Payment is cash on delivery or bank transfer, as agreed with the shop.",
      "Delivery time and delivery charges depend on your address. Ask the shop before you send the order.",
    ],
  },
  {
    heading: "Returns and warranty",
    body: [
      "Every product comes with the maker's warranty. Keep your receipt.",
      "A return is accepted for a sealed item in its original packing, as agreed with the shop. Used or damaged items cannot be returned, unless the item was faulty when you received it.",
    ],
  },
  {
    heading: "Product photos",
    body: [
      "Some photos on this site show the type of product. The item in the shop can differ in small details. Ask the shop if you need an exact model.",
    ],
  },
  {
    heading: "Using this site",
    body: [
      "Do not copy the shop name, logo or photos for your own business. Do not use this site in a way that breaks the law.",
    ],
  },
];

export default function Terms() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms and Conditions"
      intro="The simple rules for orders, prices, payment and returns."
      description="Terms for orders, prices, payment, delivery and returns at Sadaat Electrical Store, Saidu Sharif."
      updated="11 December 2026"
      sections={sections}
    />
  );
}
