"""Build the reviewed, versioned catalogue from the repository's 136-era TXT inventory.

Run from the repository root. This script never imports into Neo4j. The 137th code
is the authority for the explicit corrections below; contradictory entries are
published with a conflict status and cannot be used as quiz answers.
"""

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TXT = ROOT / "TXT"
OUT = ROOT / "seed" / "catalog.json"

SOURCE = {
    "source_document": "Code national de la Faluche",
    "source_edition": "137e anniversaire (2025)",
    "source_scope": "national",
    "source_status": "current",
}

CATEGORIES = {
    "Insigne-Autodecerne.txt": ("autodecerne", "VIII"),
    "Insigne-Circulaire.txt": ("circulaire", "VII"),
    "Insigne-Decerne.txt": ("gm", "VIII"),
    "Insigne-Partenaire.txt": ("partenaire", "VIII"),
    "Insigne-Elu.txt": ("elu", "X"),
    "Insigne-Regionaux.txt": ("region", "VIII"),
    "Insigne-Potager.txt": ("potager", "XII"),
}

EN_COLORS = {
    "Violet": "Purple", "Blanc": "White", "Rose": "Pink", "Rouge": "Red",
    "Bleu roy": "Royal blue", "Vert": "Green", "Marron": "Brown",
    "Fuchsia": "Fuchsia", "Bordeaux": "Burgundy", "Vert clair": "Light green",
    "Bleu": "Blue", "Rouge et vert": "Red and green", "Bleu roy et noir": "Royal blue and black",
    "Vert foncé": "Dark green", "Jaune": "Yellow", "Gris": "Grey",
    "Argenté": "Silver", "Saumon": "Salmon", "Orange": "Orange",
    "Rouge et bleu": "Red and blue", "Blanc et rouge": "White and red", "Noir": "Black",
    "Selon l'UFR de rattachement": "According to the affiliated faculty",
    "Selon la discipline principale et le parcours": "According to the main discipline and study path",
    "Selon l'étape du parcours de santé": "According to the stage of the healthcare path",
    "Couleurs du pays de l'école": "School country's colours",
    "Couleurs de la discipline étudiée": "Studied discipline's colours",
    "Couleurs de la filière de rattachement": "Affiliated programme's colours",
}

EN_DISCIPLINES = {
    "Chirurgie dentaire": "Dentistry", "Etudes courtes de santé": "Short healthcare programmes",
    "Infirmier": "Nursing", "Kiné": "Physiotherapy", "Médecine": "Medicine",
    "Ostéopathie": "Osteopathy", "Paramédical": "Allied health", "Pharmacie": "Pharmacy",
    "Préparateur en pharmacie": "Pharmacy technician", "Sage-femme": "Midwifery",
    "Vétérinaire": "Veterinary medicine", "Architecture": "Architecture",
    "Arts du spectacle": "Performing arts", "Arts numériques": "Digital arts",
    "Audiovisuel": "Audiovisual studies", "Beaux-Arts": "Fine arts",
    "Arts plastiques": "Visual arts", "Classes préparatoires": "Preparatory classes",
    "Communication": "Communication", "Droit": "Law",
    "Ecoles de commerce, Gestion, Communication, Journalisme": "Business, management, communication and journalism schools",
    "Ecoles d'ingénieurs": "Engineering schools", "Ecoles nationales": "National schools",
    "Filières sportives": "Sports studies", "Géographie": "Geography",
    "Histoire": "History", "Histoire de l'art": "Art history", "Archéologie": "Archaeology",
    "Lettres": "Literature", "Langues": "Languages",
    "Sciences Humaines et Sciences Sociales": "Humanities and social sciences",
    "Sciences sociales": "Social sciences",
    "Musique": "Music", "Musicologie": "Musicology", "Œnologie": "Oenology",
    "Philosophie": "Philosophy", "Psychologie": "Psychology", "Sciences": "Sciences",
    "Sciences économiques": "Economics", "Gestion": "Management",
    "Sciences Politiques": "Political science", "Sociologie": "Sociology",
    "Théologie": "Theology", "MEEF": "Teacher training",
    "Administration Economique et Sociale (AES)": "Economic and social administration (AES)",
    "LAS": "Health access degree (LAS)", "PASS": "Health access programme (PASS)",
    "Bachelor (au RNCP)": "RNCP-listed bachelor’s degree",
}

EN_EMBLEMS = {
    "Molaire": "Molar", "Squelette": "Skeleton", "Caducée infirmier": "Nursing caduceus",
    "Caducée de Mercure": "Caduceus of Mercury", "Caducée médecine": "Medical caduceus",
    "Sphénoïde": "Sphenoid", "Ciseaux": "Scissors", "Caducée de pharmacie": "Pharmacy caduceus",
    "Mortier et Pilon": "Mortar and pestle", "Tête de mort sur fémurs croisés": "Skull and crossed femurs",
    "Croix d'Ânkh": "Ankh cross", "Tête de cheval": "Horse's head",
    "Equerre & Compas": "Square and compass", "Masque de comédie": "Comedy mask",
    "Clap de cinéma": "Clapperboard", "Palette & Pinceau": "Palette and paintbrush",
    "Chouette bicéphale": "Two-headed owl", "Glaive & Balance": "Sword and scales",
    "Etoile & Foudre": "Star and lightning bolt", "Coq": "Rooster",
    "Globe": "Globe", "Casque de Périclès": "Helmet of Pericles",
    "Tête de sphinx": "Sphinx head", "Sphinx": "Sphinx", "Livre ouvert & Plume": "Open book and quill",
    "Lyre": "Lyre", "Grappe de raisin": "Bunch of grapes", "Phi": "Phi", "Psy": "Psi", "Bêta": "Beta",
    "Parapluie": "Umbrella", "Grenouille": "Frog", "Plume": "Quill",
    "Emblème de la discipline majoritaire": "Emblem of the main discipline",
    "Initiales de la discipline": "Discipline's initials",
    "Initiales de l'école": "School's initials",
    "Emblème de la religion ou lettres TH": "Religious emblem or letters TH",
    "Palmes croisées de chêne & de laurier + initiale(s) de la discipline": "Crossed oak and laurel palms with the discipline's initials",
}

EN_PLACEMENTS = {
    "Première étoile du cursus positionnée sur le moivre disposé de biais": "The first star of the course on diagonally placed moiré",
    "Se place à côté de l'étoile de l'année correspondante": "Beside the star for the relevant year",
    "Etoile de l'année de la perte/du vol positionnée sur le moivre de biais": "The star for the year of loss or theft on diagonal moiré",
    "Placée à côté de l'étoile de l'année et/ou des palmes de diplôme": "Beside the year's star and/or diploma palms",
    "Se place après l'étoile de fin du cycle": "After the star marking the end of the cycle",
    "Se place après l'étoile de la dernière année du cursus diplômant (DEUG, DUT, BTS, licence, maitrise, DU, DE, …)": "After the last star of the degree course",
    "En remplacement de l'étoile correspondante": "In place of the corresponding star",
    "Sous l'étoile de l'année correspondante": "Below the star for the relevant year",
    "Se place en dessous de l'étoile correspondante": "Below the corresponding star",
    "Pendra du ruban à l'endroit du cursus où aura été effectué le service": "Hangs from the ribbon at the point when the service was completed",
    "Se place à la fin du cursus": "At the end of the course",
}

# Names and meanings are paired so that no translated meaning is inferred from an image.
EN_INSIGNES = {
    "Appareil photo": ("Camera", "Love of photography"),
    "Bacchus troué": ("Pierced Bacchus", "Abstainer"),
    "Chameau à l'endroit": ("Upright camel", "Single"),
    "Chameau à l'envers": ("Upside-down camel", "In a relationship, before marriage"),
    "Chope de bière": ("Beer tankard", "Love of good beer"),
    "Casque de Périclès": ("Helmet of Pericles", "Love of history"),
    "Cochon à l'endroit": ("Upright pig", "Has not been integrated"),
    "Cochon à l'envers": ("Upside-down pig", "Has been integrated"),
    "Ciseaux": ("Scissors", "Sewed their own or another person's complete faluche, cap and ribbons included"),
    "Epervier": ("Sparrowhawk", "Love of wide open spaces"),
    "Epi de blé": ("Ear of wheat", "Stingy"),
    "Epi de blé croisé faucille": ("Ear of wheat and sickle", "Lucky in examinations"),
    "Etoile & Foudre": ("Star and lightning bolt", "Love of new technology, computing or science"),
    "Fer à cheval": ("Horseshoe", "Lucky"),
    "Feuille de vigne": ("Vine leaf", "Loss of virginity during faluchard life"),
    "Fourchette": ("Fork", "Love of good food"),
    "Globe": ("Globe", "Love of geography"),
    "Grappe de raisin": ("Bunch of grapes", "Love of good wine"),
    "Lyre": ("Lyre", "Love of music"),
    "Masque de comédie": ("Comedy mask", "Love of theatre and cinema"),
    "Nounours": ("Teddy bear", "Long sleeper"),
    "Pendu": ("Hanged figure", "Married or in a civil partnership"),
    "Palette vernie": ("Varnished palette", "Love of visual arts"),
    "Plume": ("Quill", "Love of literature"),
    "Sphinx": ("Sphinx", "Multilingual, including sign language"),
    "Sabot": ("Clog", "Breton who went to study in Paris"),
    "Etoile dorée": ("Gold star", "Academic year begun"),
    "Etoile argentée": ("Silver star", "Repeated academic year"),
    "Etoile dorée sur moivre bleu": ("Gold star on blue moiré", "First year at a public institution"),
    "Etoile dorée sur moivre blanc": ("Gold star on white moiré", "First year at a private institution"),
    "Etoile dorée ou argentée sur moivre noir": ("Star on black moiré", "Loss or theft of the faluche"),
    "Large palme": ("Large palm", "Top student in the year"),
    "Zéro": ("Zero", "Gap, sabbatical or blank year"),
    "Simple palme": ("Single palm", "End of a course without a diploma"),
    "Double palme croisée de lauriers": ("Crossed double laurel palm", "Diploma obtained"),
    "Tête de vache": ("Cow's head", "Year passed at resits"),
    "Tête de mort": ("Skull", "Discipline abandoned or changed"),
    "« E »": ("Letter e", "Year validated by equivalence"),
    "« A »": ("Letter a", "Year in a work-study programme"),
    "Drapeau de pays": ("Country flag", "Part of the academic year spent abroad"),
    "Quille": ("Skittle", "Military or civic service"),
    "Abeille": ("Bee", "Exemplary academic course"),
    "Anneaux olympiques": ("Olympic rings", "Excellence in university sport"),
    "Bacchus": ("Bacchus", "Dignity while intoxicated"),
    "Bouteille de Bordeaux": ("Bordeaux bottle", "Certified drunken episode"),
    "Bouteille de Champagne": ("Champagne bottle", "Certified alcohol-induced coma"),
    "Clef de sol": ("Treble clef", "Worthy singer of bawdy songs"),
    "Coq": ("Rooster", "Speaks up loudly"),
    "Cor de chasse": ("Hunting horn", "Great charmer"),
    "Entonnoir": ("Funnel", "Abstinence imposed by the crosses"),
    "Fourchette sur ruban bleu": ("Fork on blue ribbon", "Skilled cook"),
    "Hache": ("Axe", "Exceptional exploit without vandalism"),
    "Mammouth": ("Mammoth", "Guardian of traditions"),
    "Pachyderme": ("Pachyderm", "Overbearing person"),
    "Parapluie ouvert": ("Open umbrella", "Vomited in their faluche"),
    "Parapluie fermé": ("Closed umbrella", "Vomited in their faluche and put it back on"),
    "Poule": ("Hen", "Very flirtatious person"),
    "Singe": ("Monkey", "Begged for an insignia; prevents receiving another"),
    "Sou troué": ("Pierced coin", "Night spent at a police station for a student-related reason"),
    "Tortue": ("Tortoise", "Generous host"),
    "Volant": ("Steering wheel", "Sober driver at the end of an evening"),
    "Epée": ("Sword", "Skilled lover; recipient chooses between sword and pansy"),
    "Flèche": ("Arrow", "Premature ejaculation"),
    "Lime": ("File", "Laborious and difficult sexual act"),
    "Pensée": ("Pansy", "Skilled lover; recipient chooses between sword and pansy"),
    "Glaive & Balance": ("Sword and scales", "Elected to a disciplinary council"),
    "Grenouille argentée": ("Silver frog", "Elected to a faculty council"),
    "Grenouille dorée": ("Gold frog", "Elected to a university council"),
    "Tortue argentée": ("Silver tortoise", "Elected to CROUS"),
    "Tortue dorée": ("Gold tortoise", "Elected to CNOUS"),
    "Etoile dorée sur moivre rouge": ("Gold star on red ribbon", "CROUS student vice-president"),
    "Ane": ("Donkey", "Berry"), "Chardon": ("Thistle", "Lorraine"),
    "Cigale": ("Cicada", "Provence"), "Cigogne": ("Stork", "Alsace"),
    "Croix camarguaise": ("Camargue cross", "Camargue"),
    "Croix occitane": ("Occitan cross", "Occitania"),
    "Edelweiss": ("Edelweiss", "Savoy"), "Hermine": ("Ermine", "Brittany"),
    "Houe": ("Hoe", "Limousin"), "Lauburu": ("Lauburu", "Basque Country"),
    "Lion dressé": ("Upright lion", "Lyon"), "Lion passant": ("Walking lion", "Normandy"),
    "Sacré-Coeur": ("Sacred Heart", "Vendée"), "Sanglier": ("Wild boar", "Ardennes"),
    "Soulier catalan": ("Catalan shoe", "Catalonia"),
    "Taste-vin": ("Wine taster", "Burgundy"), "Tête de Maure": ("Moor's head", "Corsica"),
    "Betterave": ("Beetroot", "Cunnilingus"),
    "Carotte": ("Carrot", "Sexual intercourse"),
    "Navet": ("Turnip", "Sodomy"), "Poireau": ("Leek", "Fellatio"),
}

# Preserve the historical source-derived ID while displaying the current
# national wording from code 137 for the VPE CROUS badge.
DISPLAY_NAMES = {
    ("elu", "Etoile dorée sur moivre rouge"): "Étoile dorée sur ruban rouge",
    ("circulaire", "« E »"): "« e »",
    ("circulaire", "« A »"): "« a »",
}
STABLE_IDS = {
    ("elu", "Etoile dorée sur moivre rouge"): "insigne-elu-etoile-doree-sur-moivre-rouge",
}

# Reviewed summaries from code 137. Keep the precise section for each condition;
# a single article VIII label would conceal the body's disagreements with annex 4.
CONFLICT_SOURCES = {
    "Pendu": "VIII §3 / annexe 4 §3",
    "Sphinx": "VIII §3 / annexe 4 §3",
    "Epi de blé": "VIII §3 / annexe 4 §1.b.d",
    "Ciseaux": "VIII §3 / annexe 4 §1.a.d",
    "Bacchus troué": "VIII §3 / annexe 4 §1.b.a",
    "Parapluie ouvert": "VIII / annexe 4 §1.a.h",
    "Parapluie fermé": "VIII / annexe 4 §1.a.h",
}

AWARDS = {
    "Anneaux olympiques": (
        "Participation à des compétitions sportives régionales ou nationales ; décernés par un GM ou son représentant légitime.",
        "Participation in regional or national sporting competitions; awarded by a GM or legitimate representative.",
        "VIII / annexe 4 §1.a.a",
    ),
    "Bacchus troué": (
        "L'article VIII le présente comme une arme personnelle de personne abstème ; l'annexe l'associe à une abstinence imposée après un coma éthylique. Portée et attribution à confirmer.",
        "Article VIII presents it as a personal badge for an abstainer; the appendix associates it with imposed abstinence after an alcohol-induced coma. Scope and award procedure require confirmation.",
        CONFLICT_SOURCES["Bacchus troué"],
    ),
    "Ciseaux": (
        "L'article VIII présente une arme personnelle pour couture intégrale ; l'annexe décrit un décernement pour couture avec brio, sans reprise, ou couture pour autrui. Attribution à confirmer.",
        "Article VIII presents a personal badge for sewing a complete faluche; the appendix describes an award for skilful sewing without rework or sewing for others. Award procedure requires confirmation.",
        CONFLICT_SOURCES["Ciseaux"],
    ),
    "Bacchus": (
        "Retournable et retirable. Dignité, respect et conscience de ses actes dans l'ivresse, sans dépasser ses limites ; peut aussi reconnaître la gestion d'une crise malgré l'alcool.",
        "May be turned upside down or removed. Recognises dignity, respect and awareness while intoxicated without exceeding one's limits; may also recognise handling a crisis despite alcohol.",
        "VIII / annexe 4 §1.a.b",
    ),
    "Bouteille de Bordeaux": (
        "Cuite survenue en faluche après avoir vomi à cause de l'alcool. Les récidives peuvent être indiquées par un exposant ou plusieurs bouteilles. L'annexe ne la traite comme un blâme que si la cuite a mis quelqu'un en danger ; elle est alors accompagnée d'une abstinence sanctionnée par un entonnoir.",
        "An episode while wearing the faluche involving vomiting because of alcohol. Repeated episodes may be shown with a number or several bottles. The annex treats it as a reprimand only if someone was endangered; an abstinence period marked by a funnel then follows.",
        "VIII / annexe 4 §1.a.c",
    ),
    "Bouteille de Champagne": (
        "Coma éthylique certifié. L'annexe lui associe une abstinence imposée marquée par un Bacchus troué ; le classement de ce dernier diffère de l'article VIII et reste à confirmer.",
        "Certified alcohol-induced coma. The annex associates it with imposed abstinence marked by a pierced Bacchus; that badge's classification differs from Article VIII and needs confirmation.",
        "VIII / annexe 4 §1.b.a",
    ),
    "Coq": (
        "Pour un faluchard capable de se faire respecter en parlant fort ; décerné par un GM ou son représentant légitime.",
        "For a faluchard able to make themselves heard and respected by speaking loudly; awarded by a GM or legitimate representative.",
        "VIII / annexe 4 §1.a.e",
    ),
    "Cor de chasse": (
        "Pour une personne qui drague régulièrement en contexte faluchard ; décerné par un GM ou son représentant légitime.",
        "For someone who regularly flirts in a faluchard setting; awarded by a GM or legitimate representative.",
        "VIII / annexe 4 §1.a.f",
    ),
    "Entonnoir": (
        "Abstinence imposée par les croix pour une durée définie et annoncée à l'avance. L'annexe cite notamment la protection de la santé ou des comportements troublant les autres ; l'entonnoir peut accompagner une bouteille de Bordeaux.",
        "Abstinence imposed by the crosses for a period defined and announced in advance. The annex cites protection of health or behaviour disturbing others, among other reasons; the funnel may accompany a Bordeaux bottle.",
        "VIII / annexe 4 §1.b.c",
    ),
    "Fourchette sur ruban bleu": (
        "Décernée après dégustation d'un repas complet préparé par le faluchard, en évaluant la recette, la présentation et le goût.",
        "Awarded after tasting a complete meal prepared by the faluchard, assessing the recipe, presentation and taste.",
        "VIII / annexe 4 §1.c.c",
    ),
    "Hache": (
        "Fait remarquable en contexte faluchard, sans vandalisme. L'annexe décrit l'emprunt temporaire d'un objet appartenant à une communauté de ville, signalé rapidement, avec un rachat organisé selon les modalités de cette communauté.",
        "A remarkable act in a faluchard setting without vandalism. The annex describes temporarily taking an item belonging to a city community, promptly notifying it, and arranging its return under that community's conditions.",
        "VIII / annexe 4 §1.c.d",
    ),
    "Pachyderme": (
        "Humour ou comportement particulièrement lourd, notamment retards, manque d'humour, actes ou paroles pesants ; décerné par un GM ou son représentant légitime.",
        "Particularly overbearing humour or behaviour, including lateness, lack of humour, or burdensome actions or words; awarded by a GM or legitimate representative.",
        "VIII / annexe 4 §1.a.g",
    ),
    "Poule": (
        "Tendance à draguer ou attitude graveleuse, tout en respectant les autres ; décernée par un GM ou son représentant légitime.",
        "A tendency to flirt or use suggestive gestures or language while respecting others; awarded by a GM or legitimate representative.",
        "VIII / annexe 4 §1.a.i",
    ),
    "Tortue": (
        "Grand hébergeur. Le code prévoit un décernement par un GM ou son représentant légitime ; l'annexe 4 ne précise pas de condition supplémentaire.",
        "Generous host. The code assigns the award to a GM or legitimate representative; Annex 4 specifies no further condition.",
        "VIII",
    ),
    "Singe": (
        "Empêche de recevoir tout autre insigne. L'annexe prévoit un gel de faluche et le retrait des insignes et pin's, sauf le circulaire, le squelette, le chameau et le Bacchus troué.",
        "Prevents receiving any other badge. The appendix provides for a frozen faluche and removal of badges and pins, except the circular ribbon, skeleton, camel and pierced Bacchus.",
        "VIII / annexe 4 §1.b.b",
    ),
    "Sou troué": (
        "Une nuit au poste dans un contexte étudiant, sans condamnation.",
        "A night at a police station in a student context, without a conviction.",
        "VIII / annexe 4 §1.a.j",
    ),
    "Volant": (
        "Sobriété absolue au volant. Retiré si un trajet est effectué après avoir bu ; une partie est coupée en cas d'accident ou d'accrochage dont le conducteur est responsable.",
        "Requires complete sobriety while driving. Removed if the recipient drives after drinking; part is cut off following an accident or collision for which the driver is responsible.",
        "VIII / annexe 4 §1.a.k",
    ),
    "Clef de sol": (
        "Chant particulièrement réussi ou connaissance de nombreuses paillardes avec animation active des soirées. Examen sous le regard d'autres clés de sol ; un cantum de 5 à 10 chansons préparées est souvent demandé, avec interruptions et reprises aléatoires jusqu'à leur achèvement.",
        "Recognises outstanding singing or knowledge of many bawdy songs with active participation in evening singing. Assessed by other treble-clef holders; a cantum of 5 to 10 prepared songs is often requested, with random interruptions and resumptions until all songs are completed.",
        "VIII / annexe 4 §1.c.a",
    ),
    "Mammouth": (
        "Connaissance approfondie du folklore au-delà du code, vérifiée par un questionnaire sous le regard d'un autre Mammouth, et preuve de transmission par témoignage ou écrit. Insigne rare : 1 à 2 par ville. Le Mammouth national est transmis par d'autres Mammouths nationaux sur dossier présenté par au moins 5 villes, pour des travaux et une transmission dans de nombreuses villes ; il dispose des mêmes prérogatives qu'un GM.",
        "Requires deep knowledge of folklore beyond the code, assessed through a detailed questionnaire by another Mammoth, and evidence of passing on knowledge through testimony or writing. Rare badge: 1 to 2 per city. National Mammoths are appointed by other national Mammoths on a dossier submitted by at least 5 cities, recognising work and transmission across many cities; they have the same prerogatives as a GM.",
        "VIII / annexe 4 §1.c.b",
    ),
    "Epée": (
        "Décernée par le ou la partenaire à son appréciation ; choix entre l'épée et la pensée laissé à la personne qui reçoit l'insigne. Un GM peut être mandaté, ou agir après plusieurs témoignages du même fait. Un même insigne peut être reçu plusieurs fois.",
        "Awarded at the partner's discretion; the recipient chooses between sword and pansy. A GM may be delegated to award it or act after several accounts of the same event. The same badge may be received more than once.",
        "VIII / annexe 4 §2",
    ),
    "Pensée": (
        "Décernée par le ou la partenaire à son appréciation ; choix entre la pensée et l'épée laissé à la personne qui reçoit l'insigne. Un GM peut être mandaté, ou agir après plusieurs témoignages du même fait. Un même insigne peut être reçu plusieurs fois.",
        "Awarded at the partner's discretion; the recipient chooses between pansy and sword. A GM may be delegated to award it or act after several accounts of the same event. The same badge may be received more than once.",
        "VIII / annexe 4 §2",
    ),
    "Flèche": (
        "Décernée par le ou la partenaire à son appréciation. Un GM peut être mandaté, ou agir après plusieurs témoignages du même fait. Un même insigne peut être reçu plusieurs fois.",
        "Awarded at the partner's discretion. A GM may be delegated to award it or act after several accounts of the same event. The same badge may be received more than once.",
        "VIII / annexe 4 §2",
    ),
    "Lime": (
        "Décernée par le ou la partenaire à son appréciation. Un GM peut être mandaté, ou agir après plusieurs témoignages du même fait. Un même insigne peut être reçu plusieurs fois. Ne pas confondre avec l'ancien blâme « insulte à GM » cité séparément par l'annexe.",
        "Awarded at the partner's discretion. A GM may be delegated to award it or act after several accounts of the same event. The same badge may be received more than once. Distinct from the former reprimand for insulting a GM listed separately in the annex.",
        "VIII / annexe 4 §2–3",
    ),
    "Epi de blé": (
        "Le corps du code le classe comme arme personnelle ; l'annexe le classe parmi les blâmes décernés pour radinerie ou verres quémandés sans offrir sa tournée. Modalité d'attribution à confirmer.",
        "The main code lists it as a personal badge; the appendix lists it as an awarded reprimand for stinginess or asking for drinks without buying a round. Award procedure requires confirmation.",
        CONFLICT_SOURCES["Epi de blé"],
    ),
    "Pendu": (
        "Présent comme arme personnelle dans l'article VIII, mais décrit parmi les insignes autrefois décernés dans l'annexe 4 §3. Statut à confirmer.",
        "Listed as a personal badge in article VIII but described among formerly awarded badges in appendix 4 §3. Status requires confirmation.",
        CONFLICT_SOURCES["Pendu"],
    ),
    "Sphinx": (
        "Présent comme arme personnelle dans l'article VIII, mais décrit parmi les insignes autrefois décernés dans l'annexe 4 §3. Statut à confirmer.",
        "Listed as a personal badge in article VIII but described among formerly awarded badges in appendix 4 §3. Status requires confirmation.",
        CONFLICT_SOURCES["Sphinx"],
    ),
}

for umbrella in ("Parapluie ouvert", "Parapluie fermé"):
    AWARDS[umbrella] = (
        "L'article VIII distingue les deux insignes selon la remise de la faluche sur la tête ; l'annexe distingue vomir sur ou dans la faluche, puis l'orientation selon la remise sur la tête. Correspondance à confirmer ; l'annexe réserve le blâme à un acte volontaire.",
        "Article VIII distinguishes the badges by whether the faluche was put back on; the appendix distinguishes vomiting on or inside the cap, then orientation according to whether it was put back on. Their correspondence requires confirmation; the appendix reserves a reprimand for a deliberate act.",
        CONFLICT_SOURCES[umbrella],
    )

ASSOCIATION_BEE_AWARD = (
    "Sur le ruban d'association, décerné par un GM ou son représentant légitime à la demande du président, ou du bureau si le président est concerné. Témoignage requis d'un travail exceptionnel dépassant l'objet habituel de l'association.",
    "Worn on the association ribbon and awarded by a GM or legitimate representative at the president's request, or the board's if the president is concerned. Requires testimony of exceptional work beyond the association's usual purpose.",
    "VIII / annexe 4 §1.c.e",
)

POTAGER_AWARD = (
    "Selon l'annexe 4 §1.d, décerné avec témoignages et en présence consentie de toutes les personnes impliquées ; chacune peut recevoir le même insigne si elle l'accepte. L'annexe précise les variantes pour une première expérience et l'exhibition, et exclut le couple engagé dans une relation officielle et mutuelle. Elle rappelle la protection des pénétrations.",
    "Under Annex 4 §1.d, awarded with witnesses and the consent and presence of everyone involved; each may receive the same badge if they accept it. The annex describes variants for a first experience and public exhibition, excludes couples in a mutually acknowledged relationship, and calls for protection during penetration.",
    "XII / annexe 4 §1.d",
)

# These are identifications of the depicted motifs, not alternative official
# names or award rules. The 1994 thesis identifies Bacchus and the camel;
# the transmission booklet adds the other visual observations.
ICONOGRAPHY = {
    "Bacchus": (
        "La figurine nommée « Bacchus » est identifiée comme Gambrinus, héros du houblon, dans le mémoire historique.",
        "The figure called “Bacchus” is identified as Gambrinus, the hero of hops, in the historical study.",
        "Manuel Ségura, La Faluche, une forme de sociabilité estudiantine, mémoire d'histoire, Poitiers (1994), p. 64",
    ),
    "Bacchus troué": (
        "Le motif du « Bacchus troué » est rapproché de Gambrinus. Le mémoire identifie le Bacchus comme Gambrinus, sans distinguer explicitement la variante trouée.",
        "The pierced Bacchus motif is associated with Gambrinus. The historical study identifies Bacchus as Gambrinus without explicitly distinguishing the pierced variant.",
        "Manuel Ségura, La Faluche, une forme de sociabilité estudiantine, mémoire d'histoire, Poitiers (1994), p. 64",
    ),
    "Chameau à l'endroit": (
        "L'animal représenté sur l'insigne nommé « chameau » est un dromadaire ; le nom du code reste « chameau ».",
        "The animal depicted by the badge called “camel” is a dromedary; the code still calls it a camel.",
        "Manuel Ségura, La Faluche, une forme de sociabilité estudiantine, mémoire d'histoire, Poitiers (1994), p. 64",
    ),
    "Chameau à l'envers": (
        "L'animal représenté sur l'insigne nommé « chameau » est un dromadaire ; le nom du code reste « chameau ».",
        "The animal depicted by the badge called “camel” is a dromedary; the code still calls it a camel.",
        "Manuel Ségura, La Faluche, une forme de sociabilité estudiantine, mémoire d'histoire, Poitiers (1994), p. 64",
    ),
    "Cigogne": (
        "Le livret de transmission signale que la figurine dite « cigogne » représente un flamant rose.",
        "The transmission booklet notes that the figure called a “stork” depicts a flamingo.",
        "Transmission-falucharde.pdf, p. 33 imprimée / 34 physique, édition non précisée",
    ),
    "Géographie": (
        "L'emblème de Géographie appelé « globe » représente un planisphère selon le livret de transmission.",
        "The Geography emblem called a “globe” depicts a planisphere according to the transmission booklet.",
        "Transmission-falucharde.pdf, p. 33 imprimée / 34 physique, édition non précisée",
    ),
    "Histoire": (
        "Le « casque de Périclès » de l'emblème d'Histoire est identifié comme une Athéna casquée dans le livret de transmission.",
        "The History emblem called the “helmet of Pericles” is identified as a helmeted Athena in the transmission booklet.",
        "Transmission-falucharde.pdf, p. 33 imprimée / 34 physique, édition non précisée",
    ),
}

HISTORICAL_INSIGNES = [
    ("Chauve-souris", "Nuit blanche pour motif associatif, suivie des cours le lendemain", "Bat", "All-night association work followed by attending classes the next day", None),
    ("Chouette", "Oiseau de nuit : une nuit sans dormir lors d'un événement faluchard", "Owl", "Night owl: stayed awake all night at a faluchard event", "images/Insigne/Insigne Autodecerne/Chouette.png"),
    ("Cocotte en papier", "Ancien blâme pour grand sécheur de cours", "Paper hen", "Former reprimand for regularly skipping classes", None),
    ("Comète", "Brève apparition à une soirée avant de tomber avant minuit", "Comet", "Brief appearance at an evening event before passing out before midnight", None),
    ("Cupidon", "Fiancé ; pouvait être placé sans GM et remplaçait le chameau", "Cupid", "Engaged; could be placed without a GM and replaced the camel", None),
    ("Fraise", "Femme enceinte ; ancien signe de protection contre l'alcool et la fumée", "Strawberry", "Pregnancy; formerly a sign of protection from alcohol and smoke", None),
    ("Double fourchette croisée", "Ancien blâme pour une manière de manger jugée grossière", "Crossed double fork", "Former reprimand for eating in a manner considered coarse", None),
    ("Globe voyageur", "Ancien globe de « globe-trotteur » ; cinq pays étaient souvent demandés", "Traveller's globe", "Former globetrotter badge; five countries were often requested", "images/Insigne/Insigne Autodecerne/Globe.png"),
    ("Lime ou épingle à nourrice (ancien blâme)", "Ancien blâme pour insulte à un GM, retiré du code national", "File or safety pin (former reprimand)", "Former reprimand for insulting a GM, removed from the national code", None),
    ("Lettre I", "Ancien signe de participation à un dagobi simple", "Letter I", "Former sign of participation in a single dagobi", None),
    ("Lettre X", "Ancien signe de participation à un dagobi double", "Letter X", "Former sign of participation in a double dagobi", None),
    ("Lettre W", "Ancien signe de participation à un dagobi multiple", "Letter W", "Former sign of participation in a multiple dagobi", None),
    ("Zéro (ancien usage)", "Ancien signe, souvent accolé à une bouteille de Bordeaux, pour avoir vomi avant minuit", "Zero (former use)", "Former sign, often beside a Bordeaux bottle, for vomiting before midnight", None),
]


def iconography_fields(name: str) -> dict:
    note = ICONOGRAPHY.get(name)
    return {
        "iconography_fr": note[0] if note else None,
        "iconography_en": note[1] if note else None,
        "iconography_source": note[2] if note else None,
    }


def slug(value: str) -> str:
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def image_path(raw: str) -> str | None:
    if not raw or raw.lower() == "none":
        return None
    path = raw.removeprefix("images/")
    return path if (ROOT / "images" / path).is_file() else None


def insigne_rows() -> list[dict]:
    result = []
    for filename, (category, article) in CATEGORIES.items():
        for line in (TXT / filename).read_text(encoding="utf-8").splitlines()[1:]:
            parts = [part.strip() for part in line.split(";")]
            if len(parts) < 3:
                continue
            name, meaning = parts[:2]
            placement = parts[2] if category == "circulaire" else None
            raw_image = parts[3] if category in {"circulaire", "gm"} else parts[2]
            if (category == "autodecerne" and name == "Chouette") or (category == "gm" and name == "Lime") or (category == "region" and name == "Sabot"):
                continue
            name = {"Chameau à envers": "Chameau à l'envers", "Cochon à envers": "Cochon à l'envers", "Lion héraldique": "Lion dressé", "Pachyderme (Pachy)": "Pachyderme"}.get(name, name)
            if category == "circulaire":
                name = {"Etoile dorée ou argentée sur moivre noir": "Etoile dorée ou argentée sur moivre noir"}.get(name, name)
                if name == "« A »":
                    meaning, placement = "Année en alternance", "Sous l'étoile de l'année correspondante"
                if name == "Tête de mort":
                    meaning = "Abandon ou réorientation d'une discipline"
                if name == "Abeille":
                    # Article VII states no mandatory position for this bee.
                    placement = None
            if name == "Feuille de vigne":
                meaning = "Perte de la virginité dans la vie falucharde"
            if name == "Bouteille de Bordeaux":
                meaning = "Cuite certifiée, avec coefficient possible en cas de récidive ; ne constitue pas automatiquement un blâme"
            if name == "Entonnoir":
                meaning = "Personne abstème par décision des croix"
            if name == "Parapluie ouvert":
                meaning = "A vomi dans sa faluche"
            if name == "Parapluie fermé":
                meaning = "A vomi dans sa faluche et l'a remise sur sa tête"
            if name in {"Epée", "Pensée"}:
                meaning = "Fin baiseur ; choix de l'insigne laissé à la personne qui le reçoit"
            if name == "Navet":
                meaning = "Sodomie"
            if name == "Carotte":
                meaning = "Rapport sexuel accompli au cours d'une sortie, d'un repas ou d'une soirée"
            if name == "Singe":
                meaning = "Quémandeur d'insigne ; empêche de recevoir tout autre insigne"
            if name == "Sou troué":
                meaning = "Nuit passée au poste de police pour motif étudiant, sans condamnation"
            if name == "Volant":
                meaning = "Conducteur de fin de soirée absolument sobre"
            if name == "Etoile dorée sur moivre rouge":
                meaning = "Vice-président étudiant du CROUS"
                raw_image = "None"
            if category == "gm" and name == "Abeille":
                meaning = "Travail et minutie associative"
            if category == "elu":
                meaning = {"Etoile dorée": "Vice-président étudiant d'université", "Etoile argentée": "Vice-président étudiant d'UFR ou de CA hors université"}.get(name, meaning)
            english = EN_INSIGNES.get(name)
            if not english:
                raise ValueError(f"Missing English translation: {category}/{name}")
            if category == "elu" and name == "Etoile dorée":
                english = ("Gold star", "University student vice-president")
            if category == "elu" and name == "Etoile argentée":
                english = ("Silver star", "Faculty or non-university student vice-president")
            if category == "gm" and name == "Abeille":
                english = ("Bee", "Exceptional association work and diligence")
            if name == "Bouteille de Bordeaux":
                english = ("Bordeaux bottle", "Certified drunken episode; repeated episodes may be counted, and it is not automatically a reprimand")
            if name == "Carotte":
                english = ("Carrot", "Sexual intercourse during an outing, meal or evening")
            if name == "Sou troué":
                english = ("Pierced coin", "Night spent at a police station for a student-related reason, without a conviction")
            if name == "Volant":
                english = ("Steering wheel", "Completely sober driver at the end of an evening")
            if placement and placement not in EN_PLACEMENTS:
                raise ValueError(f"Missing English placement: {placement}")
            disputed = name in CONFLICT_SOURCES
            award = ASSOCIATION_BEE_AWARD if category == "gm" and name == "Abeille" else POTAGER_AWARD if category == "potager" else AWARDS.get(name)
            lowercase_cursus_letter = category == "circulaire" and name in {"« E »", "« A »"}
            result.append({
                "id": f"insigne-{category}-{slug(name)}", "kind": "insigne", "category": category,
                "name_fr": DISPLAY_NAMES.get((category, name), name), "name_en": english[0], "meaning_fr": meaning,
                "meaning_en": english[1], "placement_fr": placement,
                "placement_en": EN_PLACEMENTS[placement] if placement else None,
                "image_path": None if lowercase_cursus_letter else image_path(raw_image),
                **SOURCE, "source_article": "VII §3" if lowercase_cursus_letter else CONFLICT_SOURCES[name] if disputed else award[2] if award else "XII / annexe 4 §1.d" if category == "potager" else article,
                **({"source_page": 6} if lowercase_cursus_letter else {}),
                "source_status": "conflict" if disputed else "current",
                "award_fr": award[0] if award else None,
                "award_en": award[1] if award else None,
                **iconography_fields(name),
            })
    additions = [
        ("autodecerne", "Ciseaux", "A cousu intégralement sa faluche ou celle d'une autre personne, béret et rubans compris", None, CONFLICT_SOURCES["Ciseaux"]),
        ("autodecerne", "Sabot", "Breton parti étudier à Paris", "images/Insigne/Insigne Régionaux/Sabot.png", "VIII §3"),
        ("region", "Edelweiss", "Savoie", None, "VIII"),
        ("region", "Lauburu", "Pays Basque", None, "VIII"),
        ("region", "Soulier catalan", "Catalogne", None, "VIII"),
        ("gm", "Abeille", "Travail et minutie associative", "images/Insigne/Insigne Circulaire/Abeille.png", ASSOCIATION_BEE_AWARD[2]),
        ("elu", "Etoile dorée sur moivre rouge", "Vice-président étudiant du CROUS", None, "X §4"),
    ]
    for category, name, meaning, raw_image, article in additions:
        award = ASSOCIATION_BEE_AWARD if category == "gm" and name == "Abeille" else AWARDS.get(name)
        result.append({
            "id": STABLE_IDS.get((category, name), f"insigne-{category}-{slug(name)}"), "kind": "insigne", "category": category,
            "name_fr": DISPLAY_NAMES.get((category, name), name), "name_en": EN_INSIGNES[name][0], "meaning_fr": meaning,
            "meaning_en": "Exceptional association work and diligence" if category == "gm" and name == "Abeille" else EN_INSIGNES[name][1], "placement_fr": None,
            "placement_en": None, "image_path": image_path(raw_image or ""),
            **SOURCE, "source_article": article,
            "source_status": "conflict" if name == "Ciseaux" else "current",
            "award_fr": award[0] if award else None,
            "award_en": award[1] if award else None,
            **iconography_fields(name),
        })
    for name_fr, meaning_fr, name_en, meaning_en, raw_image in HISTORICAL_INSIGNES:
        result.append({
            "id": f"insigne-historique-{slug(name_fr)}", "kind": "insigne", "category": "historique",
            "name_fr": name_fr, "name_en": name_en,
            "meaning_fr": meaning_fr, "meaning_en": meaning_en,
            "placement_fr": None, "placement_en": None,
            "award_fr": None, "award_en": None,
            "image_path": image_path(raw_image or ""),
            **SOURCE, "source_article": "VIII / annexe 4 §3", "source_status": "historical",
            **iconography_fields(name_fr),
        })
    return result


def embleme_rows() -> list[dict]:
    result = []
    for line in (TXT / "Circulaire.txt").read_text(encoding="utf-8").splitlines():
        parts = [part.strip() for part in line.split(";")]
        if len(parts) != 5:
            continue
        discipline, color, material, emblem, raw_image = parts
        if discipline == "IUT":
            continue
        discipline = {"PACES / PASS": "PASS"}.get(discipline, discipline)
        if discipline == "Bachelor":
            discipline = "Bachelor (au RNCP)"
        if discipline == "Sciences Humaines et Sciences Sociales": discipline = "Sciences sociales"
        if discipline in {"Histoire de l'art", "Archéologie"}: emblem = "Sphinx"
        if discipline == "Ecoles d'ingénieurs": color = "Bleu roy et noir"
        if discipline == "LAS": color, material = "Selon la discipline principale et le parcours", "Variable"
        if discipline == "PASS": color, material = "Selon l'étape du parcours de santé", "Variable"
        if discipline == "DU": color, material = "Selon l'UFR de rattachement", "Variable"
        if discipline == "IUP": color = "Couleurs de la discipline étudiée"
        if discipline == "Communication": color = "Couleurs de la filière de rattachement"
        if discipline == "Ecoles nationales": color = "Couleurs du pays de l'école"
        if discipline == "IAE": color = "Orange"
        material = {"Satin": "satin", "Velour": "velours", "Variable": "variable"}[material]
        colors_fr = [c.strip().capitalize() for c in color.split(" et ")] if color in {"Rouge et vert", "Bleu roy et noir", "Rouge et bleu", "Blanc et rouge"} else [color]
        colors_en = [EN_COLORS[c] for c in colors_fr]
        unverified_dut_emblem = discipline == "DUT"
        identifier = "embleme-bachelor" if discipline == "Bachelor (au RNCP)" else f"embleme-{slug(discipline)}"
        result.append({
            "id": identifier, "kind": "embleme", "category": material,
            "name_fr": emblem, "name_en": ("Letters " + emblem.split("«", 1)[1].split("»", 1)[0].strip()) if emblem.startswith("Lettres «") else EN_EMBLEMS.get(emblem, emblem),
            "discipline_fr": discipline, "discipline_en": EN_DISCIPLINES.get(discipline, discipline),
            "material": material, "colors_fr": colors_fr, "colors_en": colors_en,
            "meaning_fr": (
                "Le code national 137 cite le DUT pour le satin blanc et les palmes de diplôme, mais ne précise pas d’emblème DUT."
                if unverified_dut_emblem else
                "La couleur et le ruban évoluent selon le schéma LAS/PASS du code 137." if discipline in {"LAS", "PASS"} else None
            ),
            "meaning_en": (
                "National code 137 mentions DUT for white satin and diploma palms, but does not specify a DUT emblem."
                if unverified_dut_emblem else
                "Ribbon colour and placement change according to the LAS/PASS diagram in code 137." if discipline in {"LAS", "PASS"} else None
            ),
            "image_path": image_path(raw_image),
            **SOURCE,
            "source_status": "review" if unverified_dut_emblem else SOURCE["source_status"],
            "source_article": "VI p.2 / VII §2 pp.3–5 / VII §3 p.6" if unverified_dut_emblem else "VII, note 2" if discipline in {"LAS", "PASS"} else "VI–VII",
            "source_page": None if unverified_dut_emblem else 5 if discipline in {"LAS", "PASS"} else None,
            **iconography_fields(discipline),
        })
    result.append({
        "id": "embleme-classes-preparatoires-sante", "kind": "embleme", "category": "velours",
        "name_fr": "Chouette bicéphale", "name_en": "Two-headed owl",
        "discipline_fr": "Classes préparatoires santé", "discipline_en": "Health preparatory classes",
        "material": "velours", "colors_fr": ["Marron"], "colors_en": ["Brown"],
        "image_path": None, **SOURCE, "source_article": "VI–VII",
        **iconography_fields("Classes préparatoires santé"),
    })
    result.append({
        "id": "embleme-meef", "kind": "embleme", "category": "satin",
        "name_fr": "Plume", "name_en": "Quill", "discipline_fr": "MEEF",
        "discipline_en": "Teacher training", "material": "satin",
        "colors_fr": ["Gris"], "colors_en": ["Grey"],
        "image_path": "Emblème_Satin/MEEF.png", **SOURCE, "source_article": "VI–VII",
        **iconography_fields("MEEF"),
    })
    result.append({
        "id": "embleme-theologie", "kind": "embleme", "category": "satin",
        "name_fr": "Emblème de la religion ou lettres TH", "name_en": "Religious emblem or letters TH",
        "discipline_fr": "Théologie", "discipline_en": "Theology", "material": "satin",
        "colors_fr": ["Blanc", "Rouge"], "colors_en": ["White", "Red"],
        "image_path": None, **SOURCE, "source_article": "VI–VII",
        **iconography_fields("Théologie"),
    })
    return result


def main() -> None:
    items = insigne_rows() + embleme_rows()
    ids = [item["id"] for item in items]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate catalogue ID")
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(items)} reviewed entries to {OUT}")


if __name__ == "__main__":
    main()
