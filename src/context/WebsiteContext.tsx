import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface WebsiteContextValue {
  websiteId: string;
  setWebsiteId: (id: string) => void;
}

const WebsiteContext = createContext<WebsiteContextValue | null>(null);

export function WebsiteProvider({ children }: { children: ReactNode }) {
  const [websiteId, setWebsiteId] = useState(
    () => localStorage.getItem("central-admin.website") || "all",
  );
  const changeWebsite = useCallback((id: string) => {
    localStorage.setItem("central-admin.website", id);
    setWebsiteId(id);
  }, []);
  const value = useMemo(
    () => ({ websiteId, setWebsiteId: changeWebsite }),
    [websiteId, changeWebsite],
  );
  return (
    <WebsiteContext.Provider value={value}>{children}</WebsiteContext.Provider>
  );
}

export function useWebsiteFilter() {
  const value = useContext(WebsiteContext);
  if (!value)
    throw new Error("useWebsiteFilter must be used within WebsiteProvider");
  return value;
}
