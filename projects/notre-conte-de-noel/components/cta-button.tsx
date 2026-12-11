import Link from "next/link";

export function CtaButton({
  href = "/creer",
  children = "Voir mon affiche — sans carte bancaire",
  light = false,
}: {
  href?: string;
  children?: React.ReactNode;
  light?: boolean;
}) {
  return (
    <Link
      href={href}
      data-testid="cta-primary"
      className={
        light
          ? "inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-card px-5 py-3 text-center text-base font-semibold text-primary sm:w-auto"
          : "inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-center text-base font-semibold text-primary-foreground sm:w-auto"
      }
    >
      {children}
    </Link>
  );
}
