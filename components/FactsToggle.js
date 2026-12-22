"use client";
import { useEffect, useState } from "react";
export default function FactsToggle({ total, facts }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-facts", on);
    document.querySelectorAll(".claim:not([data-type=fact]) .words").forEach((e) => e.setAttribute("aria-hidden", on));
    return () => document.documentElement.removeAttribute("data-facts");
  }, [on]);
  return (
    <div className="toggle">
      <button type="button" aria-pressed={on} onClick={() => setOn(!on)}><i />Verified facts only</button>
      <span aria-live="polite">{on ? `${total - facts} of ${total} statements covered` : `${facts} of ${total} statements are facts`}</span>
    </div>
  );
}
