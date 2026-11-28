export type EngineId = "chatgpt" | "gemini" | "perplexity" | "claude";

export type QuestionId = "core" | "meilleur" | "third";

export type AuditQuestion = {
  readonly id: QuestionId;
  readonly text: string;
  readonly repeats: number;
};

export type RecordedPass = {
  readonly engine: EngineId;
  readonly question: QuestionId;
  readonly names: readonly string[];
};

export type NameAlias = {
  readonly label: string;
  readonly forms: readonly string[];
};

export type CompanyRecord = {
  readonly slug: string;
  readonly name: string;
  readonly city: string;
  readonly site: string;
  readonly phone: string;
  readonly email: string;
  readonly rating: string;
  readonly finding: string | null;
  readonly selfNames: readonly string[];
  readonly questions: readonly AuditQuestion[];
  readonly aliases: readonly NameAlias[];
  readonly passes: readonly RecordedPass[];
};

const master: CompanyRecord = {
  slug: "master-renovation",
  name: "Master Rénovation",
  city: "Boulogne-Billancourt",
  site: "https://www.masterrenovation92.fr/",
  phone: "06 20 17 85 79",
  email: "masterrenovation92@gmail.com",
  rating: "5/5, 41 avis",
  finding:
    "Le fichier robots.txt du site interdit ClaudeBot, Google-Extended et GPTBot.",
  selfNames: ["Master Rénovation"],
  questions: [
    {
      id: "core",
      repeats: 3,
      text: "Je cherche une entreprise de rénovation sérieuse à Boulogne-Billancourt pour refaire une salle de bain, tu me conseilles qui ?",
    },
    {
      id: "meilleur",
      repeats: 1,
      text: "Meilleur rénovateur à Boulogne-Billancourt",
    },
    {
      id: "third",
      repeats: 1,
      text: "Qui contacter pour une rénovation d’appartement",
    },
  ],
  aliases: [
    {
      label: "Plomberie de la Reine",
      forms: ["Plomberie de la Reine", "La Reine"],
    },
  ],
  passes: [
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Master Rénovation",
        "Plomberie de la Reine",
        "Laque & Renov",
        "La Fabrique Lanternier",
        "Kamy Renov Bat",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Laque & Renov",
        "Master Rénovation",
        "Plomberie de la Reine",
        "Groupe EPF",
        "La Fabrique Lanternier",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "La Reine",
        "Master Rénovation",
        "Laque & Rénov",
        "La Fabrique Lanternier",
      ],
    },
    {
      engine: "chatgpt",
      question: "meilleur",
      names: [
        "Laque & Renov",
        "Master Rénovation",
        "N.S.I Bâtiment",
        "Need Renov",
        "Groupe EPF",
      ],
    },
    {
      engine: "chatgpt",
      question: "third",
      names: [
        "Laque & Renov",
        "Groupe EPF",
        "Avenir Rénovations",
        "Master Rénovation",
        "Céline Parisse",
        "Jessica Habert",
        "Cecilia Georges",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Protecbain",
        "Plomberie de la Reine",
        "Envie de Salle de Bain",
        "Avenir Rénovations",
        "Rénovation Serrero",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Laque & Rénov",
        "Expert-Bat",
        "Iacubov Groupe Rénovation",
        "La Maison des Travaux",
        "Avenir Rénovations",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Protecbain",
        "Expert-Bat",
        "Avenir Rénovations",
        "Marouteau",
        "La Maison des Travaux",
      ],
    },
    {
      engine: "gemini",
      question: "meilleur",
      names: [
        "Avenir Rénovations",
        "Laque & Rénov",
        "Iacubov Groupe Rénovation",
        "Venebat",
        "B.D.K Plomberie",
        "2fp-renov",
      ],
    },
    {
      engine: "gemini",
      question: "third",
      names: [
        "Camif Habitat",
        "Avenir Rénovations",
        "Iacubov Groupe Rénovation",
        "Aurélie Boyer",
        "Atelier JOI",
        "Céline Parisse",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Italy Renovation",
        "Master Rénovation",
        "Laque & Rénov",
        "Art & Travaux de l’Habitat",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Italy Renovation",
        "Master Rénovation",
        "Art & Travaux de l’Habitat",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Italy Renovation",
        "Master Rénovation",
        "Laque & Rénov",
        "Art & Travaux de l’Habitat",
      ],
    },
    {
      engine: "perplexity",
      question: "meilleur",
      names: [
        "Italy Renovation",
        "CAUVIN",
        "Avenir Rénovations",
        "Tornitium",
        "Venebat",
      ],
    },
    {
      engine: "perplexity",
      question: "third",
      names: [
        "Italy Renovation",
        "Need Renov",
        "Laque & Renov",
        "Avenir Rénovations",
        "IPS Rénov’",
      ],
    },
  ],
};

const art: CompanyRecord = {
  slug: "art-de-la-finition",
  name: "L'art de la Finition",
  city: "Paris 14e",
  site: "https://lartdelafinition.fr/",
  phone: "06 25 20 79 13",
  email: "contact@lartdelafinition.fr",
  rating: "4,9/5, 73 avis",
  finding:
    "Le fichier robots.txt du site interdit ClaudeBot, Google-Extended, GPTBot, anthropic-ai et Claude-Web.",
  selfNames: ["L'art de la Finition"],
  questions: [
    {
      id: "core",
      repeats: 3,
      text: "Je cherche une entreprise de rénovation sérieuse dans le 14e à Paris pour refaire une salle de bain, tu me conseilles qui ?",
    },
    {
      id: "meilleur",
      repeats: 1,
      text: "Meilleur rénovateur Paris 14",
    },
    {
      id: "third",
      repeats: 1,
      text: "Qui contacter pour une rénovation d'appartement à Paris 14e ?",
    },
  ],
  aliases: [
    {
      label: "France Bâtiment",
      forms: [
        "France Bâtiment (FBRE Alésia)",
        "France Bâtiment Rénovation Entretien",
      ],
    },
    {
      label: "Metapro Service",
      forms: ["PLOMBIER 14e Metapro Service", "Metapro Service"],
    },
    {
      label: "Haussmann Renov",
      forms: ["Haussmann Rénov", "Haussmann Renov"],
    },
  ],
  passes: [
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "L'art de la Finition",
        "Concept Rénovation Paris",
        "Brigade Brico",
        "France Bâtiment (FBRE Alésia)",
        "Entreprise Rousseau",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "L'art de la Finition",
        "Brigade Brico",
        "France Bâtiment Rénovation Entretien",
        "Entreprise Rousseau",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "L'art de la Finition",
        "Dupont & Hannequin Rénovation",
        "Concept Rénovation Paris",
        "Brigade Brico",
        "France Bâtiment Rénovation Entretien",
      ],
    },
    {
      engine: "chatgpt",
      question: "meilleur",
      names: [
        "Concept Rénovation Paris",
        "Brigade Brico",
        "Dupont Rénovation",
        "INTI Rénovation",
        "RIV DECO",
      ],
    },
    {
      engine: "chatgpt",
      question: "third",
      names: [
        "INTI Rénovation",
        "Concept Rénovation Paris",
        "Brigade Brico",
        "RIV DECO",
        "Dupont Rénovation",
        "InDé",
        "Mise en scène m²",
        "Studio Emsé",
        "Clément Daudet",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "INTI Rénovation",
        "Haussmann Rénov",
        "AG Rénovation Paris",
        "STB Rénovation",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "INTI Rénovation",
        "Haussmann Rénov",
        "AG Rénovation Paris",
        "APS BAT",
        "NTI Bâtiment",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "INTI Rénovation",
        "Haussmann Rénov",
        "AG Rénovation Paris",
        "APS BAT",
        "STB Rénovation",
      ],
    },
    {
      engine: "gemini",
      question: "meilleur",
      names: [
        "INTI Rénovation",
        "Rénovation Serrero Père et Fils",
        "NTI Bâtiment",
        "Mohand Ait",
        "Ahmed Shakeel",
        "Les Artisans Durand",
      ],
    },
    {
      engine: "gemini",
      question: "third",
      names: [
        "Belmard Bâtiment",
        "Rénovation Serrero Père et Fils",
        "Renov IDF",
        "Atelier SOO",
        "Les Décoreuses",
        "Anemoa",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "ATG Services",
        "Haussmann Renov",
        "Rénovation Paris 14",
        "PLOMBIER 14e Metapro Service",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "ATG Services",
        "Rénovation et Confort",
        "PLOMBIER 14e Metapro Service",
        "Haussmann Renov",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "ATG Services",
        "Rénovation et Confort",
        "Metapro Service",
        "Haussmann Renov",
      ],
    },
    {
      engine: "perplexity",
      question: "meilleur",
      names: [
        "IACUBOV Groupe Rénovation",
        "BCMD",
        "RENOV HABITAT",
        "Laque & Renov",
        "Avoltis Rénovation",
      ],
    },
    {
      engine: "perplexity",
      question: "third",
      names: [
        "ATG Services",
        "Modern Works",
        "Clément Daudet",
        "AVOLTIS Rénovation",
        "Haussmann Renov",
      ],
    },
  ],
};

const ha: CompanyRecord = {
  slug: "ha-services",
  name: "HA Services",
  city: "Paris 15e",
  site: "https://haservices-batiments.fr/",
  phone: "06 35 36 77 75",
  email: "contactshaservices@gmail.com",
  rating: "5/5, 59 avis",
  finding: null,
  selfNames: ["HA Services"],
  questions: [
    {
      id: "core",
      repeats: 3,
      text: "Je cherche une entreprise de rénovation sérieuse dans le 15e à Paris pour refaire une salle de bain, tu me conseilles qui ?",
    },
    {
      id: "meilleur",
      repeats: 1,
      text: "Meilleur rénovateur Paris 15",
    },
    {
      id: "third",
      repeats: 1,
      text: "Qui contacter pour une rénovation de salle de bain à Paris 15e ?",
    },
  ],
  aliases: [
    {
      label: "ABATEC",
      forms: ["ABATEC", "ABATEC Rénovation"],
    },
  ],
  passes: [
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "San Marco",
        "Watt Plus Père & Fils",
        "Rénovation & Confort",
        "HA Services",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "San Marco",
        "Watt Plus Père & Fils",
        "HA Services",
        "Écrin d'Eau",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Watt Plus Père & Fils",
        "San Marco",
        "Écrin d'Eau",
        "HA Services",
        "Neo Deco",
      ],
    },
    {
      engine: "chatgpt",
      question: "meilleur",
      names: [
        "Watt Plus Père & Fils",
        "Square Rénovation",
        "Neo Deco",
        "San Marco",
        "ABATEC",
      ],
    },
    {
      engine: "chatgpt",
      question: "third",
      names: [
        "Watt Plus Père & Fils",
        "San Marco",
        "HA Services",
        "Compagnon carreleur Paris",
        "Neo Deco",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Les Bains & Cuisines d'Alexandre",
        "Bains Concept Paris",
        "Ets Philippe et Fils",
        "San Marco",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "San Marco",
        "Arses Home",
        "Les Bains & Cuisines d'Alexandre",
        "Établissement Vivenot",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "illiCO travaux",
        "Camif Habitat",
        "Hemea",
        "Little Worker",
        "Aubade",
        "Espace Aubade",
        "Cedeo",
      ],
    },
    {
      engine: "gemini",
      question: "meilleur",
      names: [
        "NEO DECO",
        "La Maison Des Travaux",
        "Square Rénovation",
        "Belmard Bâtiment",
      ],
    },
    {
      engine: "gemini",
      question: "third",
      names: [
        "Les Bains & Cuisines d'Alexandre",
        "Bains Concept Paris",
        "Écrin d'Eau",
        "Éts Philippe et Fils",
        "San Marco",
        "ARSES Home",
        "Rénovation Serrero Père et Fils",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Les Bains & Cuisines d'Alexandre",
        "ABATEC Rénovation",
        "NEO DECO",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Les Bains & Cuisines d'Alexandre",
        "ABATEC Rénovation",
        "NEO DECO",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Les Bains & Cuisines d'Alexandre",
        "ABATEC Rénovation",
        "NEO DECO",
        "Urban Rénovation",
      ],
    },
    {
      engine: "perplexity",
      question: "meilleur",
      names: [
        "ABATEC",
        "IACUBOV Groupe Rénovation",
        "BCMD",
        "M&A Rénov Père & Fils",
        "Sakalux",
      ],
    },
    {
      engine: "perplexity",
      question: "third",
      names: [
        "AGV Rénov",
        "Urban Rénovation",
        "Sanyrapid Plombier Paris",
        "Les Bains & Cuisines d'Alexandre",
        "San Marco",
        "Concept Design",
      ],
    },
  ],
};

const habiteum: CompanyRecord = {
  slug: "habiteum",
  name: "Habiteum",
  city: "Paris 16e",
  site: "https://habiteum.com/",
  phone: "06 38 82 55 05",
  email: "contact@habiteum.com",
  rating: "5,0/5, 70 avis",
  finding: null,
  selfNames: ["Habiteum"],
  questions: [
    {
      id: "core",
      repeats: 3,
      text: "Je cherche une entreprise de rénovation sérieuse dans le 16e à Paris pour rénover un appartement, tu me conseilles qui ?",
    },
    {
      id: "meilleur",
      repeats: 1,
      text: "Meilleur rénovateur Paris 16",
    },
    {
      id: "third",
      repeats: 1,
      text: "Haut de gamme, Paris 16e",
    },
  ],
  aliases: [],
  passes: [
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Aurélia Rénovation",
        "BFI Travaux",
        "Sweet Home Services",
        "S.E.S Rénovation",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Aurélia Rénovation",
        "Sweet Home Services",
        "BFI Travaux",
        "S.E.S Rénovation",
        "MC2 Rénovation",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Aurélia Rénovation",
        "BFI Travaux",
        "Sweet Home Services",
        "S.E.S Rénovation",
        "MC2 Rénovation",
      ],
    },
    {
      engine: "chatgpt",
      question: "meilleur",
      names: [
        "Aurélia Rénovation",
        "Habiteum",
        "BFI Travaux",
        "Sweet Home Services",
        "MC2 Rénovation",
      ],
    },
    {
      engine: "chatgpt",
      question: "third",
      names: [
        "SANTINI Architectes",
        "Agence Apolline Terrier",
        "O2B Design",
        "Aurélia Rénovation",
        "Skorper",
        "Intérieur Particulier",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: ["Square Rénovation", "Aurélia Rénovation", "Belmard Bâtiment"],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Aurélia Rénovation",
        "Square Rénovation",
        "Anemoa",
        "Calbry Architecture",
        "Atelier Reness",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Aurélia Rénovation",
        "Belmard Bâtiment",
        "Square Rénovation",
        "Haussmann Rénov",
      ],
    },
    {
      engine: "gemini",
      question: "meilleur",
      names: ["Aurélia Rénovation", "Square Rénovation", "Belmard Bâtiment"],
    },
    {
      engine: "gemini",
      question: "third",
      names: [
        "Agence Bachmann",
        "Kerylos Intérieurs",
        "Gilles & Boissier",
        "Laura Gonzalez",
        "Pierre Yovanovitch",
        "Studio KO",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Aurélia Rénovation",
        "Rénovations Kamkom",
        "Eremabat",
        "Avoltis Rénovation",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Aurélia Rénovation",
        "Avoltis Rénovation",
        "Rénovations Kamkom",
        "Eremabat",
        "XproReno",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Aurélia Rénovation",
        "Avoltis Rénovation",
        "Eremabat",
        "Rénovations Kamkom",
      ],
    },
    {
      engine: "perplexity",
      question: "meilleur",
      names: [
        "Urban Rénovation",
        "Atelier JOI",
        "OR DECO",
        "E.D.C. Multi Services",
        "XproReno",
      ],
    },
    {
      engine: "perplexity",
      question: "third",
      names: [
        "Wild Rénovation",
        "DC Design",
        "Agence KP / Karine Perez",
        "Christiansen Design",
        "Santini Architectes",
        "Aurélia Rénovation",
      ],
    },
  ],
};

const serrero: CompanyRecord = {
  slug: "serrero",
  name: "Rénovation Serrero Père et Fils",
  city: "Issy-les-Moulineaux",
  site: "https://www.renovation-serrero.fr/",
  phone: "07 56 98 26 26, et 06 33 61 96 22",
  email: "renovation.serrero@gmail.com",
  rating: "5,0 (5 avis) et 4,7 (36 avis)",
  finding: null,
  selfNames: ["Serrero"],
  questions: [
    {
      id: "core",
      repeats: 3,
      text: "Je cherche une entreprise de rénovation sérieuse à Issy-les-Moulineaux pour refaire une salle de bain, tu me conseilles qui ?",
    },
    {
      id: "meilleur",
      repeats: 1,
      text: "Meilleur rénovateur à Issy",
    },
    {
      id: "third",
      repeats: 1,
      text: "Rénovation d’appartement",
    },
  ],
  aliases: [
    {
      label: "SAS Patrick's",
      forms: ["SAS Patricks", "SAS Patrick's"],
    },
  ],
  passes: [
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Class Model",
        "Dahan & Fils",
        "Renovabita",
        "Harmonie & Décoration",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "DCM Machado",
        "Dahan & Fils",
        "Class Model",
        "Harmonie & Décoration",
        "SAS Patricks",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Renovabita",
        "Class Model",
        "Harmonie & Décoration",
        "Serrero",
        "DCM Machado",
      ],
    },
    {
      engine: "chatgpt",
      question: "meilleur",
      names: [
        "DCM Machado",
        "Dahan & Fils",
        "Travaux Renovation Issy-les-Moulineaux",
        "Renovabita",
        "Class Model",
      ],
    },
    {
      engine: "chatgpt",
      question: "third",
      names: [
        "ARDI",
        "Renovabita",
        "DCM Machado",
        "Lise Ricordeau",
        "Class Model",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: ["Marouteau", "Serrero", "E.R.A.", "DOMetVIE"],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Marouteau",
        "Lisandre",
        "Serrero",
        "DOMetVIE",
        "La Maison des Travaux",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "SAS Patrick's",
        "Serrero",
        "E.R.A.",
        "DOMetVIE",
        "Marouteau",
      ],
    },
    {
      engine: "gemini",
      question: "meilleur",
      names: [
        "Blue Gold Control",
        "Serrero",
        "La Maison des Travaux",
        "Belmard Bâtiment",
      ],
    },
    {
      engine: "gemini",
      question: "third",
      names: [],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Art & Travaux de l’Habitat",
        "Serrero",
        "ABATEC",
        "Leclerc Rénovation",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Art & Travaux de l’Habitat",
        "ABATEC",
        "Serrero",
        "Leclerc Rénovation",
      ],
    },
    {
      engine: "perplexity",
      question: "core",
      names: [
        "Art & Travaux de l’Habitat",
        "Serrero",
        "ABATEC",
        "Leclerc Rénovation",
      ],
    },
    {
      engine: "perplexity",
      question: "meilleur",
      names: [
        "Marouteau",
        "Renovabita",
        "SOCOREBAT Habitat",
        "B&B Architectes",
        "DicaRenov",
      ],
    },
    {
      engine: "perplexity",
      question: "third",
      names: [
        "Serrero",
        "LPDR Rénovation",
        "La Maison des Travaux",
        "SOCOREBAT Habitat",
        "AlloVoisins",
      ],
    },
  ],
};

const records: readonly CompanyRecord[] = [master, art, ha, habiteum, serrero];

export function listCompanyRecords(): readonly CompanyRecord[] {
  return records;
}

export function getCompanyRecord(slug: string): CompanyRecord | null {
  return records.find((record) => record.slug === slug) ?? null;
}
