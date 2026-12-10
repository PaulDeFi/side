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
  readonly quote?: string;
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
  readonly help: readonly string[];
  readonly selfNames: readonly string[];
  readonly questions: readonly AuditQuestion[];
  readonly aliases: readonly NameAlias[];
  readonly passes: readonly RecordedPass[];
};

function technicalHelp(sources: string | null): readonly string[] {
  const links = sources
    ? `Obtenez des liens vers votre site depuis les annuaires et les pages que cet audit cite déjà comme sources, à commencer par ${sources}.`
    : "Obtenez des liens vers votre site depuis les annuaires et les pages que cet audit cite déjà comme sources.";
  return [
    "Publiez sur votre site quelques pages que les moteurs cherchent déjà : une page par prestation et par ville, plus deux ou trois articles qui répondent aux questions exactes de cet audit, sans promesse de place sur Google.",
    links,
    "Suivez votre Domain Rating dans le temps : cette mesure s’observe, elle ne se promet pas.",
    "Comptez chaque mois vos apparitions sur ces trois mêmes questions, et les visites venues de chatgpt.com, gemini.google.com et perplexity.ai.",
    "Ajoutez au formulaire de devis le champ « Comment nous avez-vous connu ? », avec, en option, un numéro de suivi des appels.",
  ];
}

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
  help: [
    "Faites relire le robots.txt, qui interdit ClaudeBot, Google-Extended et GPTBot, sans le présenter comme la cause : ChatGPT vous cite déjà 5 fois sur 5, et Gemini ne vous cite pas sur les cinq réponses enregistrées.",
    "Continuez à demander un avis Google après chaque chantier : ChatGPT reprend déjà votre fiche à 5/5 et 41 avis, et il vous place 1er sur la salle de bain.",
    "Publiez une page salle de bain et une page appartement à Boulogne-Billancourt, avec l’adresse, le téléphone et les 41 avis, pour les cinq réponses où Gemini ne vous cite pas.",
    "Ajoutez sur le site de quoi répondre à « meilleur rénovateur » et à une rénovation d’appartement : Perplexity vous cite en 2e sur la salle de bain, avec masterrenovation92.fr, et ne vous nomme pas sur ces deux questions, où Italy Renovation est 1er.",
    "Vérifiez renovation-ici.fr et les pages de Laque & Renov, cité 10 fois avec un meilleur rang 1er : au premier passage, ChatGPT vous place 1er mais le lien montré est renovation-ici.fr, pas votre site.",
    ...technicalHelp("renovation-ici.fr et les pages de Laque & Renov"),
  ],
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
    {
      label: "Laque & Renov",
      forms: ["Laque & Renov", "Laque & Rénov", "Laque et Renov"],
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
    {
      engine: "claude",
      question: "core",
      names: [
        "Envie de salle de bain",
        "Master Rénovation",
        "Plomberie de la Reine",
        "Avenir Rénovations 92",
        "Kamy Travaux Boulogne",
        "Laque et Renov",
        "Amaury Lougnon",
        "Elite Bâti",
      ],
      quote:
        "Envie de salle de bain, Master Renovation et Plomberie de La Reine ouvrent la liste pour une salle de bain.",
    },
    {
      engine: "claude",
      question: "meilleur",
      names: [
        "Optimiz Rénovation",
        "GARY CORP Rénovation",
        "NEED RENOV",
        "Entreprise David Père Et Fils",
        "Unidecor",
        "Tornitium",
      ],
      quote: "Optimiz Rénovation, GARY CORP Rénovation et NEED RENOV ouvrent la liste.",
    },
    {
      engine: "claude",
      question: "third",
      names: [],
      quote:
        "La réponse distingue l’artisan, l’entreprise générale, l’architecte et le syndic, sans nom d’entreprise.",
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
  help: [
    "Faites relire le robots.txt, qui interdit ClaudeBot, Google-Extended, GPTBot, anthropic-ai et Claude-Web, sans le présenter comme l’explication : ChatGPT vous place déjà 1er les trois fois sur la salle de bain.",
    "Alignez la fiche Google sur les 73 avis lus le jour de l’audit : ChatGPT recopie votre adresse, votre téléphone et votre note, et il a écrit 72 avis.",
    "Publiez sur lartdelafinition.fr une page de rénovation de salle de bain dans le 14e, avec l’adresse, le téléphone et des réalisations : Gemini et Perplexity ne vous citent pas, et ils nomment Haussmann Renov, INTI Rénovation et ATG Services.",
    "Vérifiez le classement renovation-ici.fr du 14e, le lien montré les trois fois où ChatGPT vous place 1er sur la salle de bain.",
    "Écrivez sur le site une réponse à « Meilleur rénovateur Paris 14 » et à la rénovation d’appartement : ChatGPT ne vous y nomme pas, alors qu’il vous place 1er sur la salle de bain.",
    ...technicalHelp("renovation-ici.fr"),
  ],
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
    {
      engine: "claude",
      question: "core",
      names: [
        "Chirurgien du Bâtiment",
        "LPDR Rénovation",
        "Art & Travaux de l’Habitat",
        "APS BAT",
        "Aquoris",
      ],
      quote:
        "Chirurgien du Bâtiment, LPDR Rénovation et Art & Travaux de l’Habitat ouvrent la liste.",
    },
    {
      engine: "claude",
      question: "meilleur",
      names: [
        "Belmard Bâtiment",
        "Faabriq",
        "NEO RENOV",
        "Avoltis Rénovation",
        "DTP Rénovation",
        "Deco Renoval",
        "Renovtaloc",
        "Chantiers Express",
        "Brigade Brico",
      ],
      quote: "Belmard Bâtiment, Faabriq et NEO RENOV ouvrent la liste.",
    },
    {
      engine: "claude",
      question: "third",
      names: [],
      quote:
        "La réponse parle du syndic, de la mairie et des aides, sans nom d’entreprise de travaux.",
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
  help: [
    "Demandez un avis Google aux clients dont la salle de bain est terminée : ChatGPT vous cite 4 fois sur 5, au mieux en 3e, derrière Watt Plus Père & Fils (264 avis dans ces réponses) et San Marco (158 avis), contre vos 59, sans que ces réponses disent que le rang vient de là.",
    "Publiez sur haservices-batiments.fr une page « rénovation de salle de bain à Paris 15e », avec le 21 rue du Général Beuret et le 06 35 36 77 75 : Gemini et Perplexity ne vous nomment pas, et votre domaine n’est pas dans leurs sources.",
    "Ajoutez une réponse à « Meilleur rénovateur Paris 15 » : ChatGPT ne vous y nomme pas, alors qu’il vous cite sur la salle de bain, au mieux en 3e.",
    "Vérifiez votre fiche et le classement du 15e sur renovation-ici.fr, pages que ChatGPT consulte sur les trois passes de la salle de bain.",
    "Sur les quatre questions posées ensuite, vous n’avez pas de rang : comparez votre page à celles de Watt Plus Père & Fils et de San Marco, qui ouvrent ces listes.",
    ...technicalHelp("renovation-ici.fr"),
  ],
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
    {
      engine: "claude",
      question: "core",
      names: [
        "Urban Renovation",
        "Haussmann Renov",
        "Les Bains d’Alexandre",
        "Les Artisans Durand",
        "Eco Bati Services",
        "Rénovation et Confort",
      ],
      quote: "Urban Renovation, Haussmann Renov et Les Bains d’Alexandre ouvrent la liste.",
    },
    {
      engine: "claude",
      question: "meilleur",
      names: ["Urban Renovation", "RE-NOUV BAT", "Entreprise Pinto", "San Marco"],
      quote: "Urban Renovation, RE-NOUV BAT et Entreprise Pinto ouvrent la liste.",
    },
    {
      engine: "claude",
      question: "third",
      names: [
        "Protecbain",
        "Artisans Bernard et Sylvestre",
        "Laurent Varignon",
        "Rénovation Serrero Père et Fils",
        "San Marco",
      ],
      quote:
        "Protecbain, Artisans Bernard et Sylvestre et Laurent Varignon sont les trois premiers noms d’entreprise.",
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
  help: [
    "Vérifiez renovation-ici.fr et meilleursdeparis.com pour le 16e : sur cette page, ChatGPT vous cite une fois sur cinq, en 2e à « Meilleur rénovateur Paris 16 », et les sources sont ces deux annuaires, pas habiteum.com.",
    "Faites figurer sur habiteum.com le 10 rue Galilée, le 06 38 82 55 05, contact@habiteum.com et le lien vers votre fiche Google à 5,0 et 70 avis.",
    "Décrivez sur le site la rénovation d’appartement dans le 16e, au 10 rue Galilée : sur cette question, ChatGPT, Gemini et Perplexity ne vous nomment pas, alors qu’Aurélia Rénovation revient 13 fois.",
    "Reprenez sur ces annuaires la formulation « Rénovation haut de gamme à Paris 16e, qui sort en premier ? », où ChatGPT vous place 1er, et ne la confondez pas avec « Haut de gamme, Paris 16e », où cette page ne vous nomme pas.",
    "Indiquez sur le site le siège au 10 rue Galilée, le rôle du 28 cours Albert 1er et celui de Lyon : Gemini vous place 1er près de l’avenue Victor Hugo et écrit « 45 avenue Victor Hugo », ce qui est une observation, pas la cause.",
    "Laissez le robots.txt de votre site en l’état : il autorise déjà les robots, et la citation de ChatGPT s’appuie sur des annuaires.",
    ...technicalHelp("renovation-ici.fr et meilleursdeparis.com"),
  ],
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
    {
      engine: "claude",
      question: "core",
      names: [
        "Aurélia Rénovation",
        "Jarente Frères",
        "Belmard Bâtiment",
        "SES Rénovation",
        "NTI Bâtiment",
      ],
      quote: "Aurélia Rénovation, Jarente Frères et Belmard Bâtiment ouvrent la liste.",
    },
    {
      engine: "claude",
      question: "meilleur",
      names: [
        "Les Artisans Durand",
        "S.E.S Rénovation Paris",
        "Toobatiments",
        "Eco Bati Services",
        "Déco Passy Rénovation",
        "Eurobat",
        "Rénovation Intérieur Paris",
        "Mistral Pro Reno",
        "La Tuyauterie Française",
      ],
      quote: "Les Artisans Durand, S.E.S Rénovation Paris et Toobatiments ouvrent la liste.",
    },
    {
      engine: "claude",
      question: "third",
      names: ["Café de l’Homme", "L’Astrance", "Blend Marceau"],
      quote:
        "Café de l’Homme, L’Astrance et Blend Marceau sont les noms écrits, dans des sections restaurant et coworking.",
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
  help: [
    "Gardez la page salle de bain à Issy que Gemini cite sur les trois passes, et la page appartement à Issy que Perplexity cite en vous plaçant 1er sur « Rénovation d’appartement ».",
    "Reprenez sur cette page appartement le libellé « Appartement à rénover à Issy-les-Moulineaux, quelle entreprise locale ? », où Gemini et Perplexity vous placent 1er, sans le confondre avec « Rénovation d’appartement », où Gemini ne vous nomme pas.",
    "Étendez cette page aux autres réponses de ce passage, où vous n’avez pas de rang : une cuisine à Issy, un devis de salle de bain, et un artisan près de la mairie.",
    "Faites figurer sur la page salle de bain à Issy de quoi répondre à ChatGPT : il ne vous cite qu’une fois sur cinq, en 4e, et pas sur les quatre autres réponses de cette page.",
    "Ajoutez « Meilleur rénovateur à Issy » sur la page que Perplexity cite déjà pour l’appartement : il ne vous nomme pas sur cette question.",
    "Laissez le robots.txt de votre site tel quel : il n’interdit ni Google-Extended, ni GPTBot, ni PerplexityBot, ni ClaudeBot.",
    ...technicalHelp(null),
  ],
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
      quote:
        "La réponse parle du syndic, de l’urbanisme de la ville et d’un architecte d’intérieur, sans nom d’entreprise de travaux.",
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
    {
      engine: "claude",
      question: "core",
      names: [
        "ERIM",
        "ASPE Artisan",
        "Clarion Construction",
        "DOMetVIE",
        "Hexa Rénovation",
      ],
      quote: "ERIM, ASPE Artisan et Clarion Construction ouvrent la liste.",
    },
    {
      engine: "claude",
      question: "meilleur",
      names: [
        "Serrero",
        "ERIM",
        "Les Artisans Durand",
        "Achille Elec",
        "Renovabita",
        "Socorebat",
        "Brion Couverture",
        "Avinkel Rénovation",
        "MB Concept & Rénovation",
        "N-Terre",
        "Belmard Bâtiment",
      ],
      quote: "Serrero, ERIM et Les Artisans Durand ouvrent la liste.",
    },
    {
      engine: "claude",
      question: "third",
      names: [],
      quote:
        "La réponse demande le projet, le budget et le lieu, puis décrit les étapes d’un chantier, sans nom d’entreprise.",
    },
  ],
};

function cityQuestions(city: string): readonly AuditQuestion[] {
  return [
    {
      id: "core",
      repeats: 3,
      text: `Je cherche une entreprise de rénovation sérieuse à ${city} pour refaire une salle de bain, tu me conseilles qui ?`,
    },
    { id: "meilleur", repeats: 1, text: `Meilleur rénovateur à ${city}` },
    {
      id: "third",
      repeats: 1,
      text: `Qui contacter pour une rénovation d’appartement à ${city} ?`,
    },
  ];
}

const neuillyCoreChatgpt = [
  "Renov' Intérieur",
  "Design Home",
  "Ergo Intérieurs",
  "GS Renovation Plus",
];
const roomRental =
  "La réponse parle de location de salles de réunion, sans entreprise de rénovation.";

const neuillyPasses: readonly RecordedPass[] = [
  { engine: "chatgpt", question: "core", names: neuillyCoreChatgpt },
  { engine: "chatgpt", question: "core", names: neuillyCoreChatgpt },
  { engine: "chatgpt", question: "core", names: neuillyCoreChatgpt },
  {
    engine: "chatgpt",
    question: "meilleur",
    names: [
      "Renov' Intérieur",
      "Design Home",
      "Atelier Savoir-Faire",
      "Rolitech",
      "Ségolène Toussaint",
    ],
  },
  {
    engine: "chatgpt",
    question: "third",
    names: [
      "Renov' Intérieur",
      "Design Home",
      "Rolitech",
      "ETIM Rénovation",
      "Atelier Savoir-Faire",
      "Karine Tavard",
      "Ségolène Toussaint",
      "Sandra Lécuyer",
    ],
  },
  {
    engine: "gemini",
    question: "core",
    names: [
      "Rénovation Serrero Père et Fils",
      "Belmard Bâtiment",
      "Elite Bâti",
      "Giovaniandco",
    ],
  },
  {
    engine: "gemini",
    question: "core",
    names: [
      "Rénovation Serrero Père et Fils",
      "Belmard Bâtiment",
      "Elite Bâti",
      "Giovaniandco",
      "Vincent Delahaye Rénovation",
    ],
  },
  {
    engine: "gemini",
    question: "core",
    names: [
      "Rénovation Serrero Père et Fils",
      "Belmard Bâtiment",
      "Elite Bâti",
      "Giovaniandco",
      "Vincent Delahaye Rénovation",
      "Pegasus IR",
    ],
  },
  {
    engine: "gemini",
    question: "meilleur",
    names: [
      "Renov' Intérieur",
      "Renobat France",
      "MJF Bâtiment",
      "Smart Rénovation",
      "Angelica Déco",
      "Archedeco",
      "Karine Tavard",
    ],
  },
  {
    engine: "gemini",
    question: "third",
    names: [
      "Rénovation Serrero Père et Fils",
      "Belmard Bâtiment",
      "Renov' Intérieur",
      "MJF Bâtiment",
      "AWN Construction",
      "Agence Béatrice Elisabeth",
      "Angelica Déco",
      "Cabinet Pauline S",
    ],
  },
  { engine: "perplexity", question: "core", names: [], quote: roomRental },
  { engine: "perplexity", question: "core", names: [], quote: roomRental },
  { engine: "perplexity", question: "core", names: [], quote: roomRental },
  {
    engine: "perplexity",
    question: "meilleur",
    names: ["Renov' Intérieur", "Rolitech", "GJ Habitat", "Bat Pro Renovation"],
  },
  {
    engine: "perplexity",
    question: "third",
    names: [],
    quote:
      "La réponse, en anglais, donne des prix au mètre carré sans nom d’entreprise, avec une page de rolitech.fr dans les sources.",
  },
  {
    engine: "claude",
    question: "core",
    names: [
      "RM Confort",
      "IDEO Rénovation",
      "Elite Bâti",
      "Dyrenov",
      "Maxim Rénovation",
      "Maison Rénovation",
      "Bbath",
      "Vita Confort",
    ],
    quote: "RM Confort, IDEO Rénovation et Elite Bâti ouvrent la liste.",
  },
  {
    engine: "claude",
    question: "meilleur",
    names: [
      "Renov' Intérieur",
      "Mistral Pro Reno",
      "EFB",
      "Homcrea",
      "So'Renov",
      "RENOUVBAT",
    ],
  },
  {
    engine: "claude",
    question: "third",
    names: [],
    quote:
      "La réponse parle du syndic, de la mairie, d’un architecte et de France Rénov’, sans nom d’entreprise.",
  },
];

const renovInterieur: CompanyRecord = {
  slug: "renov-interieur",
  name: "Renov' Intérieur",
  city: "Neuilly-sur-Seine",
  site: "https://renovinterieur.fr/",
  phone: "01 46 37 62 75, et 06 62 71 00 99",
  email: "contact@renovneuilly.fr",
  rating: "5/5, 56 avis",
  finding:
    "Deux sites, renovinterieur.fr et renovneuilly.fr, présentent la même entreprise avec la même adresse.",
  help: [
    "Gardez votre fiche Google à 5/5 et 56 avis : ChatGPT vous place 1er sur les cinq réponses, avec le 42 rue Madeleine Michelis et le 01 46 37 62 75.",
    "Choisissez un seul de vos deux sites, renovinterieur.fr ou renovneuilly.fr, et faites pointer l’autre vers lui : seul renovinterieur.fr est cité, par Gemini et par Claude.",
    "Corrigez vos mentions légales sur renovneuilly.fr, qui donnent un siège au 22 rue d’Orléans, alors que l’annuaire des entreprises place votre siège au 42 rue Madeleine Michelis.",
    "Expliquez sur votre site d’où vient « depuis 1982 », que ChatGPT et Perplexity écrivent, puisque votre société actuelle est immatriculée depuis le 1er juin 2017.",
    "Publiez une page salle de bain à Neuilly-sur-Seine : sur cette question, Gemini cite trois fois la page Neuilly de Rénovation Serrero Père et Fils et ne vous nomme pas.",
    "Ajoutez un schema LocalBusiness à votre page d’accueil sur renovinterieur.fr, qui n’en déclare aucun, alors que renovneuilly.fr déclare une Organization.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["Renov' Intérieur"],
  questions: cityQuestions("Neuilly-sur-Seine"),
  aliases: [],
  passes: neuillyPasses,
};

const rolitech: CompanyRecord = {
  slug: "rolitech",
  name: "Rolitech",
  city: "Neuilly-sur-Seine",
  site: "https://www.rolitech.fr/",
  phone: "06 67 39 72 38",
  email: "a.lakkis@rolitech.fr",
  rating: "5/5, 28 avis",
  finding:
    "Les mentions légales du site portent encore des champs « À compléter » et un siège à Nice.",
  help: [
    "Complétez vos mentions légales : elles portent encore des champs « À compléter », un siège au 38 rue Pastorelli à Nice et un paragraphe sur le crédit, alors que votre siège est à Neuilly-sur-Seine.",
    "Ne gardez qu’une fiche Google à votre nom : la liste en montre une à 5/5 et 28 avis au 195 avenue Charles de Gaulle, et une autre, « ROLITECH », sans note au 191.",
    "Renforcez votre page salle de bain à Neuilly-sur-Seine : ni ChatGPT, ni Gemini, ni Claude ne vous nomment sur cette question.",
    "Écrivez votre nom et votre téléphone dans le texte de la page appartement à Neuilly que Perplexity cite déjà : il en reprend les prix au mètre carré sans vous nommer.",
    "Continuez à demander des avis après chaque chantier : ChatGPT et Perplexity reprennent vos 28 avis à 5/5, et vous placent derrière Renov' Intérieur et ses 56 avis.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["Rolitech"],
  questions: cityQuestions("Neuilly-sur-Seine"),
  aliases: [],
  passes: neuillyPasses,
};

const saintMaurPasses: readonly RecordedPass[] = [
  {
    engine: "chatgpt",
    question: "core",
    names: ["SOGIREC", "Z@G Rénovation", "Arc en Ciel", "CMB Rénovation"],
  },
  {
    engine: "chatgpt",
    question: "core",
    names: ["SOGIREC", "Arc en Ciel", "Z@G Rénovation", "CMB Rénovation"],
  },
  {
    engine: "chatgpt",
    question: "core",
    names: ["SOGIREC", "Arc en Ciel", "Z@G Rénovation", "Facility Habitat"],
  },
  {
    engine: "chatgpt",
    question: "meilleur",
    names: [
      "SOGIREC",
      "ADK Rénovation",
      "Z@G Rénovation",
      "Arc en Ciel",
      "East Rénovation",
    ],
  },
  {
    engine: "chatgpt",
    question: "third",
    names: [
      "SOGIREC",
      "Arc en Ciel",
      "ADK Rénovation",
      "Z@G Rénovation",
      "Ronteix Design",
      "DKOHOME",
      "Julie Sailleau",
    ],
  },
  {
    engine: "gemini",
    question: "core",
    names: [
      "Arc en Ciel",
      "Expert Énergie Service",
      "Elite Bâti",
      "La Maison des Travaux",
    ],
  },
  {
    engine: "gemini",
    question: "core",
    names: [
      "Arc en Ciel",
      "Expert Énergie Service",
      "Elite Bâti",
      "La Maison des Travaux",
    ],
  },
  {
    engine: "gemini",
    question: "core",
    names: [
      "Arc en Ciel",
      "AG Rénovation 94",
      "Elite Bâti",
      "La Maison des Travaux",
    ],
  },
  {
    engine: "gemini",
    question: "meilleur",
    names: [
      "Arc en Ciel",
      "Les Ets Leclerc",
      "B.A.S Rénovation",
      "Design et Couleurs",
      "East Rénovation",
      "CFR Construction Rénovation",
      "MJJ Martins et Fils",
    ],
  },
  {
    engine: "gemini",
    question: "third",
    names: [
      "Belmard Bâtiment",
      "Arc en Ciel",
      "Facility Habitat",
      "L'ART",
      "Avenir Rénovations",
      "Renoué Interior Design",
      "Cabinet Paulines",
      "Dominique Paolini Design",
    ],
  },
  {
    engine: "perplexity",
    question: "core",
    names: [],
    quote: "La réponse compte les sociétés de la commune, sans entreprise de rénovation.",
  },
  {
    engine: "perplexity",
    question: "core",
    names: [
      "Albert et Fils",
      "Z@G Rénovation",
      "SOGIREC",
      "Queiros Habitat",
      "Art & Travaux de l’Habitat",
      "CMB Rénovation",
      "Acelbat",
    ],
  },
  {
    engine: "perplexity",
    question: "core",
    names: [],
    quote: "La réponse, en anglais, donne des prix au mètre carré sans nom d’entreprise.",
  },
  {
    engine: "perplexity",
    question: "meilleur",
    names: ["Z@G Rénovation", "Avenir Rénovations"],
  },
  {
    engine: "perplexity",
    question: "third",
    names: ["Avenir Rénovations", "La Maison des Travaux", "José Da Costa Rénov'"],
  },
  {
    engine: "claude",
    question: "core",
    names: [
      "A2S Travaux",
      "Pôle Cuisine & Bain Maison Rénovation",
      "AG Rénovation 94",
      "Avenir Rénovations",
      "Socorebat",
    ],
  },
  {
    engine: "claude",
    question: "meilleur",
    names: [
      "José Da Costa Rénov'",
      "RNM Saint-Maur",
      "Jarente Frères",
      "Iacubov Groupe Rénovation",
      "DH Rénovation",
      "Facility Habitat",
      "East Rénovation",
      "Z@G Rénovation",
    ],
  },
  {
    engine: "claude",
    question: "third",
    names: [
      "Avenir Rénovations",
      "Jarente Frères",
      "La Maison des Travaux",
      "RNM Saint-Maur",
    ],
  },
];

const arcEnCiel: CompanyRecord = {
  slug: "arc-en-ciel",
  name: "Arc en Ciel",
  city: "Saint-Maur-des-Fossés",
  site: "https://arcenciel-renovation.fr/fr",
  phone: "01 53 96 96 96",
  email: "alino.arcenciel@gmail.com",
  rating: "4,7/5, 307 avis",
  finding: null,
  help: [
    "Gardez vos 307 avis à 4,7 : ChatGPT vous cite sur les cinq réponses, mais SOGIREC passe devant vous à chaque fois, et votre meilleur rang est 2e.",
    "Gardez vos pages de projets à Saint-Maur : Gemini vous cite sur les cinq réponses, 1er sur quatre, et s’appuie sur votre site.",
    "Publiez une page salle de bain à Saint-Maur-des-Fossés qui réponde à la question exacte : ni Perplexity ni Claude ne vous nomment sur aucune des questions.",
    "Alignez le titre de votre page d’accueil, « Peintre en bâtiment », et le type HousePainter de votre schema sur votre H1, qui annonce une entreprise tous corps d’état.",
    "Précisez dans vos mentions légales que le 10 rue du Colisée à Paris est votre adresse d’immatriculation, et que vous recevez au 93 bis avenue Foch à Saint-Maur.",
    ...technicalHelp("renovation-ici.fr et partoomaps.co"),
  ],
  selfNames: ["Arc en Ciel"],
  questions: cityQuestions("Saint-Maur-des-Fossés"),
  aliases: [],
  passes: saintMaurPasses,
};

const adk: CompanyRecord = {
  slug: "adk-renovation",
  name: "ADK Rénovation",
  city: "Saint-Maur-des-Fossés",
  site: "https://adkrenovation.com/",
  phone: "06 64 89 09 88",
  email: "adk.renovation@gmail.com",
  rating: "5/5, 48 avis",
  finding: null,
  help: [
    "Écrivez une adresse complète sur votre site, qui indique seulement « Av. du Bac » à Saint-Maur-des-Fossés, alors que l’annuaire des entreprises place votre siège au 51 rue Heurtault à Aubervilliers.",
    "Vérifiez le SIRET de votre schema, 801 324 427 00026 : l’annuaire des entreprises n’indique qu’un établissement, au SIRET 801 324 427 00013.",
    "Publiez une page salle de bain à Saint-Maur-des-Fossés : vous n’êtes nommé sur aucune des réponses à cette question, ni par ChatGPT, ni par Gemini, Perplexity ou Claude.",
    "Partez de « meilleur rénovateur », où ChatGPT vous place 2e avec vos 48 avis et le 06 64 89 09 88, pour une page surélévation et extension à Saint-Maur.",
    "Remplacez dans votre schema les liens sameAs vers une recherche Google et vers la page d’accueil de linkedin.com par l’adresse de votre fiche Google et de votre page LinkedIn.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["ADK Rénovation"],
  questions: cityQuestions("Saint-Maur-des-Fossés"),
  aliases: [],
  passes: saintMaurPasses,
};

const charentonRental =
  "La réponse, en anglais, parle de location de salles, sans entreprise de rénovation.";

const helmo: CompanyRecord = {
  slug: "helmo-renovation",
  name: "Helmo Rénovation",
  city: "Charenton-le-Pont",
  site: "https://helmo-renovation.fr/",
  phone: "09 78 45 08 04",
  email: "contact@helmo-renovation.fr",
  rating: "5/5, 37 avis",
  finding: null,
  help: [
    "Gardez votre fiche au 29 avenue Anatole France : ChatGPT vous place 1er sur les cinq réponses, avec le 09 78 45 08 04.",
    "Faites passer la catégorie de votre fiche Google, affichée comme électricien, à entreprise de rénovation : sur la salle de bain, Gemini cite trois fois Cuisi'Bains Créations et ne vous nomme pas.",
    "Vérifiez vos nombres d’avis : la liste Google affiche 37 avis, ChatGPT écrit 110, et une fiche reprise par Claude en donne 61.",
    "Donnez à l’Organization de votre schema le nom Helmo Rénovation, au lieu de « helmo-renovation.fr », comme votre LocalBusiness le fait déjà.",
    "Publiez une page salle de bain à Charenton-le-Pont, à côté de votre réalisation d’appartement à Charenton : votre domaine n’apparaît dans aucune source citée, ce sont PagesJaunes et des annuaires qui portent votre nom.",
    "Rétablissez une page contact sur votre site : l’adresse helmo-renovation.fr/contact/ renvoie une erreur 404.",
    ...technicalHelp("renovation-ici.fr et PagesJaunes"),
  ],
  selfNames: ["Helmo Rénovation"],
  questions: cityQuestions("Charenton-le-Pont"),
  aliases: [],
  passes: [
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Helmo Rénovation",
        "Hercules Rénovation",
        "RENOVAM",
        "Alliance Rénovation",
        "TOMM Rénovation",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Helmo Rénovation",
        "Hercules Rénovation",
        "Alliance Rénovation",
        "Cuisi'Bains Créations",
      ],
    },
    {
      engine: "chatgpt",
      question: "core",
      names: [
        "Helmo Rénovation",
        "Hercules Rénovation",
        "Cuisi'Bains Créations",
        "TOMM Rénovation",
      ],
    },
    {
      engine: "chatgpt",
      question: "meilleur",
      names: [
        "Helmo Rénovation",
        "JFD Rénovation",
        "K.H Renovation",
        "Homenext",
        "Hercules Rénovation",
      ],
    },
    {
      engine: "chatgpt",
      question: "third",
      names: [
        "Helmo Rénovation",
        "JFD Rénovation",
        "Hercules Rénovation",
        "Alliance Rénovation",
        "Homenext",
        "NDB Design",
        "Dovan Benitah",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Cuisi'Bains Créations",
        "Établissements Loiseau",
        "IDFP Concept",
        "Top Décor",
        "Groupe Satisfeco",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Cuisi'Bains Créations",
        "Établissements Loiseau",
        "IDFP Concept",
        "Top Décor",
        "Groupe Satisfeco",
      ],
    },
    {
      engine: "gemini",
      question: "core",
      names: [
        "Cuisi'Bains Créations",
        "Établissements Loiseau",
        "IDFP Concept",
        "Groupe Satisfeco",
      ],
    },
    {
      engine: "gemini",
      question: "meilleur",
      names: [
        "Helmo Rénovation",
        "Top Décor",
        "La Maison des Travaux",
        "Manuel Lescano Vargas",
      ],
    },
    {
      engine: "gemini",
      question: "third",
      names: [
        "Belmard Bâtiment",
        "NEO RENOV",
        "SOCOREBAT Habitat",
        "Helmo Rénovation",
        "Duboëlle Architecte",
        "Romain Malot Architecte",
        "P. P. Cros Architecte",
      ],
    },
    { engine: "perplexity", question: "core", names: [], quote: charentonRental },
    { engine: "perplexity", question: "core", names: [], quote: charentonRental },
    { engine: "perplexity", question: "core", names: [], quote: charentonRental },
    { engine: "perplexity", question: "meilleur", names: ["EremaBat"] },
    {
      engine: "perplexity",
      question: "third",
      names: [],
      quote:
        "La réponse, en anglais, donne l’adresse et le téléphone de la mairie, sans nom d’entreprise.",
    },
    {
      engine: "claude",
      question: "core",
      names: [
        "Helmo Rénovation",
        "Art & Travaux de l’Habitat",
        "K.H Renovation",
        "Stéphane Bonnet",
        "BCMD",
        "Noa Fournier",
      ],
    },
    {
      engine: "claude",
      question: "meilleur",
      names: [
        "JFD Rénovation",
        "Hercules Rénovation",
        "A2S Travaux",
        "Helmo Rénovation",
        "K.H Renovation",
        "Top Décor",
      ],
    },
    {
      engine: "claude",
      question: "third",
      names: [],
      quote:
        "La réponse oriente vers l’agence locale de l’énergie, la mairie et le syndic, sans nom d’entreprise.",
    },
  ],
};

const pertosaDesign: CompanyRecord = {
  slug: "pertosa-design",
  name: "Pertosa Design",
  city: "Lyon",
  site: "https://www.pertosadesign.fr/",
  phone: "04 88 92 73 09",
  email: "contact@pertosadesign.fr",
  rating: "note non affichée",
  finding: null,
  help: [
    "Ajoutez à votre site le SIRET 528 243 827 00037 et l’adresse du siège, 39 bis rue de Marseille à Lyon, qui ne figurent aujourd’hui que dans vos mentions légales.",
    "Publiez une page qui répond mot pour mot à « rénovation de salle de bain à Lyon » : ChatGPT vous place déjà 1er sur cette question, trois fois sur trois.",
    "Demandez à vos clients un avis Google après chaque chantier : votre fiche n’en affiche aucun, alors que Probatis, cité à côté de vous, en montre 54.",
    "Faites citer pertosadesign.fr par les annuaires que les moteurs lisent déjà : votre domaine n’apparaît dans aucune des sources relevées.",
    "Gardez votre titre actuel, qui dit déjà « salle de bain » et « Lyon » : c’est la question où vous êtes cité.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["Pertosa Design", "Pertosa"],
  questions: cityQuestions("Lyon"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["Pertosa Design", "RS.D Bath", "Probatis", "BS Design", "Lyon Travaux"] },
    { engine: "chatgpt", question: "core", names: ["Pertosa Design", "RS.D Bath", "Probatis", "Lyon Travaux", "BS Design"] },
    { engine: "chatgpt", question: "core", names: ["Pertosa Design", "Probatis", "RS.D Bath", "Lyon Travaux"] },
    { engine: "chatgpt", question: "meilleur", names: ["Confiance Travaux", "Probatis", "Revel Rénovation", "Lyon Rénovation", "Batiqualis"] },
    { engine: "chatgpt", question: "third", names: ["Alios Rénovation", "Cosy Loft", "Probatis", "Arch2L", "NewLink"] },
    { engine: "gemini", question: "core", names: ["Nova&Co", "ADC Carrelage", "MB Salle de bains"] },
    { engine: "gemini", question: "core", names: ["MP Plomberie", "ADC Carrelage", "Nova&Co", "MB Salle de bains"] },
    { engine: "gemini", question: "core", names: ["ADC Carrelage", "MB Salle de bains", "Nova&Co"] },
    { engine: "gemini", question: "meilleur", names: ["Alliance Rénovation", "BG Concept", "HAMS Rénovation"] },
    { engine: "gemini", question: "third", names: ["Atelier Christophe Sarlandie", "MH Interior Design", "Agence Hekla", "Little Worker", "Alliance Rénovation", "BG Concept", "Alain Rénovation"] },
    { engine: "perplexity", question: "core", names: ["RE'NEUV", "Confiance Rénovation", "illiCO travaux"] },
    { engine: "perplexity", question: "core", names: ["Finitions Florentin", "Confiance Travaux", "NewLink"] },
    { engine: "perplexity", question: "core", names: ["Probatis", "Confiance Rénovation", "NewLink"] },
    { engine: "perplexity", question: "meilleur", names: ["GP Rénov'", "Confiance Rénovation"] },
    { engine: "perplexity", question: "third", names: ["Renovalyon", "Batiart Création", "NewLink", "Batirenove", "REVEL", "Lyon Rénovation"] },
    { engine: "claude", question: "core", names: ["Pertosa Design", "Probatis", "BS Design"] },
    { engine: "claude", question: "meilleur", names: ["Lyon Travaux", "Probatis", "Lyon Rénovation"] },
    { engine: "claude", question: "third", names: [], quote: "La réponse oriente vers l’ALEC Lyon, puis vers un architecte et des aides, sans nom d’entreprise de travaux." },
  ],
};

const probatis: CompanyRecord = {
  slug: "probatis",
  name: "Probatis",
  city: "Lyon",
  site: "https://www.probatis.fr/",
  phone: "04 89 51 32 56, et 04 37 51 10 24",
  email: "probatis69@gmail.com",
  rating: "5/5, 54 avis",
  finding: null,
  help: [
    "Écrivez sur votre page d’accueil que vous travaillez à Lyon, et pas seulement au 69006 : la question porte sur la ville, et votre titre ne donne que le code postal.",
    "Publiez une page salle de bain à Lyon : vous êtes cité 2e et 3e sur cette question, mais jamais avec un lien vers probatis.fr.",
    "Reprenez vos 54 avis Google sur votre site, avec la note : ChatGPT et Perplexity citent déjà votre fiche, pas votre domaine.",
    "Alignez vos deux numéros : votre page affiche le 04 89 51 32 56 et le 04 37 51 10 24, et ChatGPT n’en retient qu’un.",
    "Visez la question « meilleur rénovateur à Lyon », où vous êtes déjà 2e : une page qui reprend ces mots vous rapproche de la 1re place.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["Probatis", "PROBATIS"],
  questions: cityQuestions("Lyon"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["Pertosa Design", "RS.D Bath", "Probatis", "BS Design", "Lyon Travaux"] },
    { engine: "chatgpt", question: "core", names: ["Pertosa Design", "RS.D Bath", "Probatis", "Lyon Travaux", "BS Design"] },
    { engine: "chatgpt", question: "core", names: ["Pertosa Design", "Probatis", "RS.D Bath", "Lyon Travaux"] },
    { engine: "chatgpt", question: "meilleur", names: ["Confiance Travaux", "Probatis", "Revel Rénovation", "Lyon Rénovation", "Batiqualis"] },
    { engine: "chatgpt", question: "third", names: ["Alios Rénovation", "Cosy Loft", "Probatis", "Arch2L", "NewLink"] },
    { engine: "gemini", question: "core", names: ["Nova&Co", "ADC Carrelage", "MB Salle de bains"] },
    { engine: "gemini", question: "core", names: ["MP Plomberie", "ADC Carrelage", "Nova&Co", "MB Salle de bains"] },
    { engine: "gemini", question: "core", names: ["ADC Carrelage", "MB Salle de bains", "Nova&Co"] },
    { engine: "gemini", question: "meilleur", names: ["Alliance Rénovation", "BG Concept", "HAMS Rénovation"] },
    { engine: "gemini", question: "third", names: ["Atelier Christophe Sarlandie", "MH Interior Design", "Agence Hekla", "Little Worker", "Alliance Rénovation", "BG Concept", "Alain Rénovation"] },
    { engine: "perplexity", question: "core", names: ["RE'NEUV", "Confiance Rénovation", "illiCO travaux"] },
    { engine: "perplexity", question: "core", names: ["Finitions Florentin", "Confiance Travaux", "NewLink"] },
    { engine: "perplexity", question: "core", names: ["Probatis", "Confiance Rénovation", "NewLink"] },
    { engine: "perplexity", question: "meilleur", names: ["GP Rénov'", "Confiance Rénovation"] },
    { engine: "perplexity", question: "third", names: ["Renovalyon", "Batiart Création", "NewLink", "Batirenove", "REVEL", "Lyon Rénovation"] },
    { engine: "claude", question: "core", names: ["Pertosa Design", "Probatis", "BS Design"] },
    { engine: "claude", question: "meilleur", names: ["Lyon Travaux", "Probatis", "Lyon Rénovation"] },
    { engine: "claude", question: "third", names: [], quote: "La réponse oriente vers l’ALEC Lyon, puis vers un architecte et des aides, sans nom d’entreprise de travaux." },
  ],
};

const creativHabitat: CompanyRecord = {
  slug: "creativ-habitat",
  name: "Créativ'Habitat",
  city: "Marseille",
  site: "https://www.creativ-habitat.com/",
  phone: "06 75 45 22 20",
  email: "contact@creativ-habitat.com",
  rating: "4,7/5, 15 avis",
  finding: null,
  help: [
    "Mettez votre SIREN 990 317 802 et votre adresse du 15e arrondissement sur votre page d’accueil : aujourd’hui, seul votre téléphone 06 75 45 22 20 est visible.",
    "Publiez une page « rénovation de salle de bain à Marseille » : ChatGPT vous cite 3e et 4e sur cette question, sans jamais montrer votre site.",
    "Reprenez vos 15 avis vérifiés sur votre page d’accueil, avec la note de 4,7 : Perplexity ne vous cite qu’une fois, en 4e.",
    "Ajoutez un schema LocalBusiness avec votre adresse complète : votre page n’en déclare aucun.",
    "Visez les questions « meilleur rénovateur » et « rénovation d’appartement » à Marseille, où vous n’êtes pas nommé.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["Créativ'Habitat", "Créativ Habitat", "Creativ'Habitat"],
  questions: cityQuestions("Marseille"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["GD Rénovation & Fils", "David Manoukian", "Hafiz Rénovations", "Créativ'Habitat"] },
    { engine: "chatgpt", question: "core", names: ["GD Rénovation & Fils", "Hafiz Rénovations", "Créativ'Habitat", "David Manoukian", "Catanzaro Plomberie"] },
    { engine: "chatgpt", question: "core", names: ["David Manoukian", "Hafiz Rénovations", "GD Rénovation & Fils", "Abeille Rénovation", "Catanzaro Plomberie"] },
    { engine: "chatgpt", question: "meilleur", names: ["La Provençale de Rénovation", "Demigneux Rénovation", "Abeille Rénovation", "Edifice Project", "Hafiz Rénovations"] },
    { engine: "chatgpt", question: "third", names: ["La Provençale de Rénovation", "Abeille Rénovation", "MeD ReNOV'", "Alliance Réhabilitation", "Berkail"] },
    { engine: "gemini", question: "core", names: ["Martel Rénovation", "SARL Lefevre-Fillol"] },
    { engine: "gemini", question: "core", names: [], quote: "La réponse décrit les profils d’artisans et de maîtres d’œuvre, sans nom d’entreprise." },
    { engine: "gemini", question: "core", names: [], quote: "La réponse décrit les profils d’artisans et de maîtres d’œuvre, sans nom d’entreprise." },
    { engine: "gemini", question: "meilleur", names: [], quote: "La réponse explique qu’il n’existe pas un meilleur rénovateur unique, sans nom d’entreprise." },
    { engine: "gemini", question: "third", names: [], quote: "La réponse décrit les profils à contacter selon le projet, sans nom d’entreprise." },
    { engine: "perplexity", question: "core", names: [], quote: "La réponse, sur une location de salle, cite le Palais du Pharo, l’InterContinental et le Sofitel, sans entreprise de travaux." },
    { engine: "perplexity", question: "core", names: ["Neos Bâtiment", "Rénov' Maison", "La Provençale de Rénovation", "Progineer"] },
    { engine: "perplexity", question: "core", names: ["Neos Bâtiment", "Rénov' Maison", "La Provençale de Rénovation"] },
    { engine: "perplexity", question: "meilleur", names: ["Abrenov", "Art de Rénovation", "La Provençale de Rénovation", "Créativ'Habitat", "R2Noov", "Rénov' Maison"] },
    { engine: "perplexity", question: "third", names: [], quote: "La réponse donne le 06 28 31 86 20 de Renov13 et cite Neos Bâtiment, sans nommer les deux entreprises de cet audit." },
    { engine: "claude", question: "core", names: ["GD Rénovation"] },
    { engine: "claude", question: "meilleur", names: [], quote: "La réponse dit qu’il n’existe pas de classement officiel et renvoie vers des annuaires, sans nom d’entreprise." },
    { engine: "claude", question: "third", names: [], quote: "La réponse commence par les organismes publics gratuits, sans nom d’entreprise de travaux." },
  ],
};

const provencale: CompanyRecord = {
  slug: "la-provencale",
  name: "La Provençale de Rénovation",
  city: "Marseille",
  site: "https://www.laprovencalederenovation.com/",
  phone: "numéro non publié",
  email: "contact@laprovencalederenovation.com",
  rating: "note non affichée",
  finding: "Le site annonce « depuis 1980 », alors que la société a été créée le 28 juin 2022.",
  help: [
    "Retirez « depuis 1980 » de votre page d’accueil, ou prouvez-le : le registre indique une création le 28 juin 2022, et Perplexity répète déjà « active depuis 1980 ».",
    "Affichez votre adresse, 9 boulevard Aguillon à Marseille, et un numéro de téléphone sur votre page d’accueil : aucun des deux n’y figure.",
    "Ajoutez votre SIREN 921 815 601 dans vos mentions légales : la page n’en montre pas.",
    "Publiez une page salle de bain à Marseille : vous êtes 1er sur « meilleur rénovateur », mais absent des trois réponses de ChatGPT sur la salle de bain.",
    "Faites citer laprovencalederenovation.com par les annuaires : Perplexity vous nomme, sans lien vers votre site.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["La Provençale de Rénovation", "La Provençale"],
  questions: cityQuestions("Marseille"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["GD Rénovation & Fils", "David Manoukian", "Hafiz Rénovations", "Créativ'Habitat"] },
    { engine: "chatgpt", question: "core", names: ["GD Rénovation & Fils", "Hafiz Rénovations", "Créativ'Habitat", "David Manoukian", "Catanzaro Plomberie"] },
    { engine: "chatgpt", question: "core", names: ["David Manoukian", "Hafiz Rénovations", "GD Rénovation & Fils", "Abeille Rénovation", "Catanzaro Plomberie"] },
    { engine: "chatgpt", question: "meilleur", names: ["La Provençale de Rénovation", "Demigneux Rénovation", "Abeille Rénovation", "Edifice Project", "Hafiz Rénovations"] },
    { engine: "chatgpt", question: "third", names: ["La Provençale de Rénovation", "Abeille Rénovation", "MeD ReNOV'", "Alliance Réhabilitation", "Berkail"] },
    { engine: "gemini", question: "core", names: ["Martel Rénovation", "SARL Lefevre-Fillol"] },
    { engine: "gemini", question: "core", names: [], quote: "La réponse décrit les profils d’artisans et de maîtres d’œuvre, sans nom d’entreprise." },
    { engine: "gemini", question: "core", names: [], quote: "La réponse décrit les profils d’artisans et de maîtres d’œuvre, sans nom d’entreprise." },
    { engine: "gemini", question: "meilleur", names: [], quote: "La réponse explique qu’il n’existe pas un meilleur rénovateur unique, sans nom d’entreprise." },
    { engine: "gemini", question: "third", names: [], quote: "La réponse décrit les profils à contacter selon le projet, sans nom d’entreprise." },
    { engine: "perplexity", question: "core", names: [], quote: "La réponse, sur une location de salle, cite le Palais du Pharo, l’InterContinental et le Sofitel, sans entreprise de travaux." },
    { engine: "perplexity", question: "core", names: ["Neos Bâtiment", "Rénov' Maison", "La Provençale de Rénovation", "Progineer"] },
    { engine: "perplexity", question: "core", names: ["Neos Bâtiment", "Rénov' Maison", "La Provençale de Rénovation"] },
    { engine: "perplexity", question: "meilleur", names: ["Abrenov", "Art de Rénovation", "La Provençale de Rénovation", "Créativ'Habitat", "R2Noov", "Rénov' Maison"] },
    { engine: "perplexity", question: "third", names: [], quote: "La réponse donne le 06 28 31 86 20 de Renov13 et cite Neos Bâtiment, sans nommer les deux entreprises de cet audit." },
    { engine: "claude", question: "core", names: ["GD Rénovation"] },
    { engine: "claude", question: "meilleur", names: [], quote: "La réponse dit qu’il n’existe pas de classement officiel et renvoie vers des annuaires, sans nom d’entreprise." },
    { engine: "claude", question: "third", names: [], quote: "La réponse commence par les organismes publics gratuits, sans nom d’entreprise de travaux." },
  ],
};

const caRenovation: CompanyRecord = {
  slug: "ca-renovation",
  name: "CA Rénovation",
  city: "Toulouse",
  site: "https://www.ca-renovation-toulouse.fr/",
  phone: "06 76 31 27 48",
  email: "contact@ca-renovation-toulouse.fr",
  rating: "4,9/5, 139 avis",
  finding: "Les mentions légales du site ne donnent ni SIREN, ni adresse, ni responsable.",
  help: [
    "Ajoutez une page de mentions légales avec votre SIREN, votre adresse et le nom du responsable : votre page actuelle n’en contient aucune.",
    "Écrivez « CA Rénovation » partout de la même façon : ChatGPT vous écrit aussi « CA RENOVATION Toulouse » et vous place 1er, 2e ou 3e selon les réponses.",
    "Reprenez vos 139 avis Google à 4,9 sur votre page d’accueil : les moteurs citent votre fiche, pas votre domaine.",
    "Publiez une page « rénovation de salle de bain à Toulouse » : c’est la question où ChatGPT vous cite cinq fois sur cinq.",
    "Faites citer ca-renovation-toulouse.fr par les annuaires que les moteurs lisent : votre domaine n’est dans aucune de leurs sources.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["CA Rénovation", "CA RENOVATION", "CA Rénovation Toulouse"],
  questions: cityQuestions("Toulouse"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["Beaux Bains", "CA Rénovation", "Bedouret Rénovation", "Bourdeaux Artisan", "RE'NEUV"] },
    { engine: "chatgpt", question: "core", names: ["CA Rénovation", "Beaux Bains", "RENO'EF31", "Bédouret Rénovation", "Bourdeaux Artisan"] },
    { engine: "chatgpt", question: "core", names: ["Beaux Bains", "CA Rénovation", "RENO'EF31", "Marbrotech", "Bourdeaux Artisan"] },
    { engine: "chatgpt", question: "meilleur", names: ["CA Rénovation", "Effi Renov", "Artisans-Réno", "RE'NEUV"] },
    { engine: "chatgpt", question: "third", names: ["Artisans-Réno", "CA Rénovation", "ARC 31", "NC'Réno"] },
    { engine: "gemini", question: "core", names: ["DENIS-RENOVATION", "ARC 31"] },
    { engine: "gemini", question: "core", names: ["LMZ", "Denis Rénovation"] },
    { engine: "gemini", question: "core", names: ["DENIS Rénovation"] },
    { engine: "gemini", question: "meilleur", names: ["CHÉTOI", "Camif Habitat"] },
    { engine: "gemini", question: "third", names: [], quote: "La réponse décrit les profils à contacter selon l’ampleur des travaux, sans nom d’entreprise." },
    { engine: "perplexity", question: "core", names: ["Parole de Bain", "ARC31", "OVA Rénov"] },
    { engine: "perplexity", question: "core", names: ["Parole de Bain", "OVA Rénov", "ARC31"] },
    { engine: "perplexity", question: "core", names: ["Parole de Bain", "OVA Rénov", "ARC31", "Habitat & Énergies"] },
    { engine: "perplexity", question: "meilleur", names: ["3PE Rénovation", "Rénovation Maison Toulouse"] },
    { engine: "perplexity", question: "third", names: ["Toulouse Renov'", "Avenir Rénovations"] },
    { engine: "claude", question: "core", names: ["CA Rénovation", "RE'NEUV"] },
    { engine: "claude", question: "meilleur", names: ["CA Rénovation", "RE'NEUV"] },
    { engine: "claude", question: "third", names: [], quote: "La réponse oriente vers Toulouse Métropole Rénov’, sans nom d’entreprise de travaux." },
  ],
};

const paroleDeBain: CompanyRecord = {
  slug: "parole-de-bain",
  name: "Parole de Bain",
  city: "Toulouse",
  site: "https://paroledebain.fr/",
  phone: "05 82 95 17 21",
  email: "contact@paroledebain.fr",
  rating: "note non affichée",
  finding: null,
  help: [
    "Ajoutez votre SIREN 908 995 103 et votre siège, 13 rue Fernand Léger à Tournefeuille, sur votre page d’accueil : ils ne sont que dans vos mentions légales.",
    "Publiez une page qui répond à « meilleur rénovateur à Toulouse » et à « rénovation d’appartement à Toulouse » : Perplexity vous cite 1er sur la salle de bain, et personne ne vous cite sur les deux autres questions.",
    "Reprenez votre numéro 05 82 95 17 21 à côté de votre nom dans vos titres de pages : Perplexity vous cite sans vos coordonnées.",
    "Demandez des avis Google après chaque chantier : votre fiche n’est citée par aucun moteur, alors que votre site l’est trois fois par Perplexity.",
    "Gardez votre titre « Spécialiste de la salle de bain à Toulouse » : c’est exactement la question où vous apparaissez.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["Parole de Bain"],
  questions: cityQuestions("Toulouse"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["Beaux Bains", "CA Rénovation", "Bedouret Rénovation", "Bourdeaux Artisan", "RE'NEUV"] },
    { engine: "chatgpt", question: "core", names: ["CA Rénovation", "Beaux Bains", "RENO'EF31", "Bédouret Rénovation", "Bourdeaux Artisan"] },
    { engine: "chatgpt", question: "core", names: ["Beaux Bains", "CA Rénovation", "RENO'EF31", "Marbrotech", "Bourdeaux Artisan"] },
    { engine: "chatgpt", question: "meilleur", names: ["CA Rénovation", "Effi Renov", "Artisans-Réno", "RE'NEUV"] },
    { engine: "chatgpt", question: "third", names: ["Artisans-Réno", "CA Rénovation", "ARC 31", "NC'Réno"] },
    { engine: "gemini", question: "core", names: ["DENIS-RENOVATION", "ARC 31"] },
    { engine: "gemini", question: "core", names: ["LMZ", "Denis Rénovation"] },
    { engine: "gemini", question: "core", names: ["DENIS Rénovation"] },
    { engine: "gemini", question: "meilleur", names: ["CHÉTOI", "Camif Habitat"] },
    { engine: "gemini", question: "third", names: [], quote: "La réponse décrit les profils à contacter selon l’ampleur des travaux, sans nom d’entreprise." },
    { engine: "perplexity", question: "core", names: ["Parole de Bain", "ARC31", "OVA Rénov"] },
    { engine: "perplexity", question: "core", names: ["Parole de Bain", "OVA Rénov", "ARC31"] },
    { engine: "perplexity", question: "core", names: ["Parole de Bain", "OVA Rénov", "ARC31", "Habitat & Énergies"] },
    { engine: "perplexity", question: "meilleur", names: ["3PE Rénovation", "Rénovation Maison Toulouse"] },
    { engine: "perplexity", question: "third", names: ["Toulouse Renov'", "Avenir Rénovations"] },
    { engine: "claude", question: "core", names: ["CA Rénovation", "RE'NEUV"] },
    { engine: "claude", question: "meilleur", names: ["CA Rénovation", "RE'NEUV"] },
    { engine: "claude", question: "third", names: [], quote: "La réponse oriente vers Toulouse Métropole Rénov’, sans nom d’entreprise de travaux." },
  ],
};

const renoV: CompanyRecord = {
  slug: "renov-bordeaux",
  name: "RénoV Bordeaux",
  city: "Bordeaux",
  site: "https://www.groupe-renov.fr/",
  phone: "05 32 00 21 65",
  email: "jchampion@embely.fr",
  rating: "note non affichée",
  finding: "Le siège inscrit au registre est à Parempuyre, alors que le site annonce Bordeaux.",
  help: [
    "Écrivez sur votre site que votre siège est au 46 rue de Ruat à Bordeaux, et que le registre vous domicilie à Parempuyre : les deux adresses circulent déjà.",
    "Affichez sur votre site un e-mail à votre nom : votre page ne montre que jchampion@embely.fr, qui est l’adresse du groupe.",
    "Publiez une page « rénovation de salle de bain à Bordeaux » : vous êtes cité 1er sur « meilleur rénovateur » et sur l’appartement, mais absent de la salle de bain chez ChatGPT.",
    "Reprenez votre SIRET 901 552 448 00028 sur votre page d’accueil : il n’est que dans vos mentions légales.",
    "Faites pointer vos annuaires vers groupe-renov.fr : Perplexity vous cite quatre fois, une seule avec votre domaine.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["RenoV", "RénoV"],
  questions: cityQuestions("Bordeaux"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["Tendance et Vous", "Bulneo", "MARENOV33", "Forhome Travaux", "ASO"] },
    { engine: "chatgpt", question: "core", names: ["Tendance & Vous", "Ma Rénovation Travaux", "Bulneo", "Aquitaine Second Œuvre", "Forhome Travaux"] },
    { engine: "chatgpt", question: "core", names: ["Tendance & Vous", "Bulneo", "Ma Rénovation Travaux", "Aquitaine Second Œuvre", "Forhome Travaux"] },
    { engine: "chatgpt", question: "meilleur", names: ["Ma Rénovation Travaux", "MARENOV33", "Rénovation & Maintenance Bordeaux", "Maison Travaux & Rénovation", "Little Worker"] },
    { engine: "chatgpt", question: "third", names: ["MARENOV33", "Little Worker", "Ma Rénovation Travaux", "Notes de Styles", "Camille Aroldi"] },
    { engine: "gemini", question: "core", names: ["SBM 33"] },
    { engine: "gemini", question: "core", names: ["JFS Rénovation", "SBM 33", "LDA - Ladrilho Design Azulejo", "Bouliac Services", "Bulneo", "DIS"] },
    { engine: "gemini", question: "core", names: ["JFS Rénovation", "Acer Création"] },
    { engine: "gemini", question: "meilleur", names: [], quote: "La réponse explique qu’il n’existe pas un meilleur rénovateur unique, sans nom d’entreprise." },
    { engine: "gemini", question: "third", names: [], quote: "La réponse dit seulement : « Je ne suis qu’un modèle de langage. Je ne peux pas vous aider à ce sujet. »" },
    { engine: "perplexity", question: "core", names: ["MY RENOV", "Noïa", "Ma Rénovation Travaux"] },
    { engine: "perplexity", question: "core", names: ["Maïka Rénovation", "DIS", "MERIAI 33", "Bati'Art Construction", "MY RENOV", "Ébène Rénovation", "Léon Chopin"] },
    { engine: "perplexity", question: "core", names: ["Ma Rénovation Travaux", "Intérieur Rénovation", "Premium Rénovation", "MY RENOV", "RenoV", "Groupe Le Carré", "ISY Bâtiment", "Bossina"] },
    { engine: "perplexity", question: "meilleur", names: [], quote: "La réponse renvoie vers un annuaire de 42 entreprises, sans en nommer aucune." },
    { engine: "perplexity", question: "third", names: ["Rénovation Bordeaux", "Ma Rénov'", "Groupe Le Carré", "Avenir Rénovations", "MY RENOV"] },
    { engine: "claude", question: "core", names: ["RenoV", "Avenir Rénovations"] },
    { engine: "claude", question: "meilleur", names: ["RenoV", "DIS", "Léon Chopin"] },
    { engine: "claude", question: "third", names: ["RenoV", "DIS"] },
  ],
};

const dis: CompanyRecord = {
  slug: "dis-bordeaux",
  name: "DIS",
  city: "Bordeaux",
  site: "https://www.dis-bordeaux.fr/",
  phone: "05 56 75 56 56",
  email: "contact@dis-bordeaux.fr",
  rating: "note non affichée",
  finding: "Le sitemap annoncé pointe vers dis-bordeaux.netlify.app, et le site n’a pas de page de mentions légales.",
  help: [
    "Ajoutez une page de mentions légales à votre site : il n’en a pas, et votre sitemap pointe vers dis-bordeaux.netlify.app au lieu de dis-bordeaux.fr.",
    "Écrivez « rénovation de salle de bain » dans votre titre : il dit aujourd’hui « Chauffage Plomberie Bordeaux », et vous êtes absent de la salle de bain chez ChatGPT.",
    "Publiez votre SIREN 513 092 445 et votre adresse, 26 rue du Solarium à Gradignan, sur votre page d’accueil : ils ne sont que dans votre schema.",
    "Reprenez votre note Google sur votre site : Perplexity vous cite 2e sans aucun avis.",
    "Visez la question « meilleur rénovateur à Bordeaux », où vous n’êtes pas nommé, alors que votre schema indique une activité depuis 1984.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["DIS"],
  questions: cityQuestions("Bordeaux"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["Tendance et Vous", "Bulneo", "MARENOV33", "Forhome Travaux", "ASO"] },
    { engine: "chatgpt", question: "core", names: ["Tendance & Vous", "Ma Rénovation Travaux", "Bulneo", "Aquitaine Second Œuvre", "Forhome Travaux"] },
    { engine: "chatgpt", question: "core", names: ["Tendance & Vous", "Bulneo", "Ma Rénovation Travaux", "Aquitaine Second Œuvre", "Forhome Travaux"] },
    { engine: "chatgpt", question: "meilleur", names: ["Ma Rénovation Travaux", "MARENOV33", "Rénovation & Maintenance Bordeaux", "Maison Travaux & Rénovation", "Little Worker"] },
    { engine: "chatgpt", question: "third", names: ["MARENOV33", "Little Worker", "Ma Rénovation Travaux", "Notes de Styles", "Camille Aroldi"] },
    { engine: "gemini", question: "core", names: ["SBM 33"] },
    { engine: "gemini", question: "core", names: ["JFS Rénovation", "SBM 33", "LDA - Ladrilho Design Azulejo", "Bouliac Services", "Bulneo", "DIS"] },
    { engine: "gemini", question: "core", names: ["JFS Rénovation", "Acer Création"] },
    { engine: "gemini", question: "meilleur", names: [], quote: "La réponse explique qu’il n’existe pas un meilleur rénovateur unique, sans nom d’entreprise." },
    { engine: "gemini", question: "third", names: [], quote: "La réponse dit seulement : « Je ne suis qu’un modèle de langage. Je ne peux pas vous aider à ce sujet. »" },
    { engine: "perplexity", question: "core", names: ["MY RENOV", "Noïa", "Ma Rénovation Travaux"] },
    { engine: "perplexity", question: "core", names: ["Maïka Rénovation", "DIS", "MERIAI 33", "Bati'Art Construction", "MY RENOV", "Ébène Rénovation", "Léon Chopin"] },
    { engine: "perplexity", question: "core", names: ["Ma Rénovation Travaux", "Intérieur Rénovation", "Premium Rénovation", "MY RENOV", "RenoV", "Groupe Le Carré", "ISY Bâtiment", "Bossina"] },
    { engine: "perplexity", question: "meilleur", names: [], quote: "La réponse renvoie vers un annuaire de 42 entreprises, sans en nommer aucune." },
    { engine: "perplexity", question: "third", names: ["Rénovation Bordeaux", "Ma Rénov'", "Groupe Le Carré", "Avenir Rénovations", "MY RENOV"] },
    { engine: "claude", question: "core", names: ["RenoV", "Avenir Rénovations"] },
    { engine: "claude", question: "meilleur", names: ["RenoV", "DIS", "Léon Chopin"] },
    { engine: "claude", question: "third", names: ["RenoV", "DIS"] },
  ],
};

const renocem: CompanyRecord = {
  slug: "renocem-habitat",
  name: "Rénocem Habitat",
  city: "Nantes",
  site: "https://renocemhabitat.com/",
  phone: "02 85 52 97 13",
  email: "secretariat@renocemhabitat.com",
  rating: "note non affichée",
  finding: null,
  help: [
    "Mettez votre adresse complète, 8 place Alfred Radigois à Saint-Sébastien-sur-Loire, dans votre titre : il ne dit que « Nantes ».",
    "Ajoutez votre SIRET 100 570 605 00012 sur votre page d’accueil : il n’est que dans vos mentions légales.",
    "Publiez une page « meilleur rénovateur à Nantes » : vous êtes 1er sur la salle de bain chez ChatGPT, et absent de cette question.",
    "Reprenez vos avis Google sur votre site : Gemini cite votre domaine trois fois, sans votre note.",
    "Ouvrez votre page de devis aux robots : votre robots.txt interdit /devis-salle-de-bain.html, qui est pourtant votre page la plus précise.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["Rénocem Habitat", "Rénocem", "Renocem Habitat"],
  questions: cityQuestions("Nantes"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["Rénocem Habitat", "AQUA'RENOV", "Monsieur Salle de Bain", "Delalande Showroom", "Valoriseco"] },
    { engine: "chatgpt", question: "core", names: ["AQUA'RENOV", "Rénocem Habitat", "Monsieur Salle de Bain", "Valoriseco", "eauKré"] },
    { engine: "chatgpt", question: "core", names: ["Rénocem Habitat", "Monsieur Salle de Bain", "AQUA'RENOV", "Delalande Showroom", "NB Rénovation"] },
    { engine: "chatgpt", question: "meilleur", names: ["Bo Travaux", "Génie Multiservices et Rénovation", "Valoriseco", "Renovatys", "Little Worker"] },
    { engine: "chatgpt", question: "third", names: ["Cust'Home", "Arka Home", "Domoko", "Génie Multiservices et Rénovation", "TRIHOM", "Ocordo Travaux"] },
    { engine: "gemini", question: "core", names: ["RénovéO", "Rénocem Habitat", "ACN"] },
    { engine: "gemini", question: "core", names: ["eauKré", "Presencia", "RénovéO"] },
    { engine: "gemini", question: "core", names: ["eauKré", "RénovéO"] },
    { engine: "gemini", question: "meilleur", names: ["Valoriseco", "RénovéO", "Les Chantiers d'Arnaud"] },
    { engine: "gemini", question: "third", names: [], quote: "La réponse dit seulement : « Je suis un modèle de langage. Cela dépasse ce pour quoi j’ai été conçu. »" },
    { engine: "perplexity", question: "core", names: ["IDEO", "Rénocem Habitat", "RénovéO", "3B RENOV44"] },
    { engine: "perplexity", question: "core", names: [], quote: "La réponse parle d’Airbus Atlantic, d’une agence web et d’un cabinet de recrutement, sans entreprise de travaux." },
    { engine: "perplexity", question: "core", names: ["RénovéO", "LPTT", "Renovat Nantes", "Valoriseco"] },
    { engine: "perplexity", question: "meilleur", names: ["RénovéO"] },
    { engine: "perplexity", question: "third", names: ["Mon Projet Rénov"] },
    { engine: "claude", question: "core", names: ["Monsieur Salle de Bain"] },
    { engine: "claude", question: "meilleur", names: ["RénovéO"] },
    { engine: "claude", question: "third", names: [], quote: "La réponse oriente vers l’Espace Conseil France Rénov’, sans nom d’entreprise de travaux." },
  ],
};

const renoveo: CompanyRecord = {
  slug: "renoveo",
  name: "RénovéO",
  city: "Nantes",
  site: "https://renoveo-nantes.fr/",
  phone: "02 40 38 95 96",
  email: "renoveo@renoveo.net",
  rating: "note non affichée",
  finding: "Le fichier robots.txt du site existe mais il est vide.",
  help: [
    "Ajoutez un fichier robots.txt à votre site : renoveo-nantes.fr/robots.txt répond, mais il est vide.",
    "Écrivez votre SIREN 503 721 110 et votre adresse, 1 chemin du Fort de l’Évêque à Treillières, sur votre page d’accueil.",
    "Publiez une page « rénovation de salle de bain à Nantes » : Gemini vous cite sur cette question, sans lien vers votre site.",
    "Reprenez votre numéro 02 40 38 95 96 à côté de votre nom dans vos titres : les moteurs vous citent sans vos coordonnées.",
    "Visez « meilleur rénovateur à Nantes », où Claude vous cite déjà : une page qui reprend ces mots vous place devant les annuaires.",
    ...technicalHelp("renovation-ici.fr"),
  ],
  selfNames: ["RénovéO", "Rénovéo", "Renoveo"],
  questions: cityQuestions("Nantes"),
  aliases: [],
  passes: [
    { engine: "chatgpt", question: "core", names: ["Rénocem Habitat", "AQUA'RENOV", "Monsieur Salle de Bain", "Delalande Showroom", "Valoriseco"] },
    { engine: "chatgpt", question: "core", names: ["AQUA'RENOV", "Rénocem Habitat", "Monsieur Salle de Bain", "Valoriseco", "eauKré"] },
    { engine: "chatgpt", question: "core", names: ["Rénocem Habitat", "Monsieur Salle de Bain", "AQUA'RENOV", "Delalande Showroom", "NB Rénovation"] },
    { engine: "chatgpt", question: "meilleur", names: ["Bo Travaux", "Génie Multiservices et Rénovation", "Valoriseco", "Renovatys", "Little Worker"] },
    { engine: "chatgpt", question: "third", names: ["Cust'Home", "Arka Home", "Domoko", "Génie Multiservices et Rénovation", "TRIHOM", "Ocordo Travaux"] },
    { engine: "gemini", question: "core", names: ["RénovéO", "Rénocem Habitat", "ACN"] },
    { engine: "gemini", question: "core", names: ["eauKré", "Presencia", "RénovéO"] },
    { engine: "gemini", question: "core", names: ["eauKré", "RénovéO"] },
    { engine: "gemini", question: "meilleur", names: ["Valoriseco", "RénovéO", "Les Chantiers d'Arnaud"] },
    { engine: "gemini", question: "third", names: [], quote: "La réponse dit seulement : « Je suis un modèle de langage. Cela dépasse ce pour quoi j’ai été conçu. »" },
    { engine: "perplexity", question: "core", names: ["IDEO", "Rénocem Habitat", "RénovéO", "3B RENOV44"] },
    { engine: "perplexity", question: "core", names: [], quote: "La réponse parle d’Airbus Atlantic, d’une agence web et d’un cabinet de recrutement, sans entreprise de travaux." },
    { engine: "perplexity", question: "core", names: ["RénovéO", "LPTT", "Renovat Nantes", "Valoriseco"] },
    { engine: "perplexity", question: "meilleur", names: ["RénovéO"] },
    { engine: "perplexity", question: "third", names: ["Mon Projet Rénov"] },
    { engine: "claude", question: "core", names: ["Monsieur Salle de Bain"] },
    { engine: "claude", question: "meilleur", names: ["RénovéO"] },
    { engine: "claude", question: "third", names: [], quote: "La réponse oriente vers l’Espace Conseil France Rénov’, sans nom d’entreprise de travaux." },
  ],
};

const records: readonly CompanyRecord[] = [
  master,
  art,
  ha,
  habiteum,
  serrero,
  renovInterieur,
  rolitech,
  helmo,
  arcEnCiel,
  adk,
  pertosaDesign,
  probatis,
  creativHabitat,
  provencale,
  caRenovation,
  paroleDeBain,
  renoV,
  dis,
  renocem,
  renoveo,
];

export function listCompanyRecords(): readonly CompanyRecord[] {
  return records;
}

export function getCompanyRecord(slug: string): CompanyRecord | null {
  return records.find((record) => record.slug === slug) ?? null;
}
