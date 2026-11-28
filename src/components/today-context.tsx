"use client";

import { createContext, useContext } from "react";

// The server works out the user's local "today" (lib/user-today.ts) and passes it down,
// so the follow-up highlights match on the server and in the browser.
const TodayContext = createContext<Date | null>(null);

export const TodayProvider = TodayContext.Provider;

export function useToday() {
  const today = useContext(TodayContext);
  if (!today) throw new Error("useToday needs a <TodayProvider> above it");
  return today;
}
