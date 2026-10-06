"use client";

import { useEffect, useRef, useState } from "react";

type UseRevealOptions = {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
};

/**
 * Variante de <Reveal> sous forme de hook, à appliquer DIRECTEMENT sur
 * l'élément à animer (pas de wrapper).
 *
 * À utiliser à la place de <Reveal> quand l'élément est en `fixed` / `sticky`
 * ou contient lui-même des descendants en `fixed` / `absolute` : un wrapper
 * avec `transform` casserait leur positionnement (tout ancêtre avec un
 * `transform` actif devient le nouveau conteneur de référence pour ses
 * descendants en position fixed/absolute).
 *
 * Usage :
 *   const { ref, visible } = useReveal();
 *   <header
 *     ref={ref}
 *     className={`transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"}`}
 *     style={{ transform: visible ? undefined : "translateY(-16px)" }}
 *   >
 */
export function useReveal({
  threshold = 0.15,
  rootMargin = "0px 0px -40px 0px",
  once = true,
}: UseRevealOptions = {}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.unobserve(el);
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold, rootMargin]);

  return { ref, visible };
}