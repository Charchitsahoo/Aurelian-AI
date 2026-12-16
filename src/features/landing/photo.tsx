"use client";

import { useEffect, useRef, useState } from "react";

import { commonsName, type PhotoInfo } from "./commons";

/** A free photo from Wikimedia Commons. A colour wash stays in its place if it cannot load. */
export function Photo({ file, alt }: PhotoInfo) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // The error may have happened before the page became interactive.
    const image = ref.current;
    if (image?.complete && image.naturalWidth === 0) queueMicrotask(() => setFailed(true));
  }, []);

  return (
    <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-linear-to-br from-accent via-bubble to-muted shadow-xl">
      {!failed && (
        // Served by Wikimedia at a standard size, so Next.js need not resize it.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={ref}
          src={`https://commons.wikimedia.org/wiki/Special:FilePath/${commonsName(file)}?width=1280`}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover dark:brightness-75"
        />
      )}
    </div>
  );
}
