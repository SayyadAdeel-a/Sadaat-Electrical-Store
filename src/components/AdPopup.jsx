import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import { fetchAds } from "../lib/api";
import { DEFAULT_ADS } from "../lib/defaultAds";

function getRandomDelay() {
  return (Math.random() * 30 + 15) * 1000;
}

function locationKey(pathname) {
  if (pathname === "/") return "home";
  if (pathname === "/about") return "about";
  if (pathname === "/contact") return "contact";
  if (pathname.startsWith("/products") || pathname.startsWith("/product/")) return "products";
  if (pathname === "/cart") return "cart";
  if (pathname === "/favorites") return "favorites";
  return "all";
}

function isAdVisible(ad, pathname) {
  const locs = Array.isArray(ad.locations) && ad.locations.length > 0 ? ad.locations : ["all"];
  if (!locs.includes("all") && !locs.includes(locationKey(pathname))) return false;
  if (ad.startTime && Date.now() < new Date(ad.startTime).getTime()) return false;
  if (ad.endTime && Date.now() > new Date(ad.endTime).getTime()) return false;
  return true;
}

export default function AdPopup() {
  const [show, setShow] = useState(false);
  const [currentImage, setCurrentImage] = useState("");
  const [ads, setAds] = useState(DEFAULT_ADS);
  const closeRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await fetchAds();
        if (alive && data && data.ads) setAds(data.ads);
      } catch {
        // keep defaults
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const scheduleNext = useCallback(() => {
    const delay = getRandomDelay();
    return setTimeout(() => {
      const eligible = (ads || []).filter((ad) => isAdVisible(ad, location.pathname));
      if (eligible.length === 0) return;
      const ad = eligible[Math.floor(Math.random() * eligible.length)];
      setCurrentImage(ad.image);
      setShow(true);
    }, delay);
  }, [ads, location.pathname]);

  useEffect(() => {
    const hasClosed = sessionStorage.getItem("adPopupClosed");
    if (hasClosed) return;

    const timer = scheduleNext();
    return () => clearTimeout(timer);
  }, [scheduleNext]);

  const handleClose = useCallback(() => {
    setShow(false);
    sessionStorage.setItem("adPopupClosed", "true");
  }, []);

  useEffect(() => {
    if (!show) return undefined;
    const onKey = (e) => { if (e.key === "Escape") handleClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [show, handleClose]);

  if (!show || !currentImage) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Promotional offer"
      className="fade-in modal-scroll fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto"
      style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
      onClick={handleClose}
    >
      <div
        className="pop-in relative max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" ref={closeRef} aria-label="Close offer"
          onClick={handleClose}
          className="absolute -top-3 -right-3 w-9 h-9 rounded-full flex items-center justify-center z-10 press"
          style={{ backgroundColor: "#ffffff", boxShadow: "0 2px 12px rgba(0,0,0,0.2)" }}
        >
          <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="#4B5563" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <img
          src={currentImage}
          alt="Promotional offer from Sadaat Electrical Store"
          width={448}
          height={320}
          loading="lazy"
          decoding="async"
          className="w-full rounded-2xl shadow-2xl"
        />
      </div>
    </div>
  );
}
