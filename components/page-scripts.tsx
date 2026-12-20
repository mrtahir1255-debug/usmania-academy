"use client";

import { useEffect } from "react";

export default function PageScripts({ scripts }: { scripts: string[] }) {
  useEffect(() => {
    const scriptElements = scripts.map((source) => {
      const script = document.createElement("script");
      script.textContent = source;
      document.body.appendChild(script);
      return script;
    });

    return () => {
      scriptElements.forEach((script) => script.remove());
    };
  }, [scripts]);

  return null;
}
