import type { Locale } from "@/i18n/config";

import type { PhotoKey } from "./images";
import type { Localised } from "./services";

/**
 * Landing pages for the treatments patients search for by name.
 *
 * Each one lives inside one of the eight areas of treatment — whitening and
 * veneers in aesthetics, zirconia crowns in prosthetics, root canals in
 * endodontics, children's dentistry in paediatric dentistry — and is linked
 * from that area's page rather than listed as a ninth treatment. They exist so
 * a search for "zbardhimi i dhëmbëve" or "fasetat" has one page to land on.
 *
 * The implants page (`/implante-dentare`) came first and is built by hand; it
 * is listed in `implantsLink` below only so the area pages can link to it the
 * same way.
 *
 * Every fact here repeats what `services.ts` already says about the clinic, and
 * the prices are looked up by name from the clinic's own sheet (a unit test
 * asserts each one resolves). Nothing promises an outcome or a lifespan.
 */

export type LandingCopy = {
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  whatTitle: string;
  what: string[];
  whenTitle: string;
  when: string[];
  stages: { title: string; detail: string }[];
  goodToKnow: string[];
  pricesTitle: string;
  pricesLead: string;
  relatedLead: string;
  ctaTitle: string;
  ctaBody: string;
  /** Structured-data only. */
  schemaDescription: string;
  alternateName: string[];
  bodyLocation: string;
};

export type LandingPage = {
  /** The URL path, the same in every language: `/fasetat`, `/en/fasetat`. */
  route: string;
  /** The area of treatment the page belongs to; its page links here. */
  parent: string;
  /** Areas of treatment linked under "Read more", parent first. */
  related: string[];
  /** Price-sheet entries quoted on the page, by their Albanian name. */
  priceNames: string[];
  photo: PhotoKey;
  /** Short name: the eyebrow, the breadcrumb and the link from the parent. */
  label: Localised;
  copy: Record<Locale, LandingCopy>;
};

export const landingPages: LandingPage[] = [
  {
    route: "/zbardhimi-i-dhembeve",
    parent: "estetike-dentare",
    related: ["estetike-dentare", "parodontologji"],
    priceNames: [
      "Zbardhimi i dhëmbëve",
      "Zbardhimi i dhëmbit avital",
      "Pastrimi i dhëmbëve",
    ],
    photo: "operatoryOak",
    label: { sq: "Zbardhimi i dhëmbëve", en: "Teeth whitening", de: "Zahnaufhellung" },
    copy: {
      sq: {
        metaTitle: "Zbardhimi i dhëmbëve në Prishtinë",
        metaDescription:
          "Zbardhimi i dhëmbëve te Azalea Dent në Prishtinë: si zhvillohet, kur është i përshtatshëm, çfarë nuk zbardhet dhe sa kushton sipas listës së klinikës.",
        title: "Zbardhimi i dhëmbëve",
        lead: "Zbardhimi lehtëson ngjyrosjet që grumbullohen me kohë në dhëmbë. Kryhet në klinikë, me mishrat e mbrojtur, pasi një kontroll konfirmon se dhëmbët dhe mishrat janë të shëndetshëm.",
        whatTitle: "Çfarë është zbardhimi i dhëmbëve",
        what: [
          "Me kohë, kafeja, çaji, duhani dhe vetë mosha e errësojnë ngjyrën e dhëmbëve. Zbardhimi është trajtim estetik që e lehtëson këtë ngjyrë pa e bluar dhe pa e mbuluar dhëmbin.",
          "Zbardhimi vepron vetëm te dhëmbët natyralë. Mbushjet, kurorat dhe fasetat nuk e ndryshojnë ngjyrën, prandaj, nëse keni punime të tilla në dhëmbët e përparmë, planifikimi bëhet paraprakisht. Një dhëmb i vetëm që është errësuar pas trajtimit të kanalit mund të zbardhet veçmas nga të tjerët.",
        ],
        whenTitle: "Kur merret parasysh zbardhimi",
        when: [
          "Kur dhëmbët janë errësuar me kohë nga kafeja, çaji, duhani ose mosha.",
          "Kur dhëmbët janë të shëndetshëm dhe dëshironi një ngjyrë më të çelët.",
          "Kur një dhëmb i vetëm është errësuar pas trajtimit të kanalit.",
          "Para se të punohen faseta ose kurora të reja, që ngjyra e tyre të përputhet me dhëmbët e zbardhur.",
        ],
        stages: [
          {
            title: "Kontrolli paraprak",
            detail:
              "Konfirmohet se dhëmbët dhe mishrat janë të shëndetshëm. Kariesi ose mishrat e përflakur trajtohen para zbardhimit.",
          },
          {
            title: "Pastrimi",
            detail:
              "Zakonisht zbardhimi paraprihet nga një pastrim profesional, që trajtimi të veprojë në sipërfaqe të pastër.",
          },
          {
            title: "Zbardhimi",
            detail:
              "Mishrat mbrohen dhe xheli zbardhues aplikohet në sipërfaqen e dhëmbëve. Ngjyra para dhe pas krahasohet bashkë me ju.",
          },
          {
            title: "Ruajtja e rezultatit",
            detail:
              "Merrni udhëzime për ushqimet dhe pijet që duhen shmangur në ditët e para pas trajtimit.",
          },
        ],
        goodToKnow: [
          "Zbardhimi bëhet vetëm pasi konfirmohet se dhëmbët dhe mishrat janë të shëndetshëm.",
          "Mbushjet, kurorat dhe fasetat nuk zbardhen.",
          "Në ditët e para mund të ndihet ndjeshmëri e përkohshme.",
          "Rezultati varet nga ngjyra fillestare e dhëmbëve dhe nuk është i njëjtë për të gjithë.",
          "Kafeja, çaji dhe duhani e errësojnë sërish ngjyrën me kohë.",
        ],
        pricesTitle: "Çmimet e zbardhimit",
        pricesLead:
          "Sipas listës së klinikës. Pastrimi profesional që zakonisht i paraprin zbardhimit çmohet veçmas.",
        relatedLead:
          "Zbardhimi është pjesë e estetikës dentare, dhe pastrimi profesional pjesë e parodontologjisë.",
        ctaTitle: "Dëshironi dhëmbë më të bardhë?",
        ctaBody:
          "Ejani në një kontroll: shohim nëse dhëmbët janë gati për zbardhim dhe ju themi çfarë rezultati mund të prisni.",
        schemaDescription:
          "Trajtim estetik që lehtëson ngjyrosjet e grumbulluara në dhëmbët natyralë, i kryer në klinikë me mishrat e mbrojtur.",
        alternateName: ["Zbardhim dhëmbësh", "Teeth whitening", "Zahnaufhellung", "Bleaching"],
        bodyLocation: "Dhëmbët",
      },
      en: {
        metaTitle: "Teeth Whitening in Prishtina",
        metaDescription:
          "Teeth whitening at Azalea Dent in Prishtina: how it is done, when it suits, what does not whiten, and what it costs according to the clinic's price list.",
        title: "Teeth whitening",
        lead: "Whitening lightens the staining that builds up on teeth over time. It is done at the clinic with the gums protected, once a check-up confirms that the teeth and gums are healthy.",
        whatTitle: "What teeth whitening is",
        what: [
          "Over time, coffee, tea, smoking and age itself darken the colour of the teeth. Whitening is an aesthetic treatment that lightens that colour without grinding or covering the tooth.",
          "Whitening only works on natural teeth. Fillings, crowns and veneers do not change colour, so if you have work like that on your front teeth, it is planned in advance. A single tooth that has darkened after root canal treatment can be whitened separately from the rest.",
        ],
        whenTitle: "When whitening is considered",
        when: [
          "When the teeth have darkened over time from coffee, tea, smoking or age.",
          "When the teeth are healthy and you would like a lighter shade.",
          "When a single tooth has darkened after root canal treatment.",
          "Before new veneers or crowns are made, so their colour matches the whitened teeth.",
        ],
        stages: [
          {
            title: "Preliminary check-up",
            detail:
              "We confirm that the teeth and gums are healthy. Decay or inflamed gums are treated before whitening.",
          },
          {
            title: "Cleaning",
            detail:
              "Whitening is usually preceded by a professional cleaning, so the treatment works on a clean surface.",
          },
          {
            title: "Whitening",
            detail:
              "The gums are protected and the whitening gel is applied to the surface of the teeth. The shade before and after is compared with you.",
          },
          {
            title: "Keeping the result",
            detail:
              "You receive guidance on the foods and drinks to avoid in the first days after treatment.",
          },
        ],
        goodToKnow: [
          "Whitening is done only once the teeth and gums are confirmed healthy.",
          "Fillings, crowns and veneers do not whiten.",
          "Temporary sensitivity can be felt in the first days.",
          "The result depends on the starting shade of the teeth and is not the same for everyone.",
          "Coffee, tea and smoking darken the colour again over time.",
        ],
        pricesTitle: "Whitening prices",
        pricesLead:
          "From the clinic's price list. The professional cleaning that usually precedes whitening is priced separately.",
        relatedLead:
          "Whitening is part of aesthetic dentistry, and professional cleaning part of periodontics.",
        ctaTitle: "Would you like whiter teeth?",
        ctaBody:
          "Come in for a check-up: we see whether your teeth are ready for whitening and tell you what result to expect.",
        schemaDescription:
          "An aesthetic treatment that lightens staining built up on natural teeth, done at the clinic with the gums protected.",
        alternateName: ["Tooth whitening", "Zbardhimi i dhëmbëve", "Zahnaufhellung", "Bleaching"],
        bodyLocation: "Teeth",
      },
      de: {
        metaTitle: "Zahnaufhellung in Prishtina",
        metaDescription:
          "Zahnaufhellung bei Azalea Dent in Prishtina: wie sie abläuft, wann sie sinnvoll ist, was sich nicht aufhellt und was sie laut Preisliste der Praxis kostet.",
        title: "Zahnaufhellung",
        lead: "Die Aufhellung mildert Verfärbungen, die sich mit der Zeit auf den Zähnen ansammeln. Sie erfolgt in der Praxis bei geschütztem Zahnfleisch, nachdem eine Kontrolle bestätigt hat, dass Zähne und Zahnfleisch gesund sind.",
        whatTitle: "Was Zahnaufhellung ist",
        what: [
          "Mit der Zeit dunkeln Kaffee, Tee, Rauchen und das Alter selbst die Farbe der Zähne nach. Die Aufhellung ist eine ästhetische Behandlung, die diese Farbe aufhellt, ohne den Zahn zu beschleifen oder zu überdecken.",
          "Die Aufhellung wirkt nur auf natürliche Zähne. Füllungen, Kronen und Veneers verändern ihre Farbe nicht. Wenn Sie solche Arbeiten an den Frontzähnen haben, wird die Behandlung deshalb vorab geplant. Ein einzelner Zahn, der nach einer Wurzelbehandlung dunkel geworden ist, kann getrennt von den anderen aufgehellt werden.",
        ],
        whenTitle: "Wann eine Aufhellung infrage kommt",
        when: [
          "Wenn die Zähne mit der Zeit durch Kaffee, Tee, Rauchen oder das Alter nachgedunkelt sind.",
          "Wenn die Zähne gesund sind und Sie sich einen helleren Farbton wünschen.",
          "Wenn ein einzelner Zahn nach einer Wurzelbehandlung dunkel geworden ist.",
          "Bevor neue Veneers oder Kronen angefertigt werden, damit ihre Farbe zu den aufgehellten Zähnen passt.",
        ],
        stages: [
          {
            title: "Vorab-Kontrolle",
            detail:
              "Wir stellen sicher, dass Zähne und Zahnfleisch gesund sind. Karies oder entzündetes Zahnfleisch werden vor der Aufhellung behandelt.",
          },
          {
            title: "Reinigung",
            detail:
              "Meist geht der Aufhellung eine professionelle Zahnreinigung voraus, damit die Behandlung auf einer sauberen Oberfläche wirkt.",
          },
          {
            title: "Aufhellung",
            detail:
              "Das Zahnfleisch wird geschützt und das Aufhellungsgel auf die Zahnoberfläche aufgetragen. Die Farbe vorher und nachher vergleichen wir gemeinsam mit Ihnen.",
          },
          {
            title: "Das Ergebnis erhalten",
            detail:
              "Sie erhalten Hinweise, welche Speisen und Getränke Sie in den ersten Tagen nach der Behandlung meiden sollten.",
          },
        ],
        goodToKnow: [
          "Die Aufhellung erfolgt erst, wenn Zähne und Zahnfleisch nachweislich gesund sind.",
          "Füllungen, Kronen und Veneers werden nicht heller.",
          "In den ersten Tagen kann eine vorübergehende Empfindlichkeit auftreten.",
          "Das Ergebnis hängt von der Ausgangsfarbe der Zähne ab und ist nicht bei allen gleich.",
          "Kaffee, Tee und Rauchen dunkeln die Farbe mit der Zeit wieder nach.",
        ],
        pricesTitle: "Preise für die Aufhellung",
        pricesLead:
          "Laut Preisliste der Praxis. Die professionelle Zahnreinigung, die der Aufhellung meist vorausgeht, wird gesondert berechnet.",
        relatedLead:
          "Die Aufhellung gehört zur ästhetischen Zahnmedizin, die professionelle Zahnreinigung zur Parodontologie.",
        ctaTitle: "Sie wünschen sich hellere Zähne?",
        ctaBody:
          "Kommen Sie zu einer Kontrolle: Wir sehen, ob Ihre Zähne für eine Aufhellung bereit sind, und sagen Ihnen, welches Ergebnis Sie erwarten können.",
        schemaDescription:
          "Eine ästhetische Behandlung, die Verfärbungen auf natürlichen Zähnen aufhellt, durchgeführt in der Praxis bei geschütztem Zahnfleisch.",
        alternateName: ["Bleaching", "Zähne aufhellen", "Teeth whitening", "Zbardhimi i dhëmbëve"],
        bodyLocation: "Zähne",
      },
    },
  },

  {
    route: "/fasetat",
    parent: "estetike-dentare",
    related: ["estetike-dentare", "protetike"],
    priceNames: [
      "Faseta estetike (veneer)",
      "Mbushje estetike në front",
      "Zbardhimi i dhëmbëve",
    ],
    photo: "operatoryDaylight",
    label: { sq: "Fasetat", en: "Veneers", de: "Veneers" },
    copy: {
      sq: {
        metaTitle: "Fasetat dentare në Prishtinë",
        metaDescription:
          "Fasetat estetike te Azalea Dent në Prishtinë: çfarë janë, kur përdoren, si vendosen hap pas hapi dhe sa kushton një fasetë sipas listës së klinikës.",
        title: "Fasetat",
        lead: "Fasetat janë shtresa të holla që vendosen mbi sipërfaqen e përparme të dhëmbit dhe ndryshojnë formën ose ngjyrën e tij. Planifikohen pasi konfirmohet se dhëmbët dhe mishrat janë të shëndetshëm.",
        whatTitle: "Çfarë janë fasetat",
        what: [
          "Faseta është një shtresë e hollë, e punuar me porosi, që ngjitet mbi pjesën e përparme të dhëmbit. Me të mund të ndryshohet ngjyra, forma ose madhësia e dhëmbëve të përparmë, si dhe të mbyllen hapësira të vogla mes tyre.",
          "Ndryshe nga kurora, e cila e mbulon dhëmbin nga të gjitha anët, faseta mbulon vetëm sipërfaqen e dukshme. Për ta vendosur, sipërfaqja e dhëmbit zakonisht përgatitet lehtë. Sa duhet përgatitur, dhe nëse faseta është zgjidhja e duhur, përcaktohet në kontroll.",
        ],
        whenTitle: "Kur merren parasysh fasetat",
        when: [
          "Kur dhëmbët e përparmë kanë ngjyrë që nuk lehtësohet me zbardhim.",
          "Kur dhëmbët janë të konsumuar, të krisur ose me skaje të parregullta.",
          "Kur ka hapësira të vogla mes dhëmbëve të përparmë.",
          "Kur forma ose madhësia e dhëmbëve nuk përputhet me pjesën tjetër të buzëqeshjes.",
        ],
        stages: [
          {
            title: "Kontrolli paraprak",
            detail:
              "Konfirmohet se dhëmbët dhe mishrat janë të shëndetshëm, dhe flasim për atë që dëshironi të ndryshojë.",
          },
          {
            title: "Përgatitja dhe masa",
            detail:
              "Sipërfaqja e dhëmbit përgatitet lehtë dhe merret masa e gojës. Ngjyra zgjidhet bashkë me ju.",
          },
          {
            title: "Punimi",
            detail: "Fasetat punohen me porosi, sipas masës së gojës suaj.",
          },
          {
            title: "Fiksimi",
            detail:
              "Fasetat provohen, rregullohen nëse duhet dhe ngjiten përfundimisht. Kontrollohet edhe kafshimi.",
          },
        ],
        goodToKnow: [
          "Fasetat planifikohen vetëm pasi konfirmohet se dhëmbët dhe mishrat janë të shëndetshëm.",
          "Ngjyra e fasetës nuk ndryshon me zbardhim, prandaj zbardhimi, nëse e dëshironi, bëhet më parë.",
          "Faseta mbulon vetëm sipërfaqen e përparme të dhëmbit.",
          "Fasetat kujdesen njësoj si dhëmbët natyralë: larje, fill dentar dhe kontrolle të rregullta.",
        ],
        pricesTitle: "Çmimet e fasetave",
        pricesLead:
          "Çmimi i fasetës është për një dhëmb. Për ndryshime të vogla, një mbushje estetike mund të jetë alternativë.",
        relatedLead:
          "Fasetat janë pjesë e estetikës dentare. Kur dhëmbi është më i dëmtuar, zgjidhja mund të jetë një kurorë nga protetika.",
        ctaTitle: "Po mendoni për faseta?",
        ctaBody:
          "Ejani në një konsultë: shohim dhëmbët, flasim për atë që dëshironi të ndryshojë dhe ju themi nëse fasetat janë zgjidhja e duhur.",
        schemaDescription:
          "Shtresa të holla të punuara me porosi që ngjiten mbi sipërfaqen e përparme të dhëmbit për të ndryshuar ngjyrën ose formën e tij.",
        alternateName: ["Faseta estetike", "Faseta dentare", "Veneers", "Veneer"],
        bodyLocation: "Dhëmbët e përparmë",
      },
      en: {
        metaTitle: "Dental Veneers in Prishtina",
        metaDescription:
          "Aesthetic veneers at Azalea Dent in Prishtina: what they are, when they are used, how they are fitted step by step, and what a veneer costs according to the clinic's price list.",
        title: "Veneers",
        lead: "Veneers are thin layers bonded to the front surface of a tooth to change its shape or colour. They are planned once a check-up confirms that the teeth and gums are healthy.",
        whatTitle: "What veneers are",
        what: [
          "A veneer is a thin, custom-made layer bonded to the front of a tooth. It can change the colour, shape or size of the front teeth, and close small gaps between them.",
          "Unlike a crown, which covers the tooth on every side, a veneer covers only the visible surface. To fit one, the surface of the tooth is usually prepared slightly. How much preparation is needed, and whether a veneer is the right solution, is decided at the check-up.",
        ],
        whenTitle: "When veneers are considered",
        when: [
          "When the front teeth have a colour that whitening does not lighten.",
          "When the teeth are worn, chipped or have uneven edges.",
          "When there are small gaps between the front teeth.",
          "When the shape or size of the teeth does not match the rest of the smile.",
        ],
        stages: [
          {
            title: "Preliminary check-up",
            detail:
              "We confirm that the teeth and gums are healthy, and talk about what you would like to change.",
          },
          {
            title: "Preparation and impression",
            detail:
              "The surface of the tooth is prepared slightly and an impression of the mouth is taken. The shade is chosen together with you.",
          },
          {
            title: "Making the veneers",
            detail: "The veneers are custom-made from the impression of your mouth.",
          },
          {
            title: "Fitting",
            detail:
              "The veneers are tried in, adjusted if needed and bonded in place. The bite is checked as well.",
          },
        ],
        goodToKnow: [
          "Veneers are planned only once the teeth and gums are confirmed healthy.",
          "A veneer does not change colour with whitening, so whitening, if you want it, is done first.",
          "A veneer covers only the front surface of the tooth.",
          "Veneers are cared for like natural teeth: brushing, flossing and regular check-ups.",
        ],
        pricesTitle: "Veneer prices",
        pricesLead:
          "The veneer price is per tooth. For small changes, an aesthetic filling can be an alternative.",
        relatedLead:
          "Veneers are part of aesthetic dentistry. When a tooth is more damaged, the answer may be a crown from prosthetics.",
        ctaTitle: "Thinking about veneers?",
        ctaBody:
          "Come in for a consultation: we look at your teeth, talk about what you would like to change and tell you whether veneers are the right solution.",
        schemaDescription:
          "Thin, custom-made layers bonded to the front surface of a tooth to change its colour or shape.",
        alternateName: ["Dental veneers", "Veneer", "Fasetat", "Veneers"],
        bodyLocation: "Front teeth",
      },
      de: {
        metaTitle: "Veneers in Prishtina",
        metaDescription:
          "Ästhetische Veneers bei Azalea Dent in Prishtina: was sie sind, wann sie eingesetzt werden, wie sie Schritt für Schritt angebracht werden und was ein Veneer laut Preisliste der Praxis kostet.",
        title: "Veneers",
        lead: "Veneers sind dünne Schalen, die auf die Vorderfläche eines Zahns geklebt werden und seine Form oder Farbe verändern. Sie werden geplant, nachdem eine Kontrolle bestätigt hat, dass Zähne und Zahnfleisch gesund sind.",
        whatTitle: "Was Veneers sind",
        what: [
          "Ein Veneer ist eine dünne, individuell angefertigte Schale, die auf die Vorderseite eines Zahns geklebt wird. Damit lassen sich Farbe, Form oder Größe der Frontzähne verändern und kleine Lücken zwischen ihnen schließen.",
          "Anders als eine Krone, die den Zahn von allen Seiten umschließt, bedeckt ein Veneer nur die sichtbare Fläche. Dafür wird die Zahnoberfläche meist leicht vorbereitet. Wie viel vorbereitet werden muss und ob ein Veneer die richtige Lösung ist, wird bei der Kontrolle entschieden.",
        ],
        whenTitle: "Wann Veneers infrage kommen",
        when: [
          "Wenn die Frontzähne eine Farbe haben, die sich durch Aufhellung nicht bessert.",
          "Wenn die Zähne abgenutzt, abgesplittert oder an den Kanten ungleichmäßig sind.",
          "Wenn zwischen den Frontzähnen kleine Lücken bestehen.",
          "Wenn Form oder Größe der Zähne nicht zum übrigen Lächeln passen.",
        ],
        stages: [
          {
            title: "Vorab-Kontrolle",
            detail:
              "Wir stellen sicher, dass Zähne und Zahnfleisch gesund sind, und besprechen, was Sie verändern möchten.",
          },
          {
            title: "Vorbereitung und Abdruck",
            detail:
              "Die Zahnoberfläche wird leicht vorbereitet und ein Abdruck genommen. Die Farbe wählen wir gemeinsam mit Ihnen.",
          },
          {
            title: "Anfertigung",
            detail: "Die Veneers werden individuell nach dem Abdruck Ihres Mundes angefertigt.",
          },
          {
            title: "Befestigung",
            detail:
              "Die Veneers werden anprobiert, bei Bedarf angepasst und endgültig befestigt. Auch der Biss wird geprüft.",
          },
        ],
        goodToKnow: [
          "Veneers werden erst geplant, wenn Zähne und Zahnfleisch nachweislich gesund sind.",
          "Ein Veneer wird durch Aufhellung nicht heller. Eine gewünschte Aufhellung erfolgt deshalb vorher.",
          "Ein Veneer bedeckt nur die Vorderfläche des Zahns.",
          "Veneers werden gepflegt wie natürliche Zähne: Putzen, Zahnseide und regelmäßige Kontrollen.",
        ],
        pricesTitle: "Preise für Veneers",
        pricesLead:
          "Der Preis für ein Veneer gilt pro Zahn. Für kleine Korrekturen kann eine ästhetische Füllung eine Alternative sein.",
        relatedLead:
          "Veneers gehören zur ästhetischen Zahnmedizin. Ist ein Zahn stärker beschädigt, kann eine Krone aus der Prothetik die Lösung sein.",
        ctaTitle: "Sie denken über Veneers nach?",
        ctaBody:
          "Kommen Sie zu einer Beratung: Wir sehen uns Ihre Zähne an, besprechen, was Sie verändern möchten, und sagen Ihnen, ob Veneers die richtige Lösung sind.",
        schemaDescription:
          "Dünne, individuell angefertigte Schalen, die auf die Vorderfläche eines Zahns geklebt werden, um seine Farbe oder Form zu verändern.",
        alternateName: ["Veneer", "Verblendschalen", "Dental veneers", "Fasetat"],
        bodyLocation: "Frontzähne",
      },
    },
  },

  {
    route: "/kurora-zirkoni",
    parent: "protetike",
    related: ["protetike", "endodonci"],
    priceNames: [
      "Kurora zircon",
      "Kurora full zircon",
      "Kurora e-max",
      "Kurora metal-porcelan",
      "Kurora të përkohshme (një dhëmb)",
    ],
    photo: "operatoryDaylight",
    label: { sq: "Kurora zirkoni", en: "Zirconia crowns", de: "Zirkonkronen" },
    copy: {
      sq: {
        metaTitle: "Kurora zirkoni në Prishtinë",
        metaDescription:
          "Kurora zirkoni te Azalea Dent në Prishtinë: kur nevojitet një kurorë, si punohet hap pas hapi, dallimi mes llojeve dhe çmimet sipas listës së klinikës.",
        title: "Kurora zirkoni",
        lead: "Kurora zirkoni është kurorë pa metal që mbulon një dhëmb të dëmtuar ose të trajtuar me kanal. Punohet me porosi, dhe ngjyra zgjidhet për t'iu përshtatur dhëmbëve fqinjë.",
        whatTitle: "Çfarë është kurora zirkoni",
        what: [
          "Kurora është një mbulesë që vendoset mbi një dhëmb të dëmtuar, të thyer ose të trajtuar me kanal, kur mbushja nuk mjafton më. Zirkoni është material qeramik i fortë dhe pa metal, prandaj kurora nuk ka bazë metalike që mund të duket si vijë e errët pranë mishit.",
          "Në klinikë punohen disa lloje kurorash. Kurora full zircon punohet tërësisht nga zirkoni. Kurora zircon dhe kurora e-max janë gjithashtu pa metal, ndërsa kurora metal-porcelan ka bazë metalike. Cila përshtatet më mirë varet nga vendi i dhëmbit, kafshimi dhe pamja që kërkohet, dhe vendoset në kontroll.",
        ],
        whenTitle: "Kur nevojitet një kurorë",
        when: [
          "Kur një dhëmb është i thyer ose i dëmtuar aq sa mbushja nuk mjafton.",
          "Pas trajtimit të kanalit, kur dhëmbi duhet mbrojtur.",
          "Mbi një implant, për të zëvendësuar pjesën e dukshme të dhëmbit.",
          "Kur një kurorë e vjetër duhet zëvendësuar.",
        ],
        stages: [
          {
            title: "Përgatitja",
            detail: "Dhëmbi formësohet me kujdes, që kurora të ketë vend mbi të.",
          },
          {
            title: "Marrja e masës",
            detail: "Merret masa e gojës dhe përcaktohet ngjyra e kurorës.",
          },
          {
            title: "Kurora e përkohshme",
            detail:
              "Deri sa punohet kurora përfundimtare, dhëmbi mbrohet me kurorë të përkohshme.",
          },
          {
            title: "Fiksimi",
            detail:
              "Kurora provohet, rregullohet me kafshimin nëse duhet dhe fiksohet përfundimisht.",
          },
        ],
        goodToKnow: [
          "Kurora zirkoni nuk ka metal.",
          "Ngjyra zgjidhet për t'iu përshtatur dhëmbëve fqinjë.",
          "Deri sa punohet kurora, dhëmbi mbrohet me kurorë të përkohshme.",
          "Lloji i kurorës zgjidhet në kontroll, sipas vendit të dhëmbit dhe kafshimit.",
          "Kurora kujdeset njësoj si dhëmbët natyralë.",
        ],
        pricesTitle: "Çmimet e kurorave",
        pricesLead: "Çmimet janë për një dhëmb, sipas materialit.",
        relatedLead:
          "Kurorat janë pjesë e protetikës. Shpesh vendosen pas një trajtimi të kanalit nga endodoncia.",
        ctaTitle: "Keni nevojë për një kurorë?",
        ctaBody:
          "Ejani në një kontroll: shohim dhëmbin, ju shpjegojmë cilat kurora janë të mundshme dhe sa kushton secila.",
        schemaDescription:
          "Kurorë pa metal prej zirkoni, e punuar me porosi, që mbulon një dhëmb të dëmtuar ose të trajtuar me kanal.",
        alternateName: ["Kurora zircon", "Kurorë zirkoni", "Zirconia crown", "Zirkonkrone"],
        bodyLocation: "Dhëmbi",
      },
      en: {
        metaTitle: "Zirconia Crowns in Prishtina",
        metaDescription:
          "Zirconia crowns at Azalea Dent in Prishtina: when a crown is needed, how it is made step by step, how the types differ, and the prices from the clinic's price list.",
        title: "Zirconia crowns",
        lead: "A zirconia crown is a metal-free crown that covers a damaged or root-canal-treated tooth. It is custom-made, and its shade is chosen to match the neighbouring teeth.",
        whatTitle: "What a zirconia crown is",
        what: [
          "A crown is a cap placed over a tooth that is damaged, broken or root-canal treated, when a filling is no longer enough. Zirconia is a strong, metal-free ceramic, so the crown has no metal base that could show as a dark line at the gum.",
          "The clinic makes several kinds of crown. A full zirconia crown is made entirely of zirconia. Zirconia and E-max crowns are also metal-free, while a metal-ceramic crown has a metal base. Which suits best depends on where the tooth is, the bite and the look you want, and is decided at the check-up.",
        ],
        whenTitle: "When a crown is needed",
        when: [
          "When a tooth is broken or damaged so much that a filling is not enough.",
          "After root canal treatment, when the tooth needs protecting.",
          "On an implant, to replace the visible part of the tooth.",
          "When an old crown needs replacing.",
        ],
        stages: [
          {
            title: "Preparation",
            detail: "The tooth is carefully shaped so the crown has room to sit on it.",
          },
          {
            title: "Impression",
            detail: "An impression of the mouth is taken and the shade of the crown is chosen.",
          },
          {
            title: "Temporary crown",
            detail:
              "Until the final crown is made, the tooth is protected with a temporary crown.",
          },
          {
            title: "Fitting",
            detail:
              "The crown is tried in, adjusted to the bite if needed and permanently fixed.",
          },
        ],
        goodToKnow: [
          "A zirconia crown contains no metal.",
          "The shade is chosen to match the neighbouring teeth.",
          "Until the crown is ready, the tooth is protected with a temporary crown.",
          "The type of crown is chosen at the check-up, by where the tooth is and the bite.",
          "A crown is cared for like a natural tooth.",
        ],
        pricesTitle: "Crown prices",
        pricesLead: "Prices are per tooth, by material.",
        relatedLead:
          "Crowns are part of prosthetics. They are often fitted after root canal treatment in endodontics.",
        ctaTitle: "Do you need a crown?",
        ctaBody:
          "Come in for a check-up: we look at the tooth, explain which crowns are possible and what each one costs.",
        schemaDescription:
          "A custom-made, metal-free zirconia crown that covers a damaged or root-canal-treated tooth.",
        alternateName: ["Zirconia crown", "Zirconium crown", "Kurora zirkoni", "Zirkonkrone"],
        bodyLocation: "Tooth",
      },
      de: {
        metaTitle: "Zirkonkronen in Prishtina",
        metaDescription:
          "Zirkonkronen bei Azalea Dent in Prishtina: wann eine Krone nötig ist, wie sie Schritt für Schritt entsteht, wie sich die Arten unterscheiden und die Preise laut Preisliste der Praxis.",
        title: "Zirkonkronen",
        lead: "Eine Zirkonkrone ist eine metallfreie Krone, die einen beschädigten oder wurzelbehandelten Zahn überdeckt. Sie wird individuell angefertigt, und ihre Farbe wird passend zu den Nachbarzähnen gewählt.",
        whatTitle: "Was eine Zirkonkrone ist",
        what: [
          "Eine Krone ist eine Kappe, die auf einen beschädigten, abgebrochenen oder wurzelbehandelten Zahn gesetzt wird, wenn eine Füllung nicht mehr ausreicht. Zirkon ist eine feste, metallfreie Keramik. Die Krone hat deshalb keinen Metallkern, der sich als dunkler Rand am Zahnfleisch zeigen könnte.",
          "Die Praxis fertigt verschiedene Kronen an. Eine Vollzirkonkrone besteht vollständig aus Zirkon. Zirkon- und E.max-Kronen sind ebenfalls metallfrei, eine Metallkeramikkrone hat dagegen einen Metallkern. Welche am besten passt, hängt von der Lage des Zahns, dem Biss und dem gewünschten Aussehen ab und wird bei der Kontrolle entschieden.",
        ],
        whenTitle: "Wann eine Krone nötig ist",
        when: [
          "Wenn ein Zahn so stark abgebrochen oder beschädigt ist, dass eine Füllung nicht ausreicht.",
          "Nach einer Wurzelbehandlung, wenn der Zahn geschützt werden muss.",
          "Auf einem Implantat, um den sichtbaren Teil des Zahns zu ersetzen.",
          "Wenn eine alte Krone ersetzt werden muss.",
        ],
        stages: [
          {
            title: "Vorbereitung",
            detail: "Der Zahn wird sorgfältig beschliffen, damit die Krone Platz findet.",
          },
          {
            title: "Abdruck",
            detail: "Ein Abdruck wird genommen und die Farbe der Krone bestimmt.",
          },
          {
            title: "Provisorische Krone",
            detail:
              "Bis die endgültige Krone fertig ist, schützt eine provisorische Krone den Zahn.",
          },
          {
            title: "Befestigung",
            detail:
              "Die Krone wird anprobiert, bei Bedarf an den Biss angepasst und endgültig befestigt.",
          },
        ],
        goodToKnow: [
          "Eine Zirkonkrone enthält kein Metall.",
          "Die Farbe wird passend zu den Nachbarzähnen gewählt.",
          "Bis die Krone fertig ist, schützt eine provisorische Krone den Zahn.",
          "Die Art der Krone wird bei der Kontrolle gewählt, nach Lage des Zahns und Biss.",
          "Eine Krone wird gepflegt wie ein natürlicher Zahn.",
        ],
        pricesTitle: "Preise für Kronen",
        pricesLead: "Die Preise gelten pro Zahn, je nach Material.",
        relatedLead:
          "Kronen gehören zur Prothetik. Oft werden sie nach einer Wurzelbehandlung in der Endodontie gesetzt.",
        ctaTitle: "Sie brauchen eine Krone?",
        ctaBody:
          "Kommen Sie zu einer Kontrolle: Wir sehen uns den Zahn an und erklären Ihnen, welche Kronen möglich sind und was jede kostet.",
        schemaDescription:
          "Eine individuell angefertigte, metallfreie Zirkonkrone, die einen beschädigten oder wurzelbehandelten Zahn überdeckt.",
        alternateName: ["Zirkonkrone", "Vollzirkonkrone", "Zirconia crown", "Kurora zirkoni"],
        bodyLocation: "Zahn",
      },
    },
  },

  {
    route: "/mjekimi-i-kanalit",
    parent: "endodonci",
    related: ["endodonci", "protetike"],
    priceNames: [
      "Trajtim endodontik (një kanal)",
      "Trajtim endodontik (dy kanale)",
      "Trajtim endodontik (tre kanale)",
      "Ritrajtimi endodontik",
      "Shërimi i parodontitit periapikal",
      "Vendosja e fiber post",
    ],
    photo: "operatoryOak",
    label: { sq: "Mjekimi i kanalit", en: "Root canal treatment", de: "Wurzelbehandlung" },
    copy: {
      sq: {
        metaTitle: "Mjekimi i kanalit të dhëmbit në Prishtinë",
        metaDescription:
          "Mjekimi i kanalit (trajtimi endodontik) te Azalea Dent në Prishtinë: kur nevojitet, si zhvillohet hap pas hapi, sa seanca zgjat dhe çmimet sipas numrit të kanaleve.",
        title: "Mjekimi i kanalit",
        lead: "Kur infeksioni arrin nervin e dhëmbit, mjekimi i kanalit është mënyra për ta ruajtur dhëmbin në vend të heqjes. Nervi i infektuar hiqet, kanalet pastrohen, dezinfektohen dhe mbyllen.",
        whatTitle: "Çfarë është mjekimi i kanalit",
        what: [
          "Brenda çdo dhëmbi ka një ose më shumë kanale ku ndodhen nervi dhe enët e gjakut. Kur kariesi i thellë, një plasaritje ose një goditje e infekton këtë pjesë, dhëmbi mund të dhembë, të reagojë ndaj të nxehtit dhe të ftohtit, ose infeksioni mund të përhapet në kockën rreth rrënjës.",
          "Me mjekimin e kanalit, që quhet edhe trajtim endodontik, pjesa e infektuar hiqet, kanalet pastrohen dhe dezinfektohen, pastaj mbushen dhe mbyllen hermetikisht. Sipas dhëmbit mund të jenë një deri në tre kanale, dhe mund të nevojitet më shumë se një seancë.",
        ],
        whenTitle: "Kur nevojitet mjekimi i kanalit",
        when: [
          "Kur dhëmbi dhemb vetvetiu, ose dhimbja ju zgjon natën.",
          "Kur dhimbja nga i nxehti ose i ftohti vazhdon edhe pasi largohet ushqimi ose pija.",
          "Kur mishi rreth dhëmbit është i ënjtur.",
          "Kur radiografia tregon infeksion në majë të rrënjës.",
          "Kur një mjekim i vjetër i kanalit duhet përsëritur.",
        ],
        stages: [
          {
            title: "Diagnoza",
            detail:
              "Ekzaminim dhe radiografi për të përcaktuar shtrirjen e infeksionit dhe numrin e kanaleve.",
          },
          {
            title: "Anestezia",
            detail: "Dhëmbi mpihet me anestezi lokale, që trajtimi të mos dhembë.",
          },
          {
            title: "Pastrimi i kanaleve",
            detail:
              "Nervi i infektuar hiqet, dhe kanalet pastrohen, formësohen e dezinfektohen.",
          },
          {
            title: "Mbyllja",
            detail: "Kanalet mbushen dhe mbyllen hermetikisht.",
          },
          {
            title: "Restaurimi",
            detail:
              "Dhëmbi mbyllet me mbushje, dhe kur duhet mbrohet me kurorë.",
          },
        ],
        goodToKnow: [
          "Qëllimi është ta ruajë dhëmbin në vend të heqjes.",
          "Sipas dhëmbit mund të jenë një deri në tre kanale.",
          "Mund të nevojitet më shumë se një seancë.",
          "Pas trajtimit, dhëmbi shpesh mbrohet me kurorë.",
          "Një mjekim i vjetër i kanalit mund të ritrajtohet.",
        ],
        pricesTitle: "Çmimet e mjekimit të kanalit",
        pricesLead:
          "Çmimi varet nga numri i kanaleve të dhëmbit. Mbushja ose kurora që e mbyll dhëmbin pas trajtimit çmohet veçmas.",
        relatedLead:
          "Mjekimi i kanalit është pjesë e endodoncisë. Kurora që e mbron dhëmbin pas tij është pjesë e protetikës.",
        ctaTitle: "Ju dhemb një dhëmb?",
        ctaBody:
          "Na telefononi ose caktoni një takim: e kontrollojmë dhëmbin, ju themi nëse ka nevojë për mjekim të kanalit dhe sa seanca nevojiten.",
        schemaDescription:
          "Trajtim endodontik që heq nervin e infektuar, pastron dhe dezinfekton kanalet e rrënjës dhe i mbyll, për ta ruajtur dhëmbin.",
        alternateName: ["Trajtim endodontik", "Mjekimi i kanalit të rrënjës", "Root canal treatment", "Wurzelbehandlung"],
        bodyLocation: "Kanali i rrënjës së dhëmbit",
      },
      en: {
        metaTitle: "Root Canal Treatment in Prishtina",
        metaDescription:
          "Root canal treatment at Azalea Dent in Prishtina: when it is needed, how it is done step by step, how many sessions it takes and the prices by number of canals.",
        title: "Root canal treatment",
        lead: "When infection reaches the nerve of a tooth, root canal treatment is the way to save the tooth instead of removing it. The infected nerve is removed and the canals are cleaned, disinfected and sealed.",
        whatTitle: "What root canal treatment is",
        what: [
          "Inside every tooth there are one or more canals that hold the nerve and blood vessels. When deep decay, a crack or a knock infects this part, the tooth may ache, react to hot and cold, or the infection may spread into the bone around the root.",
          "In root canal treatment, also called endodontic treatment, the infected tissue is removed, the canals are cleaned and disinfected, then filled and sealed. Depending on the tooth there may be one to three canals, and more than one session may be needed.",
        ],
        whenTitle: "When root canal treatment is needed",
        when: [
          "When the tooth aches on its own, or the pain wakes you at night.",
          "When pain from hot or cold lingers after the food or drink is gone.",
          "When the gum around the tooth is swollen.",
          "When an X-ray shows infection at the tip of the root.",
          "When an old root canal treatment needs redoing.",
        ],
        stages: [
          {
            title: "Diagnosis",
            detail:
              "An examination and X-ray to establish how far the infection reaches and how many canals there are.",
          },
          {
            title: "Anaesthesia",
            detail: "The tooth is numbed with local anaesthetic, so the treatment does not hurt.",
          },
          {
            title: "Cleaning the canals",
            detail:
              "The infected nerve is removed, and the canals are cleaned, shaped and disinfected.",
          },
          {
            title: "Sealing",
            detail: "The canals are filled and hermetically sealed.",
          },
          {
            title: "Restoration",
            detail:
              "The tooth is closed with a filling and, when needed, protected with a crown.",
          },
        ],
        goodToKnow: [
          "The aim is to keep the tooth rather than remove it.",
          "Depending on the tooth there may be one to three canals.",
          "More than one session may be needed.",
          "After treatment, the tooth is often protected with a crown.",
          "An old root canal treatment can be redone.",
        ],
        pricesTitle: "Root canal treatment prices",
        pricesLead:
          "The price depends on how many canals the tooth has. The filling or crown that closes the tooth afterwards is priced separately.",
        relatedLead:
          "Root canal treatment is part of endodontics. The crown that protects the tooth afterwards is part of prosthetics.",
        ctaTitle: "Do you have toothache?",
        ctaBody:
          "Call us or book an appointment: we check the tooth, tell you whether it needs root canal treatment and how many sessions it will take.",
        schemaDescription:
          "Endodontic treatment that removes the infected nerve, cleans, disinfects and seals the root canals, to keep the tooth.",
        alternateName: ["Endodontic treatment", "Root canal", "Mjekimi i kanalit", "Wurzelbehandlung"],
        bodyLocation: "Root canal of the tooth",
      },
      de: {
        metaTitle: "Wurzelbehandlung in Prishtina",
        metaDescription:
          "Wurzelbehandlung bei Azalea Dent in Prishtina: wann sie nötig ist, wie sie Schritt für Schritt abläuft, wie viele Sitzungen sie dauert und die Preise nach Anzahl der Kanäle.",
        title: "Wurzelbehandlung",
        lead: "Wenn eine Entzündung den Zahnnerv erreicht, ist die Wurzelbehandlung der Weg, den Zahn zu erhalten, statt ihn zu ziehen. Der entzündete Nerv wird entfernt, die Kanäle werden gereinigt, desinfiziert und verschlossen.",
        whatTitle: "Was eine Wurzelbehandlung ist",
        what: [
          "In jedem Zahn gibt es einen oder mehrere Kanäle, in denen Nerv und Blutgefäße liegen. Wenn tiefe Karies, ein Riss oder ein Schlag diesen Bereich entzündet, kann der Zahn schmerzen, auf Heißes und Kaltes reagieren, oder die Entzündung kann sich auf den Knochen um die Wurzel ausbreiten.",
          "Bei der Wurzelbehandlung, auch endodontische Behandlung genannt, wird das entzündete Gewebe entfernt, die Kanäle werden gereinigt und desinfiziert, dann gefüllt und dicht verschlossen. Je nach Zahn können es ein bis drei Kanäle sein, und es kann mehr als eine Sitzung nötig sein.",
        ],
        whenTitle: "Wann eine Wurzelbehandlung nötig ist",
        when: [
          "Wenn der Zahn von selbst schmerzt oder der Schmerz Sie nachts weckt.",
          "Wenn der Schmerz durch Heißes oder Kaltes anhält, nachdem Speise oder Getränk weg sind.",
          "Wenn das Zahnfleisch um den Zahn geschwollen ist.",
          "Wenn das Röntgenbild eine Entzündung an der Wurzelspitze zeigt.",
          "Wenn eine alte Wurzelbehandlung wiederholt werden muss.",
        ],
        stages: [
          {
            title: "Diagnose",
            detail:
              "Untersuchung und Röntgenbild, um das Ausmaß der Entzündung und die Anzahl der Kanäle festzustellen.",
          },
          {
            title: "Betäubung",
            detail: "Der Zahn wird örtlich betäubt, damit die Behandlung nicht schmerzt.",
          },
          {
            title: "Reinigung der Kanäle",
            detail:
              "Der entzündete Nerv wird entfernt, die Kanäle werden gereinigt, aufbereitet und desinfiziert.",
          },
          {
            title: "Verschluss",
            detail: "Die Kanäle werden gefüllt und dicht verschlossen.",
          },
          {
            title: "Versorgung",
            detail:
              "Der Zahn wird mit einer Füllung verschlossen und bei Bedarf mit einer Krone geschützt.",
          },
        ],
        goodToKnow: [
          "Ziel ist es, den Zahn zu erhalten, statt ihn zu ziehen.",
          "Je nach Zahn können es ein bis drei Kanäle sein.",
          "Es kann mehr als eine Sitzung nötig sein.",
          "Nach der Behandlung wird der Zahn oft mit einer Krone geschützt.",
          "Eine alte Wurzelbehandlung kann wiederholt werden.",
        ],
        pricesTitle: "Preise für die Wurzelbehandlung",
        pricesLead:
          "Der Preis hängt von der Anzahl der Kanäle des Zahns ab. Die Füllung oder Krone, die den Zahn danach verschließt, wird gesondert berechnet.",
        relatedLead:
          "Die Wurzelbehandlung gehört zur Endodontie. Die Krone, die den Zahn danach schützt, gehört zur Prothetik.",
        ctaTitle: "Sie haben Zahnschmerzen?",
        ctaBody:
          "Rufen Sie an oder buchen Sie einen Termin: Wir untersuchen den Zahn und sagen Ihnen, ob eine Wurzelbehandlung nötig ist und wie viele Sitzungen sie dauert.",
        schemaDescription:
          "Endodontische Behandlung, die den entzündeten Nerv entfernt, die Wurzelkanäle reinigt, desinfiziert und verschließt, um den Zahn zu erhalten.",
        alternateName: ["Endodontische Behandlung", "Wurzelkanalbehandlung", "Root canal treatment", "Mjekimi i kanalit"],
        bodyLocation: "Wurzelkanal des Zahns",
      },
    },
  },

  {
    route: "/dentist-per-femije",
    parent: "pedodonci",
    related: ["pedodonci", "stomatologji-e-pergjithshme"],
    priceNames: [
      "Kontrollë stomatologjike",
      "Mbushje kompozit në dhëmbët e qumështit",
      "Nxjerrja e dhëmbit të qumështit",
      "Fluorizimi",
      "Vulosja e fisurave",
    ],
    photo: "reception",
    label: { sq: "Dentist për fëmijë", en: "Children's dentist", de: "Kinderzahnarzt" },
    copy: {
      sq: {
        metaTitle: "Dentist për fëmijë në Prishtinë",
        metaDescription:
          "Dentist për fëmijë te Azalea Dent në Prishtinë: vizita e parë pa nxitim, trajtimi i dhëmbëve të qumështit, fluorizimi dhe vulosja e fisurave, me çmimet e klinikës.",
        title: "Dentist për fëmijë",
        lead: "Trajtimi i dhëmbëve të qumështit, pa nxitim, që fëmija të mos ketë frikë nga vizita e radhës. Vizita e parë nis me njohjen e dhomës dhe të pajisjeve, dhe puna fillon vetëm kur fëmija ndihet i qetë.",
        whatTitle: "Pse kanë rëndësi dhëmbët e qumështit",
        what: [
          "Dhëmbët e qumështit mbajnë vendin për dhëmbët e përhershëm dhe ndikojnë në përtypje e në të folur. Kariesi tek ata trajtohet me mbushje kompozite, njësoj si tek të rriturit, dhe kur një dhëmb qumështi nuk mund të ruhet, ai hiqet.",
          "Një përvojë e mirë në karrigen e dentistit e bën më të lehtë çdo vizitë të ardhshme. Prandaj çdo hap i shpjegohet edhe fëmijës, dhe prindi merr udhëzime praktike për kujdesin në shtëpi. Krahas trajtimit, fluorizimi dhe vulosja e fisurave i mbrojnë dhëmbët nga kariesi.",
        ],
        whenTitle: "Kur ta sillni fëmijën",
        when: [
          "Për vizitën e parë, sapo të kenë dalë dhëmbët e parë.",
          "Për kontrolle të rregullta, edhe kur nuk ka dhimbje.",
          "Kur shihni njolla të errëta ose vrima në dhëmbë.",
          "Kur fëmija ankohet për dhimbje gjatë ngrënies.",
          "Kur dhëmbi i përhershëm po del dhe ai i qumështit ende nuk ka rënë.",
        ],
        stages: [
          {
            title: "Njohja",
            detail: "Fëmija shikon dhomën dhe pajisjet përpara se të preket ndonjë dhëmb.",
          },
          {
            title: "Ekzaminimi",
            detail: "Kontrollohen dhëmbët e qumështit dhe ata të përhershëm që kanë dalë.",
          },
          {
            title: "Trajtimi",
            detail:
              "Mbushje ose nxjerrje, sipas gjendjes së dhëmbit, me hapa të shpjeguar edhe fëmijës.",
          },
          {
            title: "Kontrolli",
            detail: "Një takim kontrolli dhe udhëzime praktike për prindin.",
          },
        ],
        goodToKnow: [
          "Vizita e parë bëhet pa nxitim.",
          "Çdo hap i shpjegohet edhe fëmijës.",
          "Kariesi në dhëmbët e qumështit trajtohet me mbushje kompozite.",
          "Fluorizimi dhe vulosja e fisurave ndihmojnë në parandalimin e kariesit.",
          "Prindi merr udhëzime praktike për kujdesin në shtëpi.",
        ],
        pricesTitle: "Çmimet për fëmijë",
        pricesLead: "Sipas listës së klinikës.",
        relatedLead:
          "Trajtimi i dhëmbëve të qumështit është pjesë e pedodoncisë, ndërsa fluorizimi dhe vulosja e fisurave janë pjesë e stomatologjisë së përgjithshme.",
        ctaTitle: "Po planifikoni vizitën e parë të fëmijës?",
        ctaBody:
          "Caktoni një takim. E nisim me njohjen e klinikës, që fëmija të ndihet i qetë që në vizitën e parë.",
        schemaDescription:
          "Kujdes dentar për fëmijë: vizita e parë pa nxitim, mbushje dhe nxjerrje të dhëmbëve të qumështit, fluorizim dhe vulosje të fisurave.",
        alternateName: ["Pedodonci", "Stomatolog për fëmijë", "Children's dentist", "Kinderzahnarzt"],
        bodyLocation: "Dhëmbët e qumështit",
      },
      en: {
        metaTitle: "Children's Dentist in Prishtina",
        metaDescription:
          "A children's dentist at Azalea Dent in Prishtina: an unhurried first visit, treatment of milk teeth, fluoride and fissure sealing, with the clinic's prices.",
        title: "Children's dentist",
        lead: "Treatment of milk teeth, without rushing, so a child is not afraid of the next visit. The first visit starts by getting to know the room and the equipment, and work begins only once the child feels calm.",
        whatTitle: "Why milk teeth matter",
        what: [
          "Milk teeth hold the space for the permanent teeth and affect chewing and speech. Decay in them is treated with composite fillings, just as in adults, and when a milk tooth cannot be saved, it is removed.",
          "A good experience in the dentist's chair makes every later visit easier. That is why each step is explained to the child too, and the parent receives practical guidance for care at home. Alongside treatment, fluoride and fissure sealing protect the teeth against decay.",
        ],
        whenTitle: "When to bring your child",
        when: [
          "For the first visit, as soon as the first teeth have come through.",
          "For regular check-ups, even when nothing hurts.",
          "When you see dark spots or holes in the teeth.",
          "When the child complains of pain while eating.",
          "When a permanent tooth is coming through and the milk tooth has not yet fallen out.",
        ],
        stages: [
          {
            title: "Getting acquainted",
            detail: "The child looks at the room and equipment before any tooth is touched.",
          },
          {
            title: "Examination",
            detail: "The milk teeth and any permanent teeth that have come through are checked.",
          },
          {
            title: "Treatment",
            detail:
              "A filling or an extraction, depending on the tooth, with each step explained to the child too.",
          },
          {
            title: "Follow-up",
            detail: "A follow-up appointment and practical guidance for the parent.",
          },
        ],
        goodToKnow: [
          "The first visit is never rushed.",
          "Each step is explained to the child too.",
          "Decay in milk teeth is treated with composite fillings.",
          "Fluoride and fissure sealing help prevent decay.",
          "The parent receives practical guidance for care at home.",
        ],
        pricesTitle: "Prices for children",
        pricesLead: "From the clinic's price list.",
        relatedLead:
          "Treatment of milk teeth is part of paediatric dentistry, while fluoride and fissure sealing are part of general dentistry.",
        ctaTitle: "Planning your child's first visit?",
        ctaBody:
          "Book an appointment. We start by getting to know the clinic, so your child feels calm from the very first visit.",
        schemaDescription:
          "Dental care for children: an unhurried first visit, fillings and extractions of milk teeth, fluoride and fissure sealing.",
        alternateName: ["Paediatric dentistry", "Pediatric dentist", "Dentist për fëmijë", "Kinderzahnarzt"],
        bodyLocation: "Milk teeth",
      },
      de: {
        metaTitle: "Kinderzahnarzt in Prishtina",
        metaDescription:
          "Kinderzahnarzt bei Azalea Dent in Prishtina: ein erster Besuch ohne Eile, Behandlung der Milchzähne, Fluoridierung und Fissurenversiegelung, mit den Preisen der Praxis.",
        title: "Kinderzahnarzt",
        lead: "Die Behandlung der Milchzähne, ohne Eile, damit ein Kind keine Angst vor dem nächsten Besuch hat. Der erste Besuch beginnt mit dem Kennenlernen von Raum und Geräten, und die Behandlung beginnt erst, wenn sich das Kind ruhig fühlt.",
        whatTitle: "Warum Milchzähne wichtig sind",
        what: [
          "Milchzähne halten den Platz für die bleibenden Zähne frei und beeinflussen Kauen und Sprechen. Karies an ihnen wird mit Kompositfüllungen behandelt, genau wie bei Erwachsenen, und wenn ein Milchzahn nicht zu erhalten ist, wird er entfernt.",
          "Eine gute Erfahrung auf dem Behandlungsstuhl macht jeden späteren Besuch leichter. Deshalb wird jeder Schritt auch dem Kind erklärt, und die Eltern erhalten praktische Hinweise für die Pflege zu Hause. Neben der Behandlung schützen Fluoridierung und Fissurenversiegelung die Zähne vor Karies.",
        ],
        whenTitle: "Wann Sie Ihr Kind bringen sollten",
        when: [
          "Zum ersten Besuch, sobald die ersten Zähne durchgebrochen sind.",
          "Zu regelmäßigen Kontrollen, auch wenn nichts wehtut.",
          "Wenn Sie dunkle Flecken oder Löcher in den Zähnen sehen.",
          "Wenn das Kind beim Essen über Schmerzen klagt.",
          "Wenn ein bleibender Zahn durchbricht und der Milchzahn noch nicht ausgefallen ist.",
        ],
        stages: [
          {
            title: "Kennenlernen",
            detail: "Das Kind sieht sich Raum und Geräte an, bevor ein Zahn berührt wird.",
          },
          {
            title: "Untersuchung",
            detail: "Die Milchzähne und die bereits durchgebrochenen bleibenden Zähne werden kontrolliert.",
          },
          {
            title: "Behandlung",
            detail:
              "Eine Füllung oder eine Entfernung, je nach Zahn, mit Schritten, die auch dem Kind erklärt werden.",
          },
          {
            title: "Kontrolle",
            detail: "Ein Kontrolltermin und praktische Hinweise für die Eltern.",
          },
        ],
        goodToKnow: [
          "Der erste Besuch erfolgt ohne Eile.",
          "Jeder Schritt wird auch dem Kind erklärt.",
          "Karies an Milchzähnen wird mit Kompositfüllungen behandelt.",
          "Fluoridierung und Fissurenversiegelung helfen, Karies vorzubeugen.",
          "Die Eltern erhalten praktische Hinweise für die Pflege zu Hause.",
        ],
        pricesTitle: "Preise für Kinder",
        pricesLead: "Laut Preisliste der Praxis.",
        relatedLead:
          "Die Behandlung der Milchzähne gehört zur Kinderzahnheilkunde, Fluoridierung und Fissurenversiegelung zur allgemeinen Zahnmedizin.",
        ctaTitle: "Sie planen den ersten Besuch Ihres Kindes?",
        ctaBody:
          "Buchen Sie einen Termin. Wir beginnen mit dem Kennenlernen der Praxis, damit sich Ihr Kind schon beim ersten Besuch ruhig fühlt.",
        schemaDescription:
          "Zahnmedizinische Versorgung für Kinder: ein erster Besuch ohne Eile, Füllungen und Entfernung von Milchzähnen, Fluoridierung und Fissurenversiegelung.",
        alternateName: ["Kinderzahnheilkunde", "Zahnarzt für Kinder", "Children's dentist", "Dentist për fëmijë"],
        bodyLocation: "Milchzähne",
      },
    },
  },
];

/** The hand-built implants page, linked from its area the same way. */
export const implantsLink = {
  route: "/implante-dentare",
  parent: "kirurgji-orale",
  label: { sq: "Implante dentare", en: "Dental implants", de: "Zahnimplantate" } as Localised,
};

export function getLandingPage(route: string): LandingPage | undefined {
  return landingPages.find((page) => page.route === route);
}

/** Every landing page that belongs to an area of treatment, for its links. */
export function landingLinksFor(serviceSlug: string): { route: string; label: Localised }[] {
  return [implantsLink, ...landingPages]
    .filter((page) => page.parent === serviceSlug)
    .map(({ route, label }) => ({ route, label }));
}
