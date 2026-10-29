"use client";

import { useEffect, useState } from "react";
import { copy, type Lang } from "@/lib/i18n";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallPrompt({ lang = "en" }: { lang?: Lang }) {
  const t = copy[lang];
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const dismissed = localStorage.getItem("mgr-install-dismissed");
    if (dismissed) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setHidden(false);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (hidden || !deferred) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-lg border border-navy/15 bg-white p-4 shadow-lg">
      <p className="text-sm font-semibold text-navy">{t.installApp}</p>
      <p className="mt-1 text-xs text-charcoal/80">{t.installHint}</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="btn-primary flex-1 text-xs"
          onClick={async () => {
            await deferred.prompt();
            setHidden(true);
            setDeferred(null);
          }}
        >
          {t.installApp}
        </button>
        <button
          type="button"
          className="rounded-md border border-charcoal/20 px-3 py-2 text-xs font-medium text-charcoal"
          onClick={() => {
            localStorage.setItem("mgr-install-dismissed", "1");
            setHidden(true);
          }}
        >
          Later
        </button>
      </div>
    </div>
  );
}
