"use client";

import { useEffect, useState } from "react";
import { getDailyWelcomeMessage, getGreeting } from "@/lib/welcome-messages";

export function WelcomeBanner() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="rounded-lg bg-gradient-to-r from-primary to-primary/80 p-8 text-primary-foreground shadow-lg">
        <h1 className="text-3xl font-bold">Cargando...</h1>
      </div>
    );
  }

  const greeting = getGreeting();
  const message = getDailyWelcomeMessage();

  return (
    <div className="rounded-lg bg-gradient-to-r from-primary to-primary/80 p-8 text-primary-foreground shadow-lg">
      <h1 className="text-3xl font-bold mb-2">{greeting}</h1>
      <p className="text-lg text-primary-foreground/90">{message}</p>
    </div>
  );
}
