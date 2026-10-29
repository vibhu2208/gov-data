"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { RelatedPlaceholderItem } from "@/lib/content/types";

type RelatedContentValue = {
  items: RelatedPlaceholderItem[];
  heading?: string;
};

const RelatedContentContext = createContext<RelatedContentValue>({
  items: [],
});

export function RelatedContentProvider({
  items,
  heading,
  children,
}: RelatedContentValue & { children: ReactNode }) {
  return (
    <RelatedContentContext.Provider value={{ items, heading }}>
      {children}
    </RelatedContentContext.Provider>
  );
}

export function useRelatedContent() {
  return useContext(RelatedContentContext);
}
