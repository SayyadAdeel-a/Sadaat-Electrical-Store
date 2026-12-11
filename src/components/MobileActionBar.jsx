import { useLocation } from "react-router-dom";
import { STORE } from "../lib/store";
import { track } from "../lib/track";

const INK = "#0E2647";

function Icon({ name }) {
  const paths = {
    phone: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z",
    chat: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z",
  };
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

// Fixed call and WhatsApp bar for small screens. Hidden on admin pages.
export default function MobileActionBar() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <div className="h-16 lg:hidden" aria-hidden="true" />
      <div
        className="fixed inset-x-0 bottom-0 z-40 lg:hidden"
        style={{ backgroundColor: "#ffffff", borderTop: "1px solid #DCE3EE", paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-2 gap-2 px-3 py-2 max-w-md mx-auto">
          <a
            href={`tel:${STORE.phone}`}
            onClick={() => track("call_click", { place: "mobile_bar" })}
            className="press inline-flex items-center justify-center gap-2 min-h-11 rounded-lg text-[14px] font-semibold"
            style={{ backgroundColor: INK, color: "#ffffff" }}
          >
            <Icon name="phone" />
            Call store
          </a>
          <a
            href={`https://wa.me/${STORE.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { place: "mobile_bar" })}
            className="press inline-flex items-center justify-center gap-2 min-h-11 rounded-lg text-[14px] font-semibold"
            style={{ backgroundColor: "#15803D", color: "#ffffff" }}
          >
            <Icon name="chat" />
            WhatsApp
          </a>
        </div>
      </div>
    </>
  );
}
