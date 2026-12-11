import LegalPage from "../components/LegalPage";

const sections = [
  {
    heading: "What this page covers",
    body: [
      "Sadaat Electrical Store uses this website to show its products and to receive orders. This page explains what information the site keeps and how it is used.",
    ],
  },
  {
    heading: "Order information",
    body: [
      "There is no account and no online payment on this site. When you send an order, the site opens WhatsApp with your list of products. You send that message yourself, and the shop replies in WhatsApp.",
      "We only see the name, phone number and message that you choose to send us. We use them to answer your order and to arrange delivery.",
    ],
  },
  {
    heading: "Cart and wishlist",
    body: [
      "Your cart and your wishlist are saved inside your own browser on your device. They are not sent to a server and they are not linked to a person. Clearing your browser data removes them.",
    ],
  },
  {
    heading: "Measurement",
    body: [
      "The site uses Google Analytics to count visits and to see which pages and buttons people use. Google may set cookies for this. The data is grouped and is not used to identify you.",
      "You can block these cookies in your browser settings. The shop pages still work.",
    ],
  },
  {
    heading: "Your choices",
    body: [
      "You can ask us to delete any order message you sent us. You can also ask what contact details we hold for you.",
      "For any question about this page, call or message the shop. The phone number and address are on the contact page.",
    ],
  },
];

export default function Privacy() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Privacy Policy"
      intro="What we keep, why we keep it, and how you can ask us to remove it."
      description="How Sadaat Electrical Store handles visitor data, orders sent by WhatsApp, the local cart and wishlist, and Google Analytics."
      updated="11 December 2026"
      sections={sections}
    />
  );
}
