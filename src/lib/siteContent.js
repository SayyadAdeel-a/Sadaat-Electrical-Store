import { useEffect, useState } from "react";
import { fetchPageContent } from "./api";
import { contentForPage } from "./defaultContent";

// Shared cache so Home, About and Contact fetch once per session.
let cache = null;
let inflight = null;

async function loadAll() {
  if (cache) return cache;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const data = await fetchPageContent();
      // api/content returns { pages: { home, about, contact } }
      const pages = data && data.pages ? data.pages : {};
      cache = {
        home: contentForPage("home", pages.home),
        about: contentForPage("about", pages.about),
        contact: contentForPage("contact", pages.contact),
      };
    } catch {
      // No API (local preview) or empty DB: use the defaults so pages
      // never show blank text or broken images.
      cache = {
        home: contentForPage("home", null),
        about: contentForPage("about", null),
        contact: contentForPage("contact", null),
      };
    }
    inflight = null;
    return cache;
  })();
  return inflight;
}

export function useSiteContent(page) {
  const [content, setContent] = useState(() => contentForPage(page, null));
  useEffect(() => {
    let alive = true;
    loadAll().then((all) => {
      if (alive) setContent(all[page] || contentForPage(page, null));
    });
    return () => { alive = false; };
  }, [page]);
  return content;
}

// Test/admin helper: drop the cache after a CMS save so the next visit
// shows fresh content without a hard refresh.
export function clearSiteContentCache() {
  cache = null;
  inflight = null;
}
