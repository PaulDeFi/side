export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="legal-prose mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-serif text-4xl leading-tight">{title}</h1>
      <div className="mt-6 text-[0.95rem]">{children}</div>
    </main>
  );
}

export function Ph({ children }: { children: string }) {
  return <mark className="placeholder-legal">{children}</mark>;
}
