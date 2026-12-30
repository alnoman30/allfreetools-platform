import { useMemo, useState } from "react";

import { useHash } from "@/lib/use-hash";

type Form = Record<string, string>;

function readForm<T extends Form>(hash: string, blank: T): T | undefined {
  const given = new URLSearchParams(hash.slice(1));
  const known = Object.keys(blank).filter((key) => given.has(key));
  if (!known.length) return undefined;
  return { ...blank, ...Object.fromEntries(known.map((key) => [key, given.get(key)!.slice(0, 24)])) };
}

/**
 * The fields of a calculator, all as text. They start empty or with what a shared link
 * holds, which is written behind the "#" and so never reaches a server.
 */
export function useForm<T extends Form>(blank: T, allowed: { [K in keyof T]?: readonly string[] } = {}) {
  const hash = useHash();
  const [typed, setTyped] = useState<{ form: T; hash: string }>();
  const shared = useMemo(() => {
    const form = readForm(hash, blank);
    if (form) for (const key in allowed) if (!allowed[key]!.includes(form[key])) form[key] = blank[key];
    return form;
    // `blank` and `allowed` are constants of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);
  // A link that is opened later wins over what was typed before.
  const form = typed && typed.hash === hash ? typed.form : (shared ?? blank);
  const changed = Object.keys(blank).filter((key) => form[key].trim() !== blank[key]);
  return {
    form,
    set: (change: Partial<T>) => setTyped((last) => ({ form: { ...(last && last.hash === hash ? last.form : (shared ?? blank)), ...change }, hash })),
    reset: () => setTyped({ form: blank, hash }),
    untouched: !changed.length,
    link: `#${new URLSearchParams(changed.map((key) => [key, form[key].trim()])).toString()}`,
  };
}
