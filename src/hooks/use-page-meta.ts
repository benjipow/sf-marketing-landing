import { useEffect } from "react";

const SITE = "https://benjipow.com";
const DEFAULT_TITLE = "Benji Pow | Get That $#!T Done";
const DEFAULT_DESCRIPTION =
  "Benji Pow is your creative marketing partner in San Francisco, turning your marketing to-do list into done: brand strategy, websites, content and AI systems for small business owners.";

function setMeta(selector: string, attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

/** Sets the page title, description, canonical URL and social titles for the current route. */
export function usePageMeta(opts: { title?: string; description?: string; path?: string } = {}) {
  const title = opts.title ?? DEFAULT_TITLE;
  const description = opts.description ?? DEFAULT_DESCRIPTION;
  const url = `${SITE}${opts.path ?? "/"}`;

  useEffect(() => {
    document.title = title;
    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[property="og:url"]', "property", "og:url", url);
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
    setCanonical(url);
  }, [title, description, url]);
}
