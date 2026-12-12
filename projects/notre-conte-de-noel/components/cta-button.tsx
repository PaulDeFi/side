import Link from "next/link";
import { CLOSED_BANNER, isFunnelClosed } from "@/lib/calendar";

export function CtaButton({
  href = "/creer",
  children = "Créer mon film",
  light = false,
  wide = false,
}: {
  href?: string;
  children?: React.ReactNode;
  light?: boolean;
  wide?: boolean;
}) {
  const width = wide ? "w-full" : "w-full sm:w-auto";
  const closed = isFunnelClosed();
  const className = light
    ? `inline-flex min-h-[48px] ${width} items-center justify-center rounded-full bg-card px-5 py-3 text-center text-base font-extrabold text-primary disabled:opacity-60`
    : `inline-flex min-h-[48px] ${width} items-center justify-center rounded-full bg-primary px-5 py-3 text-center text-base font-extrabold text-primary-foreground disabled:opacity-60`;
  if (closed) {
    return (
      <button type="button" data-testid="cta-primary" className={className} disabled aria-disabled>
        {CLOSED_BANNER}
      </button>
    );
  }
  return (
    <Link href={href} data-testid="cta-primary" className={className}>
      {children}
    </Link>
  );
}
