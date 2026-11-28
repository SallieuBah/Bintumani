"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function MobileMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  return (
    <div className="mm">
      <button className="mm-btn" aria-expanded={open} aria-controls="mm-panel" onClick={() => setOpen(!open)}>
        <span className="mm-bars" aria-hidden="true"><i /><i /><i /></span>
        {open ? "Close" : "Menu"}
      </button>
      <div id="mm-panel" className="mm-panel" hidden={!open}>
        {children}
      </div>
    </div>
  );
}
