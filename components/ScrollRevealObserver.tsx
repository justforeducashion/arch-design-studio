"use client";

import { useEffect } from "react";

export function ScrollRevealObserver() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-revealed");
          activeObserver.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    const observeTarget = (target: Element) => {
      if (target.classList.contains("is-revealed")) return;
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
