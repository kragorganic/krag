"use client";

import { useEffect } from "react";

// The router may look for the hash before the streamed sections exist.
export function HomeSectionScroll() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id === "our-standards" || id === "story") {
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  return null;
}
