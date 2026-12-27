"use client";
import {
  useEffect,
  useState,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { endpoint, apiHeaders } from "./config";
export type Copy = Record<string, string>;
const Data = createContext<Copy>({});
export function useCopy() {
  return useContext(Data);
}
export function Content({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Copy>({});
  useEffect(() => {
    if (window.parent !== window && location.search.includes("preview=1")) {
      const handler = (e: MessageEvent) => {
        if (
          e.origin === location.origin &&
          e.source === parent &&
          e.data?.preview
        )
          setData(e.data.preview);
      };
      window.addEventListener("message", handler);
      parent.postMessage({ ready: true }, location.origin);
      return () => window.removeEventListener("message", handler);
    }
    const controller = new AbortController();
    fetch(
      endpoint +
        "/rest/v1/portfolio_content?section=eq.site&stage=eq.published&select=content",
      { headers: apiHeaders, signal: controller.signal, cache: "no-store" },
    )
      .then((r) => r.json())
      .then((rows) => {
        if (rows[0]?.content) setData(rows[0].content);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return <Data.Provider value={data}>{children}</Data.Provider>;
}
export function useMedia(key: string, fallback: string) {
  const data = useCopy(),
    path = data[key];
  const [url, setUrl] = useState(fallback);
  useEffect(() => {
    setUrl(fallback);
    if (!path) return;
    if (path.startsWith("blob:") && window.parent !== window) {
      setUrl(path);
      return;
    }
    if (!/^[a-f0-9-]+\.(pdf|jpg|png|webp)$/.test(path)) return;
    let alive = true;
    let objectUrl = "";
    fetch(endpoint + "/storage/v1/object/authenticated/portfolio-media/" + path, {
      headers: { apikey: apiHeaders.apikey },
    })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.blob();
      })
      .then((blob) => {
        if (alive) {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, fallback]);
  return url;
}
