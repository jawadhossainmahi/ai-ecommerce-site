"use client";

import { useEffect } from "react";

/**
 * Sheet/Dialog portals (cart drawer, search overlay) render into document.body,
 * outside the `.storefront` wrapper div — so the scoped theme tokens and display
 * font variable are mirrored onto <body> for as long as a storefront route is mounted.
 */
export function BodyThemeScope({ fontVariable }: { fontVariable: string }) {
  useEffect(() => {
    const classes = ["storefront", fontVariable];
    document.body.classList.add(...classes);
    return () => {
      document.body.classList.remove(...classes);
    };
  }, [fontVariable]);

  return null;
}
