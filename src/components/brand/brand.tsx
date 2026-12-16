import Image from "next/image";
import Link from "next/link";

import { siteConfig } from "@/lib/site";

/** The logo and name. Always leads back to the landing page. */
export function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 rounded-lg text-lg font-semibold tracking-tight whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Image src="/logo.png" alt="" width={34} height={34} priority />
      {siteConfig.name}
    </Link>
  );
}
