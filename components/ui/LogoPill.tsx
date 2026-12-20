import Image from "next/image";
import Link from "next/link";
import logo from "@/brand/rolecraft-logo-horizontal.svg";

// The logo in a solid white pill, linking home. Used on every page header.
// Solid white (not see-through) so the background glow can't grey out the logo colours.
// 44 px tall, the same as the buttons next to it.
export function LogoPill() {
  return (
    <Link
      href="/"
      className="inline-flex h-11 w-fit items-center rounded-full border border-line bg-surface px-4 shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
    >
      <Image src={logo} alt="RoleCraft home" className="h-6 w-auto" priority />
    </Link>
  );
}
