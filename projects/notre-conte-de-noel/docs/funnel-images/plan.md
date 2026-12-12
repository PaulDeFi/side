# Notre Conte de Noël — plan des illustrations

Source : PaulDeFi/side@main, projects/notre-conte-de-noel/lib/funnel.ts + components/funnel-wizard.tsx.
Les chips de plusieurs étapes dépendent du « ton » (funnelTone) du destinataire, d'où un jeu d'images par ton :
- **couple** : mari, femme, couple-amis, partenaire — et aussi « autre » (même jeu de chips par défaut)
- **ami** : meilleure-amie, meilleur-ami, ami
- **parent** : maman, papa, parents
- **enfant** : enfants, petit-enfant
- **grands-parents** : grands-parents

Casts récurrents (fiches de référence générées d'abord, passées en référence à chaque image) : couple (femme rousse bouclée, écharpe rouge / homme barbu, bonnet moutarde), amis, parents (~58 ans), enfants (fille rousse 6 ans + garçon 4 ans avec doudou lapin — enfants du couple), grands-parents + beagle, animaux (chiot golden, chat roux, doudou lapin).

Non illustré (saisie libre ou contenu propre au client) : lieu-detail, histoire-detail, rire-detail, present-detail, photo, prenom-destinataire, prenom-acheteur, apparence-1/2 (chips cheveux/yeux), races et pelages d'animaux (chips texte), portraits (générés depuis la commande), email, figures (étape toujours sautée). chanson et livre : une seule image d'en-tête chacune (choix oui/non).
« Surprise » (essentiel, tous tons, et univers enfant) → une image partagée shared/surprise.webp.


## destinataire (all)

| option | fichier | alt |
|---|---|---|
| mari | destinataire/mari.webp | Un homme souriant enlacé près du sapin |
| femme | destinataire/femme.webp | Une femme qui rit sous la neige |
| enfants | destinataire/enfants.webp | Deux enfants émerveillés devant le sapin |
| petit-enfant | destinataire/petit-enfant.webp | Une grand-mère serre son petit-enfant dans ses bras |
| meilleure-amie | destinataire/meilleure-amie.webp | Deux amies qui rient au marché de Noël |
| meilleur-ami | destinataire/meilleur-ami.webp | Deux amis qui trinquent au coin du feu |
| parents | destinataire/parents.webp | Des parents qui dansent dans leur cuisine |
| couple-amis | destinataire/couple-amis.webp | Un couple d'amis qui arrive pour le dîner de Noël |
| grands-parents | destinataire/grands-parents.webp | Des grands-parents au coin du feu |
| maman | destinataire/maman.webp | Une maman qui serre sa fille dans ses bras |
| papa | destinataire/papa.webp | Un papa qui pose l'étoile en haut du sapin |
| autre | destinataire/autre.webp | Un chiot qui sort d'un paquet cadeau |

## occasion (all)

| option | fichier | alt |
|---|---|---|
| Noel | occasion/noel.webp | Une famille qui ouvre les cadeaux le matin de Noël |
| Amour | occasion/amour.webp | Un couple tendrement front contre front |
| Anniversaire | occasion/anniversaire.webp | Une maman qui souffle ses bougies d'anniversaire |
| Couple | occasion/couple.webp | Un couple qui feuillette un album photo |
| Mariage | occasion/mariage.webp | Un couple de mariés sous la neige |
| Comme-ca | occasion/comme-ca.webp | Deux amis qui rient sans raison dans la rue |

## ambiance (all)

| option | fichier | alt |
|---|---|---|
| romantique | ambiance/romantique.webp | Un couple qui danse lentement près du sapin |
| drole | ambiance/drole.webp | Un homme emmêlé dans les guirlandes, sa compagne éclate de rire |
| aventure | ambiance/aventure.webp | Un couple qui dévale une pente en luge |
| douce | ambiance/douce.webp | Un enfant qui s'endort avec son doudou |

## autres (all)

| option | fichier | alt |
|---|---|---|
| Chien | autres/chien.webp | Un chiot golden retriever dans la neige |
| Chat | autres/chat.webp | Un chat roux sous le sapin |
| Lapin | autres/lapin.webp | Un lapin blanc près des cadeaux |
| Cheval | autres/cheval.webp | Un poney sous la neige |
| Oiseau | autres/oiseau.webp | Un rouge-gorge sur une branche enneigée |
| Autre | autres/autre.webp | Un hérisson avec une petite écharpe |

## chanson (all)

| option | fichier | alt |
|---|---|---|
| oui | chanson/oui.webp | Un couple qui chante près du piano |

## livre (all)

| option | fichier | alt |
|---|---|---|
| oui | livre/oui.webp | Des enfants qui lisent un livre de conte illustré |

## essentiel (all)

| option | fichier | alt |
|---|---|---|
| Surprise | shared/surprise.webp | Un cadeau mystère qui scintille |

## duree (couple)

| option | fichier | alt |
|---|---|---|
| Moins d'un an | duree/couple-moins-d-un-an.webp | Un premier rendez-vous dans un café |
| 1 à 5 ans | duree/couple-1-a-5-ans.webp | Un couple qui emménage avec un petit sapin |
| 5 à 15 ans | duree/couple-5-a-15-ans.webp | Un couple qui décore le sapin avec son chien |
| 15 à 30 ans | duree/couple-15-a-30-ans.webp | Un couple qui regarde ses photos souvenirs |
| Plus de 30 ans | duree/couple-plus-de-30-ans.webp | Un couple âgé main dans la main sur un banc enneigé |

## lieu (couple)

| option | fichier | alt |
|---|---|---|
| Au travail | lieu/couple-au-travail.webp | Une rencontre à la machine à café du bureau |
| En soirée | lieu/couple-en-soiree.webp | Une rencontre à une soirée de Noël |
| En ligne | lieu/couple-en-ligne.webp | Deux personnes qui se sourient à travers leur téléphone |
| En voyage | lieu/couple-en-voyage.webp | Une rencontre dans un train sous la neige |
| Dans le quartier | lieu/couple-dans-le-quartier.webp | Une rencontre devant la boulangerie du quartier |
| À l'école | lieu/couple-a-l-ecole.webp | Deux adolescents qui se sourient au lycée |

## histoire (couple)

| option | fichier | alt |
|---|---|---|
| Un regard | histoire/couple-un-regard.webp | Un regard échangé au marché de Noël |
| Une aide inattendue | histoire/couple-une-aide-inattendue.webp | Un homme aide une femme à ramasser ses cadeaux |
| Un malentendu | histoire/couple-un-malentendu.webp | Deux personnes qui se disputent le dernier sapin en riant |
| Une fête | histoire/couple-une-fete.webp | Un couple qui danse à une fête |

## rire (couple)

| option | fichier | alt |
|---|---|---|
| Quelqu'un de trop nerveux | rire/couple-quelqu-un-de-trop-nerveux.webp | Un homme trop nerveux qui fait tomber un cadeau |
| Un cadeau raté | rire/couple-un-cadeau-rate.webp | Un pull de Noël raté qui fait rire |
| Un voyage de travers | rire/couple-un-voyage-de-travers.webp | Une voiture en panne dans la neige |
| Une recette | rire/couple-une-recette.webp | Des biscuits brûlés et de la farine partout |

## present (couple)

| option | fichier | alt |
|---|---|---|
| On se soutient | present/couple-on-se-soutient.webp | Un couple blotti au coin du feu |
| On se taquine | present/couple-on-se-taquine.webp | Une bataille de boules de neige |
| On construit | present/couple-on-construit.webp | Un couple qui construit une maison en pain d'épices |
| On se retrouve | present/couple-on-se-retrouve.webp | Des retrouvailles sur un quai de gare enneigé |

## sentiment (couple)

| option | fichier | alt |
|---|---|---|
| Aimé(e) | sentiment/couple-aime-e.webp | Un couple front contre front |
| Fier / fière | sentiment/couple-fier-fiere.webp | Une femme fière, applaudie par son compagnon |
| Ému(e) | sentiment/couple-emu-e.webp | Un homme ému aux larmes par un cadeau |
| En sécurité | sentiment/couple-en-securite.webp | Un couple sous un plaid pendant la tempête de neige |

## essentiel (couple)

| option | fichier | alt |
|---|---|---|
| Un lieu | essentiel/couple-un-lieu.webp | Un chalet dans la montagne enneigée |
| Un objet | essentiel/couple-un-objet.webp | Une boîte à musique entre leurs mains |
| Un animal | essentiel/couple-un-animal.webp | Un couple qui joue avec son chiot |
| Une phrase | essentiel/couple-une-phrase.webp | Un mot doux murmuré à l'oreille |

## duree (ami)

| option | fichier | alt |
|---|---|---|
| Moins d'un an | duree/ami-moins-d-un-an.webp | Deux amis qui se rencontrent au café |
| 1 à 5 ans | duree/ami-1-a-5-ans.webp | Deux amis en road trip avec un sapin sur le toit |
| 5 à 15 ans | duree/ami-5-a-15-ans.webp | Deux amis qui jouent aux jeux vidéo en bonnet de Noël |
| 15 à 30 ans | duree/ami-15-a-30-ans.webp | Deux amis de longue date au chalet |
| Plus de 30 ans | duree/ami-plus-de-30-ans.webp | Deux vieux amis qui rient sur un banc |

## lieu (ami)

| option | fichier | alt |
|---|---|---|
| En soirée | lieu/ami-en-soiree.webp | Deux amis qui dansent à une soirée |
| À l'école | lieu/ami-a-l-ecole.webp | Deux enfants qui deviennent amis à l'école |
| En voyage | lieu/ami-en-voyage.webp | Deux amis en voyage à la montagne |
| Dans le quartier | lieu/ami-dans-le-quartier.webp | Deux voisins qui se saluent de leurs balcons |
| En ligne | lieu/ami-en-ligne.webp | Deux amis qui rient en appel vidéo |

## histoire (ami)

| option | fichier | alt |
|---|---|---|
| Une blague | histoire/ami-une-blague.webp | Deux amis pliés de rire |
| Un voyage | histoire/ami-un-voyage.webp | Deux amis devant un refuge |
| Une aide inattendue | histoire/ami-une-aide-inattendue.webp | Un ami qui aide à porter un énorme sapin |
| Une fête | histoire/ami-une-fete.webp | Deux amis au karaoké |

## rire (ami)

| option | fichier | alt |
|---|---|---|
| Quelqu'un de trop nerveux | rire/ami-quelqu-un-de-trop-nerveux.webp | Un ami trop nerveux avant un discours |
| Un cadeau raté | rire/ami-un-cadeau-rate.webp | Des chaussettes géantes en cadeau |
| Un voyage de travers | rire/ami-un-voyage-de-travers.webp | Une tente effondrée dans la neige |
| Une recette | rire/ami-une-recette.webp | Une bûche de Noël brûlée |

## present (ami)

| option | fichier | alt |
|---|---|---|
| On se taquine | present/ami-on-se-taquine.webp | Une amie qui glisse de la neige dans le col de son ami |
| On se soutient | present/ami-on-se-soutient.webp | Un ami qui réconforte son amie |
| On se retrouve | present/ami-on-se-retrouve.webp | Des retrouvailles à l'aéroport |
| On part ensemble | present/ami-on-part-ensemble.webp | Deux amis qui partent en train |

## sentiment (ami)

| option | fichier | alt |
|---|---|---|
| Aimé(e) | sentiment/ami-aime-e.webp | Deux amis qui se serrent dans les bras |
| Fier / fière | sentiment/ami-fier-fiere.webp | Une amie fière à l'arrivée d'une course |
| Ému(e) | sentiment/ami-emu-e.webp | Une amie émue par une carte |
| En sécurité | sentiment/ami-en-securite.webp | Deux amis sous des couvertures près d'un feu de camp |

## essentiel (ami)

| option | fichier | alt |
|---|---|---|
| Un lieu | essentiel/ami-un-lieu.webp | Deux amis sur un toit de Paris |
| Un objet | essentiel/ami-un-objet.webp | Des bracelets d'amitié |
| Un animal | essentiel/ami-un-animal.webp | Deux amis avec un chat roux |
| Une phrase | essentiel/ami-une-phrase.webp | Une confidence entre amis |

## duree (parent)

| option | fichier | alt |
|---|---|---|
| Toujours | duree/parent-toujours.webp | Des jeunes parents avec leur bébé près du sapin |
| Depuis l'enfance | duree/parent-depuis-l-enfance.webp | Un papa qui tire sa fille en luge |
| Quelques années | duree/parent-quelques-annees.webp | Un dîner de Noël avec sa fille adulte |
| Cette année | duree/parent-cette-annee.webp | Des parents qui accueillent leur fille à la porte |

## lieu (parent)

| option | fichier | alt |
|---|---|---|
| À la maison | lieu/parent-a-la-maison.webp | Des parents qui décorent le sapin |
| Dans la cuisine | lieu/parent-dans-la-cuisine.webp | Une maman qui apprend la bûche à sa fille |
| En voyage | lieu/parent-en-voyage.webp | Des parents en voyage |
| À l'école | lieu/parent-a-l-ecole.webp | Un papa qui accompagne sa fille à l'école |

## histoire (parent)

| option | fichier | alt |
|---|---|---|
| Un manteau trop grand | histoire/parent-un-manteau-trop-grand.webp | Une petite fille dans le manteau trop grand de son papa |
| La radio du 24 | histoire/parent-la-radio-du-24.webp | Un papa qui danse devant la radio du réveillon |
| Une lettre jamais envoyée | histoire/parent-une-lettre-jamais-envoyee.webp | Une maman qui retrouve une vieille lettre |
| Un surnom | histoire/parent-un-surnom.webp | Un papa qui murmure un surnom à sa fille |

## rire (parent)

| option | fichier | alt |
|---|---|---|
| Quelqu'un de trop nerveux | rire/parent-quelqu-un-de-trop-nerveux.webp | Un papa paniqué devant la dinde |
| Un cadeau raté | rire/parent-un-cadeau-rate.webp | Une lampe affreuse en cadeau |
| Un voyage de travers | rire/parent-un-voyage-de-travers.webp | Une voiture pleine de cadeaux coincée dans la neige |
| Une recette | rire/parent-une-recette.webp | Un soufflé raté |

## present (parent)

| option | fichier | alt |
|---|---|---|
| On s'appelle | present/parent-on-s-appelle.webp | Une maman au téléphone près de la fenêtre |
| On se soutient | present/parent-on-se-soutient.webp | Une fille qui soutient son papa |
| On se taquine | present/parent-on-se-taquine.webp | Une maman qui met un bonnet de Père Noël à son mari |
| On se retrouve | present/parent-on-se-retrouve.webp | Des retrouvailles sur le pas de la porte |

## sentiment (parent)

| option | fichier | alt |
|---|---|---|
| Aimé(e) | sentiment/parent-aime-e.webp | Un câlin en famille près du sapin |
| Fier / fière | sentiment/parent-fier-fiere.webp | Des parents fiers de leur fille |
| Ému(e) | sentiment/parent-emu-e.webp | Une maman émue par une photo |
| En sécurité | sentiment/parent-en-securite.webp | Une petite fille endormie dans les bras de son papa |

## essentiel (parent)

| option | fichier | alt |
|---|---|---|
| Un lieu | essentiel/parent-un-lieu.webp | La maison de famille sous la neige |
| Un objet | essentiel/parent-un-objet.webp | Une vieille boule de Noël entre les mains |
| Un animal | essentiel/parent-un-animal.webp | Des parents avec leur chat |
| Une phrase | essentiel/parent-une-phrase.webp | Une maman qui murmure à sa fille |

## duree (enfant)

| option | fichier | alt |
|---|---|---|
| 1 à 3 ans | duree/enfant-1-a-3-ans.webp | Un tout-petit qui file vers les cadeaux |
| 4 à 6 ans | duree/enfant-4-a-6-ans.webp | Un enfant de 4 ans devant le sapin |
| 7 à 10 ans | duree/enfant-7-a-10-ans.webp | Une enfant de 8 ans qui lit sous le sapin |
| 11 ans et plus | duree/enfant-11-ans-et-plus.webp | Une préado qui fait du patin sur un lac gelé |

## lieu (enfant)

| option | fichier | alt |
|---|---|---|
| À la maison | lieu/enfant-a-la-maison.webp | Des enfants en pyjama près du sapin |
| À l'école | lieu/enfant-a-l-ecole.webp | Une petite fille qui bricole des décorations à l'école |
| Chez les grands-parents | lieu/enfant-chez-les-grands-parents.webp | Des enfants qui arrivent chez leurs grands-parents |
| Dans le jardin | lieu/enfant-dans-le-jardin.webp | Des enfants qui font un bonhomme de neige |

## histoire (enfant)

| option | fichier | alt |
|---|---|---|
| Le 24 décembre | histoire/enfant-le-24-decembre.webp | Des enfants qui guettent les cadeaux dans l'escalier |
| Le doudou | histoire/enfant-le-doudou.webp | Un enfant qui serre son doudou |
| Les chaussons trop grands | histoire/enfant-les-chaussons-trop-grands.webp | Un enfant dans des chaussons trop grands |
| La fenêtre aux lumières | histoire/enfant-la-fenetre-aux-lumieres.webp | Des enfants le nez collé à la fenêtre |

## rire (enfant)

| option | fichier | alt |
|---|---|---|
| Un gâteau volé | rire/enfant-un-gateau-vole.webp | Un enfant qui vole un biscuit |
| Un mot inventé | rire/enfant-un-mot-invente.webp | Toute la famille rit d'un mot inventé |
| Un déguisement | rire/enfant-un-deguisement.webp | Des enfants déguisés en lutin et en renne |
| Une recette | rire/enfant-une-recette.webp | Des enfants qui font des biscuits, farine partout |

## present (enfant)

| option | fichier | alt |
|---|---|---|
| Les pyjamas | present/enfant-les-pyjamas.webp | Toute la famille en pyjama de Noël assorti |
| Le doudou | present/enfant-le-doudou.webp | Le doudou bordé dans le lit |
| On se retrouve | present/enfant-on-se-retrouve.webp | Des enfants qui courent embrasser leur papa |
| On se taquine | present/enfant-on-se-taquine.webp | Une bataille de polochons |

## sentiment (enfant)

| option | fichier | alt |
|---|---|---|
| Aimé | sentiment/enfant-aime.webp | Des parents qui serrent leurs enfants dans leurs bras |
| Fier | sentiment/enfant-fier.webp | Une petite fille fière de poser l'étoile |
| En sécurité | sentiment/enfant-en-securite.webp | Un enfant endormi sur les genoux de sa maman |
| Émerveillé | sentiment/enfant-emerveille.webp | Des enfants émerveillés par la neige magique |

## essentiel (enfant)

| option | fichier | alt |
|---|---|---|
| Le doudou | essentiel/enfant-le-doudou.webp | Le doudou lapin |
| Une phrase | essentiel/enfant-une-phrase.webp | Une maman qui murmure un secret au coucher |
| Un animal | essentiel/enfant-un-animal.webp | Des enfants qui jouent avec un chiot |
| Un objet | essentiel/enfant-un-objet.webp | Un enfant qui contemple une boule à neige |

## univers (enfant)

| option | fichier | alt |
|---|---|---|
| Forêt sous la neige | univers/enfant-foret-sous-la-neige.webp | Des enfants dans une forêt enneigée magique |
| Chambre aux lumières | univers/enfant-chambre-aux-lumieres.webp | Une cabane de couvertures et de guirlandes |
| Animaux de Noël | univers/enfant-animaux-de-noel.webp | Des enfants avec un renne, un renard et une chouette |
| Étoiles | univers/enfant-etoiles.webp | Des enfants qui volent en traîneau parmi les étoiles |

## doudou (enfant)

| option | fichier | alt |
|---|---|---|
| Doudou | doudou/enfant-doudou.webp | Un enfant et son doudou lapin |
| Peluche | doudou/enfant-peluche.webp | Une petite fille et son ours en peluche |
| Chien | doudou/enfant-chien.webp | Un enfant et son chiot |
| Chat | doudou/enfant-chat.webp | Une petite fille et son chat roux |
| Aucun | doudou/enfant-aucun.webp | Deux enfants main dans la main sous les étoiles |

## duree (grands-parents)

| option | fichier | alt |
|---|---|---|
| Le premier Noël | duree/grands-parents-le-premier-noel.webp | Des grands-parents avec leur premier petit-enfant |
| Quelques Noëls | duree/grands-parents-quelques-noels.webp | Des grands-parents qui décorent le sapin avec leur petit-fils |
| Beaucoup de Noëls | duree/grands-parents-beaucoup-de-noels.webp | Une grande tablée familiale à Noël |
| Toujours | duree/grands-parents-toujours.webp | Les grands-parents jeunes, à leur premier Noël |

## lieu (grands-parents)

| option | fichier | alt |
|---|---|---|
| À la maison | lieu/grands-parents-a-la-maison.webp | Le salon chaleureux des grands-parents |
| Au jardin | lieu/grands-parents-au-jardin.webp | Un grand-père dans son jardin enneigé |
| Au marché | lieu/grands-parents-au-marche.webp | Des grands-parents au marché de Noël |
| Le fauteuil près de la fenêtre | lieu/grands-parents-le-fauteuil-pres-de-la-fenetre.webp | Une grand-mère qui tricote dans son fauteuil près de la fenêtre |

## histoire (grands-parents)

| option | fichier | alt |
|---|---|---|
| Le jardin | histoire/grands-parents-le-jardin.webp | Le jardin d'hiver du grand-père |
| La tarte trop cuite | histoire/grands-parents-la-tarte-trop-cuite.webp | Une tarte trop cuite |
| La boîte à photos | histoire/grands-parents-la-boite-a-photos.webp | La boîte à photos des grands-parents |
| Le chien des Noëls | histoire/grands-parents-le-chien-des-noels.webp | Le chien des Noëls avec un bonnet de Père Noël |

## rire (grands-parents)

| option | fichier | alt |
|---|---|---|
| Une recette | rire/grands-parents-une-recette.webp | Une grand-mère et ses petits-enfants dans un nuage de farine |
| Une histoire racontée trop souvent | rire/grands-parents-une-histoire-racontee-trop-souvent.webp | Un grand-père qui raconte encore la même histoire |
| Un chien trop présent | rire/grands-parents-un-chien-trop-present.webp | Le chien qui vole à table |
| Un cadeau raté | rire/grands-parents-un-cadeau-rate.webp | Un grand-père perplexe devant un cadeau high-tech |

## present (grands-parents)

| option | fichier | alt |
|---|---|---|
| On se retrouve | present/grands-parents-on-se-retrouve.webp | Des petits-enfants qui courent dans les bras de leurs grands-parents |
| On se taquine | present/grands-parents-on-se-taquine.webp | Une grand-mère qui taquine son mari avec un torchon |
| On se soutient | present/grands-parents-on-se-soutient.webp | Des grands-parents main dans la main |
| On raconte | present/grands-parents-on-raconte.webp | Un grand-père qui raconte une histoire au coin du feu |

## sentiment (grands-parents)

| option | fichier | alt |
|---|---|---|
| Aimé(e) | sentiment/grands-parents-aime-e.webp | Un grand câlin avec les petits-enfants |
| Fier / fière | sentiment/grands-parents-fier-fiere.webp | Des grands-parents fiers au spectacle de Noël |
| Ému(e) | sentiment/grands-parents-emu-e.webp | Une grand-mère émue par une carte faite main |
| En sécurité | sentiment/grands-parents-en-securite.webp | Un petit-fils endormi sur son grand-père |

## essentiel (grands-parents)

| option | fichier | alt |
|---|---|---|
| Un objet de la maison | essentiel/grands-parents-un-objet-de-la-maison.webp | La vieille horloge de la maison |
| Une phrase | essentiel/grands-parents-une-phrase.webp | Une grand-mère qui murmure à sa petite-fille |
| Un animal | essentiel/grands-parents-un-animal.webp | Des grands-parents avec leur vieux beagle |
| Les petits-enfants | essentiel/grands-parents-les-petits-enfants.webp | Des grands-parents entourés de leurs petits-enfants |

## hero (home)

| option | fichier | alt |
|---|---|---|
| hero | home/hero.webp | Un couple sur son canapé regarde son propre film de Noël animé à la télévision |

## carousel (home)

| option | fichier | alt |
|---|---|---|
| 01-couple-cafe | home/carousel-01-couple-cafe.webp | Un couple partage un chocolat chaud dans un café |
| 02-diner-famille | home/carousel-02-diner-famille.webp | Un dîner de Noël en famille |
| 03-chien-dragon | home/carousel-03-chien-dragon.webp | Un chiot et un petit dragon devenus amis |
| 04-feu-de-camp | home/carousel-04-feu-de-camp.webp | Un feu de camp et une guitare sous les étoiles |
| 05-baiser-neige | home/carousel-05-baiser-neige.webp | Un baiser dans une rue enneigée |
| 06-enfants-animaux | home/carousel-06-enfants-animaux.webp | Des enfants qui dansent avec des animaux magiques |
| 07-plage-coucher | home/carousel-07-plage-coucher.webp | Un couple au coucher du soleil sur la plage |
| 08-grands-parents-fenetre | home/carousel-08-grands-parents-fenetre.webp | Des grands-parents à la fenêtre d'un chalet |
| 09-chiots-cheminee | home/carousel-09-chiots-cheminee.webp | Des chiots près de la cheminée |
| 10-grands-parents-luge | home/carousel-10-grands-parents-luge.webp | Un grand-père tire ses petits-enfants en luge |
| 11-parents-marche | home/carousel-11-parents-marche.webp | Des parents au marché de Noël |
| 12-sapin-famille | home/carousel-12-sapin-famille.webp | Une famille qui pose l'étoile sur le sapin |

## Mapping supplémentaire
- univers (enfant) « Surprise » → shared/surprise.webp
- toutes les étapes par ton pour « autre » → fichiers du ton couple
