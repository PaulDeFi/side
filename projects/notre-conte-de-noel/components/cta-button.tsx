import Link from "next/link";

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
  return (
    <Link
      href={href}
      data-testid="cta-primary"
      className={
        light
          ? `inline-flex min-h-[48px] ${width} items-center justify-center rounded-full bg-card px-5 py-3 text-center text-base font-extrabold text-primary`
          : `inline-flex min-h-[48px] ${width} items-center justify-center rounded-full bg-primary px-5 py-3 text-center text-base font-extrabold text-primary-foreground`
      }
    >
      {children}
    </Link>
  );
}
