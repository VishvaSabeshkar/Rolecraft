import Image from "next/image";
import Link from "next/link";
import logo from "@/brand/rolecraft-logo-horizontal.svg";

// The logo in a small outlined pill, linking home. Used on every page header.
export function LogoPill() {
  return (
    <Link
      href="/"
      className="w-fit rounded-full border border-line bg-surface/70 px-4 py-2 backdrop-blur focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
    >
      <Image src={logo} alt="RoleCraft home" className="h-6 w-auto" priority />
    </Link>
  );
}
