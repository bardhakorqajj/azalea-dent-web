import type { StaticImageData } from "next/image";

import facadeNight from "@/assets/images/facade-night.jpg";
import glassDetail from "@/assets/images/glass-detail.jpg";
import operatoryDaylight from "@/assets/images/operatory-daylight.jpg";
import operatoryOak from "@/assets/images/operatory-oak.jpg";
import reception from "@/assets/images/reception.jpg";
import streetSign from "@/assets/images/street-sign.jpg";
import work01 from "@/assets/images/work-01.jpg";
import work02 from "@/assets/images/work-02.jpg";
import work03 from "@/assets/images/work-03.jpg";
import work04 from "@/assets/images/work-04.jpg";
import work05 from "@/assets/images/work-05.jpg";
import work06 from "@/assets/images/work-06.jpg";
import work07 from "@/assets/images/work-07.jpg";
import work08 from "@/assets/images/work-08.jpg";
import work09 from "@/assets/images/work-09.jpg";
import work10 from "@/assets/images/work-10.jpg";
import work11 from "@/assets/images/work-11.jpg";
import work12 from "@/assets/images/work-12.jpg";
import work13 from "@/assets/images/work-13.jpg";
import work14 from "@/assets/images/work-14.jpg";
import work15 from "@/assets/images/work-15.jpg";
import work16 from "@/assets/images/work-16.jpg";
import work17 from "@/assets/images/work-17.jpg";

import type { Localised } from "./services";

/**
 * Where a gallery photograph's pixels come from.
 *
 * Either an import — the clinic's own photography, bundled at build time with
 * blur data and known dimensions — or a file the clinic uploaded through the
 * dashboard, which has neither and is addressed by URL. The gallery renders
 * `placeholder="blur"` only for the first kind, because there is no blur data
 * to give for a file that did not exist when the site was built.
 */
export type PhotoSource =
  | StaticImageData
  | { url: string; width: number; height: number };

/** Whether a source is a build-time import, and so has blur data. */
export function isImportedPhoto(source: PhotoSource): source is StaticImageData {
  return typeof (source as StaticImageData).src === "string";
}

export type Photo = {
  src: PhotoSource;
  /** Alt text describes what is actually in the frame, in both languages. */
  alt: Localised;
  /** Short editorial caption used in the gallery. */
  caption: Localised;
  /**
   * `object-position` for this photo, so crops stay well framed at every
   * aspect ratio instead of cutting through the subject.
   */
  focus?: string;
};

/**
 * The clinic's own photography. These are the real rooms — no stock imagery is
 * used anywhere on the site.
 */
export const photos = {
  facadeNight: {
    src: facadeNight,
    alt: {
      sq: "Hyrja e klinikës Azalea Dent në mbrëmje, me tabelën e ndriçuar dhe logon në formë lulëzimi azalea.",
      en: "The entrance to Azalea Dent in the evening, with the illuminated sign and the azalea flower logo.",
      de: "Der Eingang von Azalea Dent am Abend, mit dem beleuchteten Schild und dem Logo in Form einer Azaleenblüte.",
    },
    caption: {
      sq: "Hyrja e klinikës",
      en: "The clinic entrance",
      de: "Der Eingang der Praxis",
    },
    focus: "center 45%",
  },
  reception: {
    src: reception,
    alt: {
      sq: "Zona e pritjes e klinikës, me karrige, tavolinë prej druri dhe recepsion përballë dritareve nga dyshemeja në tavan.",
      en: "The clinic waiting area, with seating, a wooden table and the reception desk in front of floor-to-ceiling windows.",
      de: "Der Wartebereich der Praxis, mit Sitzplätzen, einem Holztisch und dem Empfang vor raumhohen Fenstern.",
    },
    caption: {
      sq: "Zona e pritjes",
      en: "The waiting area",
      de: "Der Wartebereich",
    },
    focus: "center 55%",
  },
  operatoryOak: {
    src: operatoryOak,
    alt: {
      sq: "Dhoma e trajtimit me karrige dentare, monitor dhe mobilie në ngjyrë antracit me sipërfaqe druri.",
      en: "A treatment room with a dental chair, monitor and charcoal cabinetry with a wooden worktop.",
      de: "Ein Behandlungsraum mit Behandlungsstuhl, Monitor und anthrazitfarbenen Schränken mit Holzarbeitsplatte.",
    },
    caption: {
      sq: "Dhoma e trajtimit",
      en: "The treatment room",
      de: "Der Behandlungsraum",
    },
    focus: "center 62%",
  },
  operatoryDaylight: {
    src: operatoryDaylight,
    alt: {
      sq: "Karrige dentare e gatshme pranë dritares së madhe, me dritë natyrale në dhomën e trajtimit.",
      en: "A prepared dental chair beside the large window, with natural light in the treatment room.",
      de: "Ein vorbereiteter Behandlungsstuhl am großen Fenster, mit Tageslicht im Behandlungsraum.",
    },
    caption: {
      sq: "Njësia dentare",
      en: "The dental unit",
      de: "Die Behandlungseinheit",
    },
    focus: "center center",
  },
  streetSign: {
    src: streetSign,
    alt: {
      sq: "Tabela e ndriçuar e Azalea Dent mbi rrugë në mbrëmje, me logon e azaleas, emrin e klinikës dhe numrin e telefonit, para qiellit në perëndim.",
      en: "The illuminated Azalea Dent sign above the street in the evening, with the azalea logo, the clinic name and the phone number, against the sunset sky.",
      de: "Das beleuchtete Schild von Azalea Dent über der Straße am Abend, mit dem Azaleen-Logo, dem Namen der Praxis und der Telefonnummer vor dem Abendhimmel.",
    },
    caption: {
      sq: "Tabela e klinikës",
      en: "The clinic sign",
      de: "Das Schild der Praxis",
    },
    /* Portrait frame: holds the whole sign, logo included, in the gallery's
       landscape crop while keeping some of the sunset behind it. */
    focus: "center 10%",
  },
  glassDetail: {
    src: glassDetail,
    alt: {
      sq: "Ndarja prej xhami me logon e gdhendur të lules azalea, që të çon drejt dhomës së trajtimit.",
      en: "The glass partition with the etched azalea logo, leading through to a treatment room.",
      de: "Die Glaswand mit dem eingravierten Azaleen-Logo, die in einen Behandlungsraum führt.",
    },
    caption: {
      sq: "Dhoma e punës",
      en: "The work room",
      de: "Der Arbeitsraum",
    },
    focus: "center center",
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

/**
 * Gallery order — arranged as a sequence rather than a plain grid: the sign
 * from the street, arrival, waiting, the corridor, then the treatment room.
 */
/**
 * Treatment photographs — the clinic's own cases, shown under "Puna jonë".
 *
 * Empty until real ones are added, and the section stays hidden while it is:
 * an empty gallery is worse than no gallery. Add them the same way as the
 * photographs above — a static import from `@/assets/images`, alt text in
 * both languages, and a caption. Every case needs the patient's permission
 * before it goes online.
 */
export const workPhotos: Photo[] = [
  {
    src: work01,
    alt: {
      sq: "Para dhe pas: dhëmbët e përparmë të sipërm, fillimisht të konsumuar dhe të parregullt, pastaj të njëtrajtshëm dhe të bardhë.",
      en: "Before and after: the upper front teeth, first worn and uneven, then even and white.",
      de: "Vorher und nachher: die oberen Frontzähne, zuerst abgenutzt und ungleichmäßig, dann ebenmäßig und weiß.",
    },
    caption: {
      sq: "Dhëmbët e përparmë, para dhe pas",
      en: "The front teeth, before and after",
      de: "Die Frontzähne, vorher und nachher",
    },
  },
  {
    src: work02,
    alt: {
      sq: "Para dhe pas: dhëmbë të thyer dhe të zbrazëta në harkun e sipërm, pastaj një rresht i plotë dhëmbësh të rregullt.",
      en: "Before and after: broken teeth and gaps in the upper arch, then a complete, even row of teeth.",
      de: "Vorher und nachher: abgebrochene Zähne und Lücken im Oberkiefer, dann eine vollständige, ebenmäßige Zahnreihe.",
    },
    caption: {
      sq: "Harku i sipërm, para dhe pas",
      en: "The upper arch, before and after",
      de: "Der Oberkiefer, vorher und nachher",
    },
  },
  {
    src: work03,
    alt: {
      sq: "Para dhe pas: dhëmbë të dëmtuar rëndë me mbushje të vjetra dhe gurëz, pastaj dhëmbë të rregullt e të bardhë.",
      en: "Before and after: heavily damaged teeth with old fillings and tartar, then even, white teeth.",
      de: "Vorher und nachher: stark beschädigte Zähne mit alten Füllungen und Zahnstein, dann ebenmäßige, weiße Zähne.",
    },
    caption: {
      sq: "Dhëmbë të dëmtuar, para dhe pas",
      en: "Damaged teeth, before and after",
      de: "Beschädigte Zähne, vorher und nachher",
    },
  },
  {
    src: work04,
    alt: {
      sq: "Pamje e afërt anësore e punës së përfunduar, me sipërfaqe të lëmuara dhe formë natyrale.",
      en: "A close side view of the finished work, with smooth surfaces and a natural shape.",
      de: "Eine nahe Seitenansicht der fertigen Arbeit, mit glatten Oberflächen und natürlicher Form.",
    },
    caption: {
      sq: "Detaj i punës së përfunduar",
      en: "A detail of the finished work",
      de: "Ein Detail der fertigen Arbeit",
    },
  },
  {
    src: work05,
    alt: {
      sq: "Para dhe pas: buzëqeshja dhe pamja brenda gojës, para dhe pas trajtimit.",
      en: "Before and after: the smile and the intraoral view, before and after treatment.",
      de: "Vorher und nachher: das Lächeln und die Ansicht im Mund, vor und nach der Behandlung.",
    },
    caption: {
      sq: "Buzëqeshja, para dhe pas",
      en: "The smile, before and after",
      de: "Das Lächeln, vorher und nachher",
    },
  },
  {
    src: work06,
    alt: {
      sq: "Para dhe pas: dhëmbët e sipërm të përparmë, fillimisht të çngjyrosur dhe të pabarabartë, pastaj të njëtrajtshëm.",
      en: "Before and after: the upper front teeth, first discoloured and uneven, then uniform.",
      de: "Vorher und nachher: die oberen Frontzähne, zuerst verfärbt und ungleichmäßig, dann einheitlich.",
    },
    caption: {
      sq: "Dhëmbët e sipërm, para dhe pas",
      en: "The upper teeth, before and after",
      de: "Die oberen Zähne, vorher und nachher",
    },
  },
  {
    src: work07,
    alt: {
      sq: "Para dhe pas, nga afër dhe anash: sipërfaqja e dhëmbëve fillimisht me njolla, pastaj e pastër dhe e lëmuar.",
      en: "Before and after, close up from the side: the tooth surface first stained, then clean and smooth.",
      de: "Vorher und nachher, nah von der Seite: die Zahnoberfläche zuerst verfärbt, dann sauber und glatt.",
    },
    caption: {
      sq: "Pamje anësore, para dhe pas",
      en: "Side view, before and after",
      de: "Seitenansicht, vorher und nachher",
    },
  },
  {
    src: work08,
    alt: {
      sq: "Para dhe pas: dhëmbët e përparmë me ngjyrë të verdhë dhe skaje të parregullta, pastaj më të çelët dhe më të rregullt.",
      en: "Before and after: the front teeth yellowed with uneven edges, then lighter and more even.",
      de: "Vorher und nachher: die Frontzähne vergilbt mit unebenen Kanten, dann heller und gleichmäßiger.",
    },
    caption: {
      sq: "Ngjyra e dhëmbëve, para dhe pas",
      en: "Tooth shade, before and after",
      de: "Zahnfarbe, vorher und nachher",
    },
  },
  {
    src: work09,
    alt: {
      sq: "Para dhe pas: dhëmbët e sipërm dhe të poshtëm të konsumuar rëndë, pastaj të dy harqet e rikthyer.",
      en: "Before and after: the upper and lower teeth heavily worn, then both arches restored.",
      de: "Vorher und nachher: die oberen und unteren Zähne stark abgenutzt, dann beide Kiefer wiederhergestellt.",
    },
    caption: {
      sq: "Të dy harqet, para dhe pas",
      en: "Both arches, before and after",
      de: "Beide Kiefer, vorher und nachher",
    },
  },
  {
    src: work10,
    alt: {
      sq: "Gjatë trajtimit: mishi i dhëmbëve i mbrojtur me një shtresë mbrojtëse blu përpara punës në dhëmbë.",
      en: "During treatment: the gums shielded with a blue protective barrier before work on the teeth.",
      de: "Während der Behandlung: Das Zahnfleisch ist vor der Arbeit an den Zähnen mit einem blauen Schutz abgedeckt.",
    },
    caption: {
      sq: "Gjatë trajtimit",
      en: "During treatment",
      de: "Während der Behandlung",
    },
  },
  {
    src: work11,
    alt: {
      sq: "Para dhe pas, nga afër: dhëmbët e përparmë të sipërm, me ngjyrë më të ndriçuar pas trajtimit.",
      en: "Before and after, close up: the upper front teeth, brighter in shade after treatment.",
      de: "Vorher und nachher, aus der Nähe: die oberen Frontzähne, nach der Behandlung heller.",
    },
    caption: {
      sq: "Nga afër, para dhe pas",
      en: "Up close, before and after",
      de: "Aus der Nähe, vorher und nachher",
    },
  },
  {
    src: work12,
    alt: {
      sq: "Skanim dixhital i harkut para dhe pas, dhe aparati transparent i vendosur mbi dhëmbë.",
      en: "A digital scan of the arch before and after, and the clear aligner in place over the teeth.",
      de: "Ein digitaler Scan des Zahnbogens vorher und nachher und die durchsichtige Schiene auf den Zähnen.",
    },
    caption: {
      sq: "Skanim dhe aparat transparent",
      en: "Scan and clear aligner",
      de: "Scan und durchsichtige Schiene",
    },
  },
  {
    src: work13,
    alt: {
      sq: "Para dhe pas: dhëmbë të konsumuar dhe të errësuar, pastaj një rresht i plotë dhëmbësh të rregullt.",
      en: "Before and after: worn, darkened teeth, then a complete, even row of teeth.",
      de: "Vorher und nachher: abgenutzte, nachgedunkelte Zähne, dann eine vollständige, ebenmäßige Zahnreihe.",
    },
    caption: {
      sq: "Dhëmbë të konsumuar, para dhe pas",
      en: "Worn teeth, before and after",
      de: "Abgenutzte Zähne, vorher und nachher",
    },
  },
  {
    src: work14,
    alt: {
      sq: "Para dhe pas, ballore dhe anash: dhëmbët e konsumuar, pastaj puna e përfunduar e parë nga të dy anët.",
      en: "Before and after, from the front and the side: the worn teeth, then the finished work seen from both.",
      de: "Vorher und nachher, von vorn und von der Seite: die abgenutzten Zähne, dann die fertige Arbeit aus beiden Ansichten.",
    },
    caption: {
      sq: "Pamje ballore dhe anësore, para dhe pas",
      en: "Front and side view, before and after",
      de: "Ansicht von vorn und von der Seite, vorher und nachher",
    },
  },
  /* One patient, three single photographs: before, then two views after. */
  {
    src: work15,
    alt: {
      sq: "Para: dhëmbë të verdhë e të konsumuar, me hapësira ku mungojnë dhëmbë në harkun e poshtëm.",
      en: "Before: yellowed, worn teeth, with gaps where teeth are missing in the lower arch.",
      de: "Vorher: verfärbte, abgenutzte Zähne mit Lücken, wo im Unterkiefer Zähne fehlen.",
    },
    caption: {
      sq: "Buzëqeshja, para",
      en: "The smile, before",
      de: "Das Lächeln, vorher",
    },
  },
  {
    src: work16,
    alt: {
      sq: "Pas: i njëjti pacient me dhëmbë të bardhë dhe të rregullt në të dy harqet, pa hapësira.",
      en: "After: the same patient with white, even teeth in both arches and no gaps.",
      de: "Nachher: derselbe Patient mit weißen, ebenmäßigen Zähnen in beiden Kiefern, ohne Lücken.",
    },
    caption: {
      sq: "Buzëqeshja, pas",
      en: "The smile, after",
      de: "Das Lächeln, nachher",
    },
  },
  {
    src: work17,
    alt: {
      sq: "Pas, nga afër: harqet e sipërm dhe të poshtëm të përfunduar, me buzët të mbajtura hapur me retraktor.",
      en: "After, close up: the finished upper and lower arches, with the lips held open by a retractor.",
      de: "Nachher, aus der Nähe: Ober- und Unterkiefer nach der Behandlung, die Lippen mit einem Wangenhalter geöffnet.",
    },
    caption: {
      sq: "Harqet e përfunduara, nga afër",
      en: "The finished arches, close up",
      de: "Beide Kiefer nach der Behandlung, aus der Nähe",
    },
  },
];

export const galleryOrder: PhotoKey[] = [
  "streetSign",
  "facadeNight",
  "reception",
  "glassDetail",
  "operatoryOak",
  "operatoryDaylight",
];
