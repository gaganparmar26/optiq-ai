import Link from "next/link";
import { BarChart3 } from "lucide-react";

export default function BrandLogo() {
  return (
    <Link href="/" aria-label="Optiq AI home" className="brand-logo inline-flex items-center gap-2.5">
      <span className="brand-logo-mark flex h-9 w-9 items-center justify-center rounded-xl bg-[#159B68] text-white">
        <BarChart3 size={20} strokeWidth={2.5} />
      </span>
      <span className="text-xl font-bold tracking-tight text-[#242A35]">
        Optiq AI
      </span>
    </Link>
  );
}
