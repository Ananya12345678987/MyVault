import { useEffect } from "react";

/*
 * Freezes the page behind an open modal so the wheel / touch scroll only
 * moves the modal. Counts open modals so stacked ones (editor + unlock)
 * don't release the lock early, and keeps the layout from jumping by
 * padding for the scrollbar that disappears.
 */
let locks = 0;
let saved = null;

export default function useScrollLock(active = true) {
  useEffect(() => {
    if (!active) return undefined;
    const body = document.body;

    if (locks === 0) {
      const gap = window.innerWidth - document.documentElement.clientWidth;
      saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
      body.style.overflow = "hidden";
      if (gap > 0) body.style.paddingRight = `${gap}px`;
    }
    locks += 1;

    return () => {
      locks -= 1;
      if (locks === 0 && saved) {
        body.style.overflow = saved.overflow;
        body.style.paddingRight = saved.paddingRight;
        saved = null;
      }
    };
  }, [active]);
}