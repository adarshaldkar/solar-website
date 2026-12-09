import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumb({ current }: { current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-sm text-[#405460]">
      <Link
        href="/"
        className="font-medium text-[#086957] hover:underline underline-offset-4"
      >
        Home
      </Link>
      <ChevronRight className="h-4 w-4 text-[#74838B]" aria-hidden="true" />
      <span className="font-medium text-[#113849]" aria-current="page">
        {current}
      </span>
    </nav>
  );
}
