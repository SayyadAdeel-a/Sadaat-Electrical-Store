import { useEffect } from "react";

const SITE_NAME = "Sadaat Electrical Store";

function setMeta(kind, key, value) {
  if (!value) return () => {};
  let tag = document.head.querySelector(`meta[${kind}="${key}"]`);
  const previous = tag ? tag.getAttribute("content") : null;
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(kind, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", value);
  return () => {
    if (previous === null) tag.remove();
    else tag.setAttribute("content", previous);
  };
}

// Sets the page title, meta description and optional JSON-LD for the open page.
export function usePageMeta({ title, description, jsonLd }) {
  const data = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
    const previousTitle = document.title;
    document.title = fullTitle;

    const restores = [
      setMeta("name", "description", description),
      setMeta("property", "og:title", fullTitle),
      setMeta("property", "og:description", description),
    ];

    let script = null;
    if (data) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = data;
      document.head.appendChild(script);
    }

    return () => {
      document.title = previousTitle;
      restores.forEach((restore) => restore());
      if (script) script.remove();
    };
  }, [title, description, data]);
}
