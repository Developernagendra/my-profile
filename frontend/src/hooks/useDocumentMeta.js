import { useEffect } from "react";

export const useDocumentMeta = ({ title, description, ogImage } = {}) => {
  useEffect(() => {
    const baseTitle = "Nagendra Kumar Sharma | Full-Stack MERN Developer";
    const finalTitle = title ? `${title} | Nagendra Kumar Sharma` : baseTitle;
    document.title = finalTitle;

    const setMeta = (selector, attr, value) => {
      if (!value) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        const key = selector.includes("property=") ? "property" : "name";
        const match = selector.match(/="([^"]+)"/);
        if (match) el.setAttribute(key, match[1]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    if (description) {
      setMeta('meta[name="description"]', "content", description);
      setMeta('meta[property="og:description"]', "content", description);
    }
    setMeta('meta[property="og:title"]', "content", finalTitle);
    if (ogImage) {
      setMeta('meta[property="og:image"]', "content", ogImage);
    }
  }, [title, description, ogImage]);
};
