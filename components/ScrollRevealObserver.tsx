"use client";

import { useEffect } from "react";

const revealOffsets: Record<string, string> = {
  "fade-up": "translateY(30px)",
  "slide-left": "translateX(-32px)",
  "slide-right": "translateX(32px)",
  scale: "scale(.97)",
};

export function ScrollRevealObserver() {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target;
          const reveal = target.getAttribute("data-reveal");
          const delay = (Number(target.getAttribute("data-reveal-delay")) || 0) * 110;
          const offset = revealOffsets[reveal ?? ""] ?? "none";

          target.animate(
            [{ opacity: 0, transform: offset }, { opacity: 1, transform: "none" }],
            {
              duration: 780,
              delay,
              easing: "cubic-bezier(.2, .7, .2, 1)",
              fill: "both",
            },
          );
          activeObserver.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    const observeTarget = (target: Element) => {
      if (target.getAttribute("data-reveal-trigger") === "load") return;
      observer.observe(target);
    };
    const visitTargets = (node: Node, visit: (target: Element) => void) => {
      if (!(node instanceof Element)) return;
      if (node.matches("[data-reveal]")) visit(node);
      node.querySelectorAll("[data-reveal]").forEach(visit);
    };

    document.querySelectorAll("[data-reveal]").forEach(observeTarget);
    const routeObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.removedNodes.forEach((node) => visitTargets(node, (target) => {
          observer.unobserve(target);
        }));
        mutation.addedNodes.forEach((node) => visitTargets(node, observeTarget));
      }
    });
    routeObserver.observe(document.body, { childList: true, subtree: true });
    document.documentElement.classList.add("reveal-ready");

    return () => {
      routeObserver.disconnect();
      observer.disconnect();
      document.documentElement.classList.remove("reveal-ready");
    };
  }, []);

  return null;
}
