import type {
  CompanyRecord,
  EngineId,
  NameAlias,
  QuestionId,
  RecordedPass,
} from "./audit-records";

export type RankPlace = {
  readonly position: number;
  readonly name: string;
  readonly self: boolean;
  readonly width: number;
};

export type QuestionStatus = "cited" | "absent" | "no-answer";

export type QuestionView = {
  readonly id: QuestionId;
  readonly index: number;
  readonly text: string;
  readonly status: QuestionStatus;
  readonly note: string | null;
  readonly places: readonly RankPlace[];
  readonly selfRank: number | null;
};

export type EngineView = {
  readonly id: EngineId;
  readonly name: string;
  readonly questions: readonly QuestionView[];
};

export type CompetitorView = {
  readonly name: string;
  readonly count: number;
  readonly detail: string;
  readonly bar: number;
};

export type AuditView = {
  readonly slug: string;
  readonly name: string;
  readonly city: string;
  readonly site: string;
  readonly phone: string;
  readonly email: string;
  readonly rating: string;
  readonly finding: string | null;
  readonly help: readonly string[];
  readonly result: string;
  readonly questions: readonly { readonly index: number; readonly text: string }[];
  readonly engines: readonly EngineView[];
  readonly competitors: readonly CompetitorView[];
  readonly onceLine: string | null;
};

const ENGINES: readonly { readonly id: EngineId; readonly name: string }[] = [
  { id: "chatgpt", name: "ChatGPT" },
  { id: "gemini", name: "Gemini" },
  { id: "perplexity", name: "Perplexity" },
  { id: "claude", name: "Claude" },
];

type Tally = {
  readonly label: string;
  count: number;
  readonly engines: Set<EngineId>;
  bestRank: number;
};

export function buildAuditView(record: CompanyRecord): AuditView {
  const engines = ENGINES.map((engine) =>
    buildEngine(record, engine.id, engine.name),
  );

  return {
    slug: record.slug,
    name: record.name,
    city: record.city,
    site: record.site,
    phone: record.phone,
    email: record.email,
    rating: record.rating,
    finding: record.finding,
    help: record.help,
    result: engines.map((engine) => engineSentence(record, engine.id)).join(" "),
    questions: record.questions.map((question, index) => ({
      index: index + 1,
      text: question.text,
    })),
    engines,
    ...buildCompetitors(record),
  };
}

function buildEngine(
  record: CompanyRecord,
  engine: EngineId,
  name: string,
): EngineView {
  return {
    id: engine,
    name,
    questions: record.questions.map((question, index) => {
      const passes = record.passes.filter(
        (pass) => pass.engine === engine && pass.question === question.id,
      );
      return buildQuestion(record, question, index + 1, passes);
    }),
  };
}

function buildQuestion(
  record: CompanyRecord,
  question: CompanyRecord["questions"][number],
  index: number,
  passes: readonly RecordedPass[],
): QuestionView {
  if (passes.length === 0) {
    return {
      id: question.id,
      index,
      text: question.text,
      status: "no-answer",
      note: "pas de réponse",
      places: [],
      selfRank: null,
    };
  }

  const ranks = passes.map((pass) => selfRank(pass.names, record.selfNames));
  const cited = ranks.filter((rank): rank is number => rank !== null);
  const best = cited.length === 0 ? null : Math.min(...cited);

  if (question.repeats > 1) {
    return {
      id: question.id,
      index,
      text: question.text,
      status: cited.length === 0 ? "absent" : "cited",
      note: null,
      places: recurringPlaces(record, passes),
      selfRank: best,
    };
  }

  const pass = passes[0];
  const names = pass?.names ?? [];
  const rank = selfRank(names, record.selfNames);
  if (names.length === 0) {
    return {
      id: question.id,
      index,
      text: question.text,
      status: "absent",
      note: quoteSentence(pass?.quote),
      places: [],
      selfRank: null,
    };
  }

  return {
    id: question.id,
    index,
    text: question.text,
    status: rank === null ? "absent" : "cited",
    note: null,
    places: names.slice(0, 3).map((listed, place) => ({
      position: place + 1,
      name: displayName(listed, record),
      self: isSelf(listed, record.selfNames),
      width: rankWidth(place + 1),
    })),
    selfRank: rank,
  };
}

function buildCompetitors(record: CompanyRecord): {
  competitors: readonly CompetitorView[];
  onceLine: string | null;
} {
  const tallies = new Map<string, Tally>();

  for (const pass of record.passes) {
    const seen = new Set<string>();
    pass.names.forEach((listed, index) => {
      if (isSelf(listed, record.selfNames)) return;
      const identity = identify(listed, record.aliases);
      if (seen.has(identity.key)) return;
      seen.add(identity.key);
      const current = tallies.get(identity.key);
      const rank = index + 1;
      if (!current) {
        tallies.set(identity.key, {
          label: identity.label,
          count: 1,
          engines: new Set([pass.engine]),
          bestRank: rank,
        });
        return;
      }
      current.count += 1;
      current.engines.add(pass.engine);
      current.bestRank = Math.min(current.bestRank, rank);
    });
  }

  const rows = [...tallies.values()];
  const repeats = rows
    .filter((row) => row.count >= 2)
    .sort((a, b) => b.count - a.count || a.bestRank - b.bestRank || a.label.localeCompare(b.label, "fr"));
  const max = repeats[0]?.count ?? 0;
  const onceCount = rows.filter((row) => row.count === 1).length;

  return {
    competitors: repeats.map((row) => ({
      name: row.label,
      count: row.count,
      detail: `${engineList(row.engines)}, meilleur rang ${ordinal(row.bestRank)}`,
      bar: max === 0 ? 0 : Math.round((row.count / max) * 100),
    })),
    onceLine: onceLine(onceCount),
  };
}

function engineSentence(record: CompanyRecord, engine: EngineId): string {
  const name = ENGINES.find((item) => item.id === engine)?.name ?? engine;
  const passes = record.passes.filter((pass) => pass.engine === engine);
  if (passes.length === 0) return `${name} : pas de réponse.`;
  const ranks = passes
    .map((pass) => selfRank(pass.names, record.selfNames))
    .filter((rank): rank is number => rank !== null);
  if (ranks.length === 0) return `${name} vous cite 0 fois sur ${passes.length}.`;
  return `${name} vous cite ${ranks.length} fois sur ${passes.length}, meilleur rang ${ordinal(Math.min(...ranks))}.`;
}

function recurringPlaces(
  record: CompanyRecord,
  passes: readonly RecordedPass[],
): readonly RankPlace[] {
  const tallies = new Map<
    string,
    { label: string; count: number; best: number; rankSum: number; self: boolean }
  >();

  for (const pass of passes) {
    const seen = new Set<string>();
    pass.names.forEach((listed, index) => {
      const self = isSelf(listed, record.selfNames);
      const identity = self
        ? { key: `self:${fold(record.name)}`, label: record.name }
        : identify(listed, record.aliases);
      if (seen.has(identity.key)) return;
      seen.add(identity.key);
      const rank = index + 1;
      const current = tallies.get(identity.key);
      if (!current) {
        tallies.set(identity.key, {
          label: identity.label,
          count: 1,
          best: rank,
          rankSum: rank,
          self,
        });
        return;
      }
      current.count += 1;
      current.best = Math.min(current.best, rank);
      current.rankSum += rank;
    });
  }

  return [...tallies.values()]
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.best - b.best ||
        a.rankSum - b.rankSum ||
        a.label.localeCompare(b.label, "fr"),
    )
    .slice(0, 3)
    .map((row, place) => ({
      position: place + 1,
      name: row.label,
      self: row.self,
      width: rankWidth(place + 1),
    }));
}

function quoteSentence(quote: string | undefined): string | null {
  const sentence = quote?.trim().split(/(?<=[.!?])\s/u)[0]?.trim() ?? "";
  return sentence.length > 0 ? sentence : null;
}

function onceLine(count: number): string | null {
  if (count <= 0) return null;
  if (count === 1) return "1 autre nom une seule fois";
  return `${count} autres noms une seule fois`;
}

function ordinal(rank: number): string {
  return rank === 1 ? "1er" : `${rank}e`;
}

function rankWidth(position: number): number {
  if (position <= 1) return 100;
  if (position === 2) return 68;
  return 42;
}

function displayName(listed: string, record: CompanyRecord): string {
  if (isSelf(listed, record.selfNames)) return record.name;
  return identify(listed, record.aliases).label;
}

function identify(
  listed: string,
  aliases: readonly NameAlias[],
): { readonly key: string; readonly label: string } {
  const alias = aliases.find((group) =>
    group.forms.some((form) => fold(form) === fold(listed)),
  );
  if (alias) return { key: fold(alias.label), label: alias.label };
  return { key: fold(listed), label: listed };
}

function selfRank(
  names: readonly string[],
  selfNames: readonly string[],
): number | null {
  const index = names.findIndex((listed) => isSelf(listed, selfNames));
  return index === -1 ? null : index + 1;
}

function isSelf(listed: string, selfNames: readonly string[]): boolean {
  const folded = fold(listed);
  return selfNames.some((name) => fold(name) === folded);
}

function engineList(engines: ReadonlySet<EngineId>): string {
  return ENGINES.filter((engine) => engines.has(engine.id))
    .map((engine) => engine.name)
    .join(", ");
}

function fold(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}
