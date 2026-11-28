import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center px-6 py-5">
      <Link href="/" className="text-sm font-medium tracking-tight">
        Paul Laulan
      </Link>
    </header>
  );
}
