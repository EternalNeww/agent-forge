"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function SearchHotkey() {
  const router = useRouter();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      const field = document.getElementById("agent-search");
      event.preventDefault();
      if (field instanceof HTMLInputElement) {
        field.focus();
        field.select();
        return;
      }
      router.push("/agents#recherche");
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return null;
}

export function FocusSearch() {
  useEffect(() => {
    if (window.location.hash !== "#recherche") return;
    const field = document.getElementById("agent-search");
    if (field instanceof HTMLInputElement) field.focus();
  }, []);

  return null;
}
