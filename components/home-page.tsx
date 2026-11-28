const engines = [
  { name: "ChatGPT", className: "bg-[#fff1e8] text-[#9a3412]" },
  { name: "Gemini", className: "bg-[#eef6ff] text-[#1e4b7a]" },
  { name: "Perplexity", className: "bg-[#f6eef8] text-[#6b3f78]" },
];

const reasons = [
  {
    title: "La question n’a pas de page",
    text: "Les réponses s’appuient sur une page dont le titre dit le métier et la ville. Une page d’accueil qui parle d’autre chose ne leur donne rien à reprendre.",
  },
  {
    title: "Un annuaire est plus net",
    text: "Le jour où le nom apparaît, la source affichée est souvent un classement ou un annuaire, pas le site de l’entreprise.",
  },
  {
    title: "La fiche ne suffit pas",
    text: "Une bonne note ne remplace pas une page que la réponse peut montrer. L’audit sépare ce qui a été lu de ce qui reste une hypothèse.",
  },
];

const steps = [
  "Les questions d’un client, posées telles quelles.",
  "ChatGPT, Gemini et Perplexity. La question principale, trois fois. Deux variantes, une fois.",
  "Le nom, le rang, les sources, puis un plan limité à ce passage.",
];

export function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col px-6 pb-24">
      <section className="mx-auto max-w-3xl py-16 text-center sm:py-24">
        <p className="text-sm text-muted-foreground">Visibilité dans les réponses</p>
        <h1 className="mt-4 font-serif text-5xl leading-[0.95] tracking-tight sm:text-7xl">
          Qui est cité à votre place ?
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
          Quand un client demande qui appeler, deux ou trois noms sortent. L’audit
          dit si le vôtre en fait partie, et quelle page a servi de source.
        </p>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {engines.map((engine) => (
            <li
              key={engine.name}
              className={`rounded-full px-3 py-1 text-sm ${engine.className}`}
            >
              {engine.name}
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 py-8 sm:grid-cols-3">
        {reasons.map((reason) => (
          <article
            key={reason.title}
            className="rounded-3xl border border-border bg-card px-5 py-6"
          >
            <h2 className="font-serif text-2xl leading-tight tracking-tight">
              {reason.title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {reason.text}
            </p>
          </article>
        ))}
      </section>

      <section className="py-16">
        <h2 className="font-serif text-4xl tracking-tight">Comment l’audit est fait</h2>
        <ol className="mt-8 flex flex-col gap-6">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-4">
              <span className="font-serif text-2xl text-primary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="pt-1 leading-relaxed">{step}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-muted-foreground">
          Chaque audit est daté. Les réponses bougent d’un jour à l’autre, et
          aucune place n’est promise.
        </p>
      </section>
    </main>
  );
}
