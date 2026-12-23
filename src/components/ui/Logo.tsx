import Image from "next/image";
import Link from "next/link";
import { T } from "@/components/T";

export function MaskMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return <Image src="/media/brand/mask.png" alt="" width={size} height={size} className={className} priority />;
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label={compact ? "Naqaab Filmmaking, home" : undefined}>
      <MaskMark size={34} className="transition-transform duration-700 ease-[var(--ease-soft)] group-hover:-rotate-12 group-hover:scale-110" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="type-wide text-[17px] font-black tracking-[0.04em]"><T>NAQAAB</T></span>{" "}
          <span className="mt-1 text-[8px] font-semibold tracking-[0.42em] text-ink-300"><T>FILMMAKING</T></span>
        </span>
      )}
    </Link>
  );
}
