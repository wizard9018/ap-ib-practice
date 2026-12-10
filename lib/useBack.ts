"use client";
import { useEffect, useRef } from "react";

// The app is one page, so the browser's Back button would leave the site. While any screen below the home page is open,
// keep one extra history entry; Back consumes it and goes up one level (the most recently opened screen handles it).
const stack: { run: () => void }[] = [];
const arm = () => { if (stack.length && !history.state?.inApp) history.pushState({ ...history.state, inApp: true }, ""); };
const onPop = () => { stack.at(-1)?.run(); setTimeout(arm, 50); };   // re-arm after React has switched screens

export function useBack(active: boolean, back: () => void) {
  const ref = useRef(back);
  useEffect(() => { ref.current = back; });
  useEffect(() => {
    if (!active) return;
    const entry = { run: () => ref.current() };
    stack.push(entry);
    window.addEventListener("popstate", onPop);   // same function, so it is only added once
    arm();
    return () => { stack.splice(stack.indexOf(entry), 1); };
  }, [active]);
}
