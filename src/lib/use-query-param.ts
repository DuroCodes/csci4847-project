import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";

const EVENT = "tessera:querychange";

/** Reads and writes a single URL search param so detail views are linkable and the back button works. */
export const useQueryParam = (name: string) => {
  const [value, setValue] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get(name),
  );

  useEffect(() => {
    const read = () =>
      setValue(new URLSearchParams(window.location.search).get(name));
    read();
    const readNow = () => flushSync(read);
    window.addEventListener("popstate", read);
    window.addEventListener(EVENT, read);
    document.addEventListener("astro:after-swap", readNow);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener(EVENT, read);
      document.removeEventListener("astro:after-swap", readNow);
    };
  }, [name]);

  const update = useCallback(
    (v: string | null, opts?: { replace?: boolean }) => {
      const url = new URL(window.location.href);
      if (v) url.searchParams.set(name, v);
      else url.searchParams.delete(name);
      window.history[opts?.replace ? "replaceState" : "pushState"](
        null,
        "",
        url,
      );
      setValue(v);
      window.dispatchEvent(new Event(EVENT));
      if (!opts?.replace) {
        window.scrollTo({ top: 0 });
        requestAnimationFrame(() =>
          document.getElementById("main")?.focus({ preventScroll: true }),
        );
      }
    },
    [name],
  );

  return [value, update] as const;
};
