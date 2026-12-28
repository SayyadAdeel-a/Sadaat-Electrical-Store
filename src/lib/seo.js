import { useEffect } from "react";
import { SITE_NAME } from "./store";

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

function setLink(rel, href) {
  if (!href) return () => {};
  let tag = document.head.querySelector(`link[rel="${rel}"]`);
  const previous = tag ? tag.getAttribute("href") : null;
  if (!tag) {
    tag = document.createElement("link");
    tag.setAttribute("rel", rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute("href", href);
  return () => {
    if (previous === null) tag.remove();
    else tag.setAttribute("href", previous);
  };
}

// Standalone robots manager for routes that do not call usePageMeta
// (cart, favorites, admin). Pages that use usePageMeta should pass the
// `robots` option instead so a route never has two managers of the same tag.
export function useRobots(content) {
  useEffect(() => {
    if (!content) return undefined;
    return setMeta("name", "robots", content);
  }, [content]);
}

// Sets the page title, meta description, canonical/OG/Twitter tags, robots
// directive and one or more JSON-LD blocks for the open page. Every value is
// restored to its previous state on cleanup, so the static index.html defaults
// are what remain on routes that do not manage a given tag.
export function usePageMeta({
  title,
  description,
  jsonLd,
  canonical,
  ogImage,
  robots,
  ogType,
}) {
  const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
    const previousTitle = document.title;
    document.title = fullTitle;

    const url = canonical || null;
    const restores = [
      setMeta("name", "description", description),
      setMeta("property", "og:title", fullTitle),
      setMeta("property", "og:description", description),
      setMeta("property", "og:type", ogType),
      setMeta("property", "og:url", url),
      setMeta("property", "og:image", ogImage),
      setMeta("name", "twitter:title", fullTitle),
      setMeta("name", "twitter:description", description),
      setMeta("name", "twitter:image", ogImage),
      setMeta("name", "robots", robots),
      setLink("canonical", url),
    ];

    let scripts = [];
    if (jsonLdText) {
      let nodes = [];
      try {
        const parsed = JSON.parse(jsonLdText);
        nodes = Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        nodes = [];
      }
      scripts = nodes.filter(Boolean).map((node) => {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.text = JSON.stringify(node);
        document.head.appendChild(script);
        return script;
      });
    }

    return () => {
      document.title = previousTitle;
      restores.forEach((restore) => restore && restore());
      scripts.forEach((script) => script.remove());
    };
  }, [title, description, jsonLdText, canonical, ogImage, robots, ogType]);
}
