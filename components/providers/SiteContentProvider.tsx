"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchSiteContentFromFirestore } from "@/lib/firestore-client";
import { defaultSiteContent, type SiteContent } from "@/lib/site-content";

type SiteContextValue = {
  site: SiteContent;
  refreshSite: () => Promise<void>;
  setSiteLocal: (next: SiteContent) => void;
};

const SiteContentContext = createContext<SiteContextValue>({
  site: defaultSiteContent,
  refreshSite: async () => {},
  setSiteLocal: () => {},
});

export function SiteContentProvider({
  value = defaultSiteContent,
  children,
}: {
  value?: SiteContent;
  children: ReactNode;
}) {
  const [site, setSite] = useState<SiteContent>(value);

  const refreshSite = useCallback(async () => {
    const fresh = await fetchSiteContentFromFirestore();
    setSite(fresh);
  }, []);

  useEffect(() => {
    let alive = true;
    fetchSiteContentFromFirestore().then((fresh) => {
      if (alive) setSite(fresh);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <SiteContentContext.Provider value={{ site, refreshSite, setSiteLocal: setSite }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContent {
  return useContext(SiteContentContext).site;
}

export function useSiteActions() {
  const ctx = useContext(SiteContentContext);
  return { refreshSite: ctx.refreshSite, setSiteLocal: ctx.setSiteLocal };
}
