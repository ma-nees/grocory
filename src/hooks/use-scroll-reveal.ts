"use client";

import { useEffect, useRef, useState } from "react";

type UseScrollRevealOptions = {
  threshold?: number;
  rootMargin?: string;
  initialVisible?: boolean;
};

/**
 * Observes when a section enters the viewport and reveals it once.
 * Falls back to immediately visible when IntersectionObserver is unavailable
 * or when the user prefers reduced motion.
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>({
  threshold = 0.08,
  rootMargin = "0px 0px -36px 0px",
  initialVisible = false,
}: UseScrollRevealOptions = {}) {
  const ref = useRef<T | null>(null);
  const [revealed, setRevealed] = useState(() => {
    if (initialVisible) return true;
    if (typeof window === "undefined") return false;
    if (typeof IntersectionObserver === "undefined") return true;
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (revealed) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [revealed, threshold, rootMargin]);

  return { ref, revealed };
}
