/**
 * Albanian copy — the primary language of the site, matching the treatment
 * list the clinic displays on its own shopfront.
 *
 * This file is the source of truth for the `Dictionary` type: every other
 * language file must provide exactly these keys.
 */
export const sq = {
  nav: {
    home: "Ballina",
    services: "Trajtimet",
    prices: "Çmimet",
    about: "Klinika",
    gallery: "Galeria",
    contact: "Kontakti",
    appointment: "Cakto takim",
    openNow: "Hapur tani",
    closedNow: "Mbyllur tani",
    menu: "Menyja",
    openMenu: "Hap menynë",
    closeMenu: "Mbyll menynë",
    skipToContent: "Kalo te përmbajtja",
    language: "Gjuha",
    theme: {
      label: "Tema",
      toggleToDark: "Kalo te tema e errët",
      toggleToLight: "Kalo te tema e çelët",
    },
  },

  actions: {
    bookAppointment: "Cakto takim",
    seeTreatments: "Trajtimet",
    allTreatments: "Të gjitha trajtimet",
    learnMore: "Rreth klinikës",
    call: "Telefoni",
    whatsapp: "WhatsApp",
    viber: "Viber",
    instagram: "Instagram",
    facebook: "Facebook",
    email: "Email",
    directions: "Google Maps",
    back: "Prapa",
    backToHome: "Ballina",
    viewGallery: "Galeria",
    viewPrices: "Çmimet",
  },

  booking: {
    title: "Cakto takim",
    lead: "Tre hapa të shkurtër. Klinika ju kontakton për ta konfirmuar orën.",
    steps: ["Shërbimi", "Data dhe ora", "Të dhënat"],
    serviceTitle: "Trajtimi",
    dateTitle: "Data dhe ora",
    hoursNote: "E hënë - E premte, 08:00 - 20:00.",
    slotsLabel: "Ora e preferuar",
    slotRequired: "Zgjidhni një orë.",
    detailsTitle: "Të dhënat tuaja",
    next: "Vazhdo",
    back: "Prapa",
    close: "Mbyll",
    summaryTitle: "Përmbledhje",
    whatsappLabel: "Përmbledhja në WhatsApp",
    stepOf: "Hapi {step} nga {total}",
  },

  hero: {
    eyebrow: "Klinikë dentare në Prishtinë",
    title: "Kujdes dentar, me përkushtim ndaj buzëqeshjes suaj.",
    lead: "Klinikë dentare në rrugën Holger Petersen në Prishtinë. Çdo plan trajtimi diskutohet bashkë me ju para se të fillojë.",
    imageCaption: "Dhoma e trajtimit",
    scroll: "Zbrit",
  },

  intro: {
    eyebrow: "Klinika",
    title: "Një hapësirë e menduar që vizita të jetë e lehtë.",
    body: [
      "Klinika është ndërtuar rreth një ideje të thjeshtë: pacienti duhet të dijë çfarë po ndodh. Vizita fillon në një ambient të qetë pritjeje dhe vazhdon në dhomën e trajtimit të pajisur plotësisht, ku çdo hap shpjegohet përpara se të kryhet.",
      "Materialet, ngjyrat dhe drita janë zgjedhur me kujdes që hapësira të mos ndihet e ftohtë. Është e pastër dhe profesionale, por edhe e ngrohtë, sepse gjysma e rehatisë gjatë një trajtimi vjen nga vetë ambienti.",
    ],
    stats: [
      { value: "8", label: "Trajtime" },
      { value: "14:00 - 20:00", label: "E hënë - E premte" },
    ],
  },

  services: {
    eyebrow: "Trajtimet",
    title: "Çfarë ofrojmë",
    lead: "Të gjitha trajtimet kryhen në klinikë, nga kontrolli i rregullt te ndërhyrjet kirurgjikale dhe implantet dentare.",
    pageTitle: "Trajtimet dentare",
    pageLead:
      "Tetë fushat e trajtimit në Azalea Dent, të shpjeguara hap pas hapi: çfarë përfshijnë, si zhvillohen dhe çfarë të prisni.",
    priceTitle: "Çmimi",
    highlightsTitle: "Të mira për t'u ditur",
    stepsTitle: "Si zhvillohet",
    filterLabel: "Kategoria",
    categories: {
      all: "Të gjitha",
      prevention: "Kontroll dhe parandalim",
      restorative: "Mjekim dhe restaurim",
      surgery: "Kirurgji dhe implante",
      aesthetic: "Estetikë dhe drejtim",
    },
    otherTitle: "Trajtime të tjera",
    ctaTitle: "Keni pyetje për këtë trajtim?",
    ctaBody:
      "Na shkruani përmes formularit ose na gjeni në Instagram. Ju përgjigjemi me detajet që ju duhen përpara se të caktoni takimin.",
  },

  prices: {
    eyebrow: "Çmimet",
    title: "Çmimet e trajtimeve dentare",
    lead: "Çmimet e shërbimeve stomatologjike në Azalea Dent, Prishtinë, sipas listës që gjendet edhe në klinikë.",
    note: "Çmimet janë në euro. Plani përfundimtar i trajtimit dhe kostoja e tij përcaktohen pas ekzaminimit në klinikë.",
    searchLabel: "Kërko trajtimin",
    searchPlaceholder: "p.sh. mbushje, kurorë, pastrim",
    noResults: "Asnjë trajtim nuk përputhet me kërkimin.",
    filterLabel: "Kategoria",
    all: "Të gjitha",
    aboutCategory: "Detajet e trajtimit",
    ctaTitle: "Nuk e gjeni shërbimin që kërkoni?",
    ctaBody:
      "Na telefononi ose na shkruani dhe ju themi saktësisht se çfarë përfshin trajtimi dhe sa kushton.",
  },

  why: {
    eyebrow: "Përse Azalea Dent",
    title: "Mënyra si punojmë",
    items: [
      {
        title: "Plani para trajtimit",
        body: "Ekzaminimi dhe imazhet e para përcaktojnë planin. Ju e dini kohëzgjatjen dhe koston përpara se të fillojë çdo ndërhyrje.",
      },
      {
        title: "Shpjegim i thjeshtë",
        body: "Çdo hap përshkruhet me fjalë të thjeshta. Pyetjet janë pjesë e vizitës, jo ndërprerje e saj.",
      },
      {
        title: "Sterilizim rigoroz",
        body: "Dhoma e trajtimit është e pajisur plotësisht dhe instrumentet sterilizohen sipas protokollit përpara çdo pacienti.",
      },
      {
        title: "Nën një çati",
        body: "Pastrimi, mbushjet, endodontia, protetika dhe implantologjia kryhen në të njëjtën klinikë.",
      },
    ],
  },

  work: {
    eyebrow: "Galeria",
    title: "Puna jonë",
    lead: "Raste nga praktika jonë e përditshme.",
  },

  gallery: {
    eyebrow: "Galeria",
    title: "Brenda klinikës",
    lead: "Fotografi të vërteta të ambientit ku do të kryhet trajtimi juaj.",
    pageLead:
      "Hyrja, zona e pritjes dhe dhoma e trajtimit e klinikës dentare Azalea Dent në Prishtinë.",
    open: "Zmadho fotografinë",
    close: "Mbyll",
    previous: "Fotografia e mëparshme",
    next: "Fotografia tjetër",
    counter: "{current} nga {total}",
    beforeAfterTitle: "Para & Pas",
    beforeAfterLead: "Krahasimi me vijë të lëvizshme.",
    before: "Para",
    after: "Pas",
    sliderLabel: "Krahasimi para dhe pas",
  },

  team: {
    eyebrow: "Ekipi",
    title: "Kush do t'ju presë",
    lead: "Ekipi klinik i Azalea Dent.",
    empty: "Të dhënat e ekipit do të publikohen së shpejti.",
  },

  testimonials: {
    eyebrow: "Përvoja e pacientëve",
    title: "Çfarë thonë pacientët",
  },

  visit: {
    eyebrow: "Vizita",
    title: "Na gjeni këtu",
    lead: "Klinika ndodhet në rrugën Holger Petersen në Prishtinë, në katin përdhes, me hyrje direkte nga rruga dhe tabelë të ndriçuar mbi hyrje.",
    hoursTitle: "Orari",
    addressTitle: "Adresa",
    contactTitle: "Kontakti",
    followTitle: "Na ndiqni",
    messagingTitle: "Na shkruani",
    followBody:
      "Fotografitë e punës, njoftimet dhe orari i përditësuar publikohen në Instagram.",
    hoursPending: "Orari do të publikohet së shpejti.",
    addressPending: "Adresa e plotë do të publikohet së shpejti.",
    contactPending:
      "Numri i telefonit do të publikohet së shpejti. Deri atëherë na shkruani në Instagram ose përmes formularit.",
    closed: "Mbyllur",
    mapUnavailable: "Harta do të shtohet së shpejti.",
  },

  assistant: {
    open: "Pyet asistentin",
    title: "Asistenti i Azalea Dent",
    subtitle: "Përgjigje të shpejta për trajtimet, çmimet dhe orarin.",
    greeting:
      "Përshëndetje! Si mund t'ju ndihmoj? Mund të pyesni për trajtimet, çmimet, orarin ose si të caktoni takim.",
    suggestions: [
      "Sa kushton një implant?",
      "Cili është orari i punës?",
      "Si mund të caktoj takim?",
    ],
    placeholder: "Shkruani pyetjen tuaj...",
    send: "Dërgo",
    close: "Mbyll bisedën",
    reset: "Bisedë e re",
    typing: "Duke shkruar...",
    note: "Asistent automatik me AI, jo këshillë mjekësore. Për dhimbje ose urgjencë telefononi klinikën.",
    error: "Asistenti nuk është i disponueshëm tani. Telefononi klinikën ose na shkruani në WhatsApp.",
    rateLimited: "Keni dërguar shumë pyetje. Provoni përsëri pas pak minutash.",
    book: "Cakto takim",
  },

  faq: {
    eyebrow: "Pyetje",
    title: "Pyetjet që na bëhen më shpesh",
    items: [
      {
        question: "Sa shpesh duhet të bëj kontroll?",
        answer:
          "Për shumicën e të rriturve rekomandohet një kontroll çdo gjashtë muaj. Nëse keni probleme me mishrat ose trajtime në vazhdim, mund t'ju këshillohen kontrolle më të shpeshta.",
      },
      {
        question: "A do të ndiej dhimbje gjatë trajtimit?",
        answer:
          "Trajtimet që mund të shkaktojnë dhimbje kryhen me anestezi lokale, e cila e mpin plotësisht zonën. Nëse ndieni siklet gjatë seancës, na e thoni dhe ndalojmë.",
      },
      {
        question: "Sa zgjat një trajtim me implant?",
        answer:
          "Implantologjia është trajtim në faza. Pas vendosjes së implantit nevojitet një periudhë shërimi që ai të integrohet me kockën, përpara se të vendoset kurora. Kohëzgjatja e saktë varet nga rasti dhe ju thuhet në planin e trajtimit.",
      },
      {
        question: "Çfarë duhet të sjell në vizitën e parë?",
        answer:
          "Nëse keni radiografi ose dokumente nga trajtime të mëparshme, sillini me vete. Na tregoni gjithashtu për sëmundje kronike dhe për çdo medikament që merrni rregullisht.",
      },
      {
        question: "Si mund të caktoj një takim?",
        answer:
          "Plotësoni formularin e kërkesës për takim në këtë faqe, ose na shkruani direkt. Ju kontaktojmë për të konfirmuar datën dhe orën.",
      },
      {
        question: "Ku ndodhet klinika dhe si mund t'ju gjej?",
        answer:
          "Azalea Dent ndodhet në rrugën Holger Petersen në Prishtinë, në katin përdhes, me hyrje direkte nga rruga dhe tabelë të ndriçuar mbi hyrje. Në faqen e kontaktit gjeni hartën dhe lidhjen për navigim.",
      },
      {
        question: "Cili është orari i klinikës?",
        answer:
          "Klinika është e hapur nga e hëna deri të premten, nga ora 14:00 deri në 20:00. Të shtunën dhe të dielën jemi mbyllur.",
      },
      {
        question: "Sa kushton një kontroll te dentisti?",
        answer:
          "Çmimet e të gjitha trajtimeve janë të publikuara në faqen e çmimeve, sipas listës që gjendet edhe në klinikë. Plani përfundimtar dhe kostoja e tij përcaktohen pas ekzaminimit.",
      },
    ],
  },

  /**
   * Month and weekday names for the booking form's own date picker.
   *
   * The picker is built rather than left to the browser so that it follows the
   * site's light and dark themes instead of the browser's default panel. That
   * means the names come from here: `Intl` would fall back to English wherever
   * the Albanian locale data is missing.
   */
  calendar: {
    months: [
      "Janar",
      "Shkurt",
      "Mars",
      "Prill",
      "Maj",
      "Qershor",
      "Korrik",
      "Gusht",
      "Shtator",
      "Tetor",
      "Nëntor",
      "Dhjetor",
    ],
    /** Monday first, as the week is read here. */
    weekdaysShort: ["Hën", "Mar", "Mër", "Enj", "Pre", "Sht", "Die"],
    openDate: "Hapni kalendarin",
    openTime: "Hapni listën e orëve",
    previousMonth: "Muaji i kaluar",
    nextMonth: "Muaji i ardhshëm",
    datePlaceholder: "Zgjidhni datën",
    timePlaceholder: "Zgjidhni orën",
  },

  appointment: {
    eyebrow: "Takimi",
    title: "Kërkesë për takim",
    lead: "Plotësoni formularin dhe ju kontaktojmë për të konfirmuar datën dhe orën. Kërkesa nuk është takim i konfirmuar derisa t'ju përgjigjemi.",
    directTitle: "Ose na kontaktoni direkt",
    form: {
      name: "Emri dhe mbiemri",
      namePlaceholder: "Emri juaj",
      phone: "Numri i telefonit",
      phonePlaceholder: "+383 44 000 000",
      email: "Email (opsionale)",
      emailPlaceholder: "emri@shembull.com",
      service: "Trajtimi",
      servicePlaceholder: "Zgjidhni një trajtim",
      serviceOther: "Nuk jam i sigurt / tjetër",
      date: "Data e preferuar",
      time: "Ora e preferuar",
      message: "Mesazh (opsionale)",
      messagePlaceholder: "Përshkruani shkurt arsyen e vizitës.",
      /** Optional; keys from src/lib/referral.ts. */
      referral: "Si na gjetët?",
      referralPlaceholder: "Zgjidhni (opsionale)",
      referralOptions: {
        google: "Google / Google Maps",
        instagram: "Instagram",
        facebook: "Facebook",
        recommendation: "Rekomandim nga dikush",
        passing_by: "Kalova pranë klinikës",
        other: "Tjetër",
      },
      consent:
        "Pranoj që të dhënat e mia të përdoren vetëm për t'u kontaktuar në lidhje me këtë kërkesë.",
      submit: "Dërgo kërkesën",
      submitting: "Duke dërguar…",
      required: "e detyrueshme",
      optional: "opsionale",
    },
    errors: {
      name: "Shkruani emrin tuaj.",
      phone: "Shkruani një numër telefoni të vlefshëm.",
      email: "Shkruani një adresë emaili të vlefshme.",
      service: "Zgjidhni një trajtim.",
      date: "Zgjidhni një datë.",
      datePast: "Zgjidhni një datë në të ardhmen.",
      dateClosed: "Klinika punon nga e hëna deri të premten. Zgjidhni një ditë pune.",
      time: "Zgjidhni një orë të vlefshme brenda orarit të klinikës.",
      consent: "Ju lutemi pranoni kushtet për të vazhduar.",
      generic: "Diçka shkoi keq. Provoni sërish ose na kontaktoni direkt.",
    },
    success: {
      title: "Kërkesa u dërgua",
      body: "Ju kontaktojmë sa më shpejt për të konfirmuar datën dhe orën. Takimi konsiderohet i caktuar vetëm pasi t'ju konfirmohet nga klinika.",
      again: "Dërgo një kërkesë tjetër",
    },
    /**
     * Shown when no email/webhook backend is configured. The form never claims a
     * request was received when nothing received it.
     */
    failed: {
      title: "Kërkesa nuk u dërgua",
      body: "Ndodhi një problem teknik gjatë dërgimit, prandaj kërkesa juaj nuk mbërriti te klinika. Na kontaktoni direkt me një nga mënyrat më poshtë.",
    },
    unconfigured: {
      title: "Dërgimi online nuk është aktiv ende",
      body: "Formulari nuk është lidhur ende me një shërbim emaili, prandaj kërkesa juaj nuk u dërgua. Na kontaktoni direkt me një nga mënyrat më poshtë dhe ju kthejmë përgjigje sa më shpejt.",
    },
    /** Shared by both panels above: the ways to reach the clinic instead. */
    fallback: {
      heading: "Na kontaktoni direkt",
      note: "Te WhatsApp dhe emaili, të dhënat që shkruat janë bashkëngjitur tashmë, s'keni nevojë t'i rishkruani.",
      emailSubject: "Kërkesë për takim",
    },
  },

  about: {
    eyebrow: "Klinika",
    title: "Për Azalea Dent",
    lead: "Një klinikë dentare në Prishtinë, e ndërtuar që vizita të ndihet e qetë dhe e kuptueshme.",
    storyTitle: "Hapësira",
    story: [
      "Azalea Dent ndodhet në katin përdhes, me hyrje direkte nga rruga. Tabela e ndriçuar dhe lulja e azaleas, e njëjta që gjendet e gdhendur në xhamat brenda, janë shenja e parë e klinikës.",
      "Brenda, zona e pritjes është menduar si një hapësirë ku pritja nuk rëndon: dritare të mëdha, ulëse të rehatshme dhe dritë natyrale. Dhoma e trajtimit është e ndarë me xham dhe e pajisur plotësisht.",
      "Paleta e klinikës, antracit, dru lisi dhe të bardhë të ngrohtë, është zgjedhur me qëllim. Shumë ambiente dentare ndihen të ftohta. Ky nuk është menduar ashtu.",
    ],
    approachTitle: "Qasja",
    approach: [
      "Çdo trajtim fillon me ekzaminim dhe me një plan. Ju e dini se çfarë do të bëhet, sa seanca nevojiten dhe sa kushton, përpara se të fillojë puna.",
      "Kur ka më shumë se një zgjidhje, i shpjegojmë të gjitha, përfshirë edhe atë që nuk kërkon ndërhyrje. Vendimi mbetet gjithmonë i juaji.",
    ],
    servicesTitle: "Trajtimet në klinikë",
    spaceTitle: "Hapësira nga afër",
    spaceLead: "Detajet e hapësirës, të shënuara në fotografi.",
    hotspots: [
      {
        title: "Dritë natyrale",
        body: "Dritare të mëdha në zonën e pritjes dhe në dhomën e trajtimit sjellin dritë ditore gjatë gjithë vizitës.",
      },
      {
        title: "Dru lisi dhe antracit",
        body: "Paleta e klinikës, antracit, dru lisi dhe të bardhë të ngrohtë, është zgjedhur që ambienti të mos ndihet i ftohtë.",
      },
      {
        title: "Sterilizim rigoroz",
        body: "Instrumentet sterilizohen sipas protokollit përpara çdo pacienti.",
      },
    ],
    hotspotLabel: "Detaj: {title}",
  },

  /**
   * The dental-implant landing page. Implants are the treatment patients search
   * for by name more than any other, but on the site they sit inside "Kirurgji
   * orale" alongside extractions, so a search for "implante dentare" had no one
   * page to land on. This is that page: it explains the treatment in full and
   * links back into the oral-surgery and prosthetics pages for the rest.
   *
   * Nothing here promises an outcome, a success rate or a lifespan.
   */
  implants: {
    eyebrow: "Implante dentare",
    title: "Implante dentare",
    lead: "Një implant zëvendëson rrënjën e një dhëmbi që mungon, dhe mbi të vendoset kurora. Trajtimi zhvillohet në faza dhe planifikohet paraprakisht me ekzaminim dhe imazhe.",

    whatTitle: "Çfarë është një implant dentar",
    what: [
      "Implanti dentar është një rrënjë artificiale prej titani që vendoset në kockën e nofullës dhe merr rolin e rrënjës natyrale të dhëmbit. Mbi të, pasi kocka është shëruar rreth tij, fiksohet kurora, pjesa e dukshme që kryen përtypjen.",
      "Ndryshe nga një urë, implanti nuk kërkon që dhëmbët fqinjë të bluhen për ta mbajtur. Ndryshe nga një protezë e lëvizshme, ai qëndron i fiksuar në kockë. Kjo është arsyeja pse implantologjia përdoret kur mungon një dhëmb i vetëm, disa dhëmbë, ose kur një protezë ekzistuese ka nevojë për mbështetje.",
    ],

    whenTitle: "Kur merret parasysh një implant",
    when: [
      "Kur mungon një dhëmb i vetëm dhe dhëmbët fqinjë janë të shëndetshëm.",
      "Kur mungojnë disa dhëmbë dhe një urë do të kërkonte bluarjen e dhëmbëve të tjerë.",
      "Kur një protezë e lëvizshme nuk qëndron mirë dhe kërkon mbështetje.",
      "Kur një dhëmb duhet nxjerrë dhe dëshironi ta zëvendësoni atë.",
    ],

    stagesTitle: "Fazat e trajtimit",
    stages: [
      {
        title: "Konsulta dhe planifikimi",
        detail:
          "Ekzaminim i gojës dhe imazhe diagnostikuese për të parë sasinë dhe cilësinë e kockës në vendin ku do të vendoset implanti. Këtu përcaktohet nëse implanti është i mundur dhe çfarë duhet përgatitur paraprakisht.",
      },
      {
        title: "Përgatitja e kockës, kur nevojitet",
        detail:
          "Nëse kocka nuk mjafton në lartësi ose gjerësi, para ose gjatë vendosjes së implantit mund të nevojitet shtimi i kockës artificiale, ose një sinus lift në nofullën e sipërme. Kjo nuk kërkohet në çdo rast.",
      },
      {
        title: "Vendosja e implantit",
        detail:
          "Ndërhyrja kryhet me anestezi lokale, në ambient steril. Implanti vendoset në kockë dhe zona mbyllet. Në fund merrni udhëzime të shkruara për kujdesin në ditët në vijim.",
      },
      {
        title: "Osteointegrimi",
        detail:
          "Periudha gjatë së cilës kocka shërohet dhe lidhet me sipërfaqen e implantit. Kohëzgjatja varet nga rasti dhe nga nofulla, dhe ju thuhet në planin e trajtimit. Gjatë kësaj kohe bëhen kontrolle.",
      },
      {
        title: "Kurora mbi implant",
        detail:
          "Pasi implanti është integruar, merret masa dhe punohet kurora. Ngjyra zgjidhet për t'iu përshtatur dhëmbëve fqinjë. Kurora provohet, rregullohet me kafshimin dhe fiksohet.",
      },
      {
        title: "Kontrollet",
        detail:
          "Implanti kontrollohet rregullisht, njësoj si dhëmbët e tjerë. Pastrimi profesional dhe kujdesi në shtëpi janë pjesa që e mban të shëndetshëm mishin rreth tij.",
      },
    ],

    goodToKnowTitle: "Të mira për t'u ditur",
    goodToKnow: [
      "Trajtimi zhvillohet në faza, jo në një seancë të vetme.",
      "Vendosja kryhet me anestezi lokale.",
      "Planifikohet me ekzaminim dhe imazhe diagnostikuese.",
      "Jo çdo rast kërkon shtim kocke ose sinus lift.",
      "Udhëzimet për kujdesin pas ndërhyrjes jepen me shkrim.",
    ],

    pricesTitle: "Çmimet e lidhura me implantet",
    pricesLead:
      "Implanti dhe ndërhyrjet përgatitore janë pjesë e listës së kirurgjisë orale. Kurora që vendoset mbi implant çmohet veçmas, sipas materialit, në listën e protetikës.",

    relatedTitle: "Lexoni më tej",
    relatedLead:
      "Implantologjia kryhet si pjesë e kirurgjisë orale, dhe kurora mbi implant si pjesë e protetikës.",

    ctaTitle: "Keni pyetje për implantet?",
    ctaBody:
      "Ejani në një konsultë: shqyrtojmë rastin tuaj, ju themi nëse implanti është i mundur dhe dilni me një plan të qartë me faza dhe kosto.",
  },

  /** Shared headings for the treatment landing pages (content/landing-pages.ts). */
  landing: {
    stagesTitle: "Si zhvillohet",
    goodToKnowTitle: "Të mira për t'u ditur",
    relatedTitle: "Lexoni më tej",
    /** Above the links from an area of treatment to its landing pages. */
    linksTitle: "Më shumë për këto trajtime",
  },

  contact: {
    eyebrow: "Kontakti",
    title: "Kontaktoni klinikën dentare",
    lead: "Për një takim te stomatologu, një pyetje ose një mendim të dytë, na shkruani dhe ju kthejmë përgjigje. Klinika ndodhet në Prishtinë, në rrugën Holger Petersen.",
    formTitle: "Kërkesë për takim",
    infoTitle: "Të dhënat e klinikës",
  },

  message: {
    title: "Një pyetje e shpejtë",
    lead: "Nëse nuk jeni gati për një takim, shkruani pyetjen tuaj dhe ju kthejmë përgjigje.",
    /** Shown only while the chat assistant is switched on. */
    askAssistant: {
      before: "Ose pyetni ",
      link: "asistentin",
      after: " tonë për një përgjigje të menjëhershme.",
    },
    name: "Emri",
    email: "Email",
    phone: "Telefoni",
    subject: "Tema",
    body: "Mesazhi",
    consent: "Pranoj që klinika t\u2019i përdorë të dhënat e mia vetëm për t\u2019u kthyer përgjigje.",
    submit: "Dërgo mesazhin",
    submitting: "Po dërgohet…",
    optional: "opsionale",
    successTitle: "Mesazhi u dërgua",
    successBody: "Faleminderit. Klinika e lexon dhe ju kthen përgjigje sa më shpejt.",
    errorTitle: "Mesazhi nuk u dërgua",
    errorBody: "Provoni përsëri, ose kontaktoni klinikën drejtpërdrejt me numrat më poshtë.",
    errors: {
      name: "Shkruani emrin tuaj",
      body: "Shkruani mesazhin",
      contact: "Shkruani email-in ose numrin e telefonit, që të mund t\u2019ju përgjigjemi",
      email: "Email-i nuk është i vlefshëm",
      phone: "Numri i telefonit nuk është i vlefshëm",
      consent: "Duhet pranimi për t\u2019u përgjigjur",
    },
  },

  footer: {
    tagline: "Klinikë dentare",
    treatments: "Trajtimet",
    clinic: "Klinika",
    contact: "Kontakti",
    followUs: "Na ndiqni",
    rights: "Të gjitha të drejtat e rezervuara.",
    credit: "Kërkesat për takim konfirmohen nga klinika.",
  },

  notFound: {
    title: "Faqja nuk u gjet",
    body: "Faqja që kërkuat nuk ekziston ose është zhvendosur.",
  },

  error: {
    title: "Diçka shkoi keq",
    body: "Ndodhi një gabim gjatë ngarkimit të kësaj faqeje. Provoni sërish.",
    retry: "Provo sërish",
  },

  /**
   * Search metadata. Deliberately separate from the on-page headings: an `h1`
   * is written for the person already reading the page, a `<title>` for
   * someone scanning a results list who has not arrived yet and needs the
   * treatment, the clinic and the city in the first few words.
   */
  meta: {
    homeTitle: "Klinikë Dentare në Prishtinë | Azalea Dent",
    homeDescription:
      "Azalea Dent është klinikë dentare në Prishtinë: implante dentare, protetikë, endodonci, kirurgji orale, ortodonci, pastrim dhe zbardhim dhëmbësh. Hapur e hënë - e premte, 14:00 - 20:00.",

    servicesTitle: "Trajtimet dentare në Prishtinë",
    servicesDescription:
      "Tetë fushat e trajtimit në klinikën dentare Azalea Dent në Prishtinë: stomatologji e përgjithshme, pedodonci, kirurgji orale, implante dentare, endodonci, protetikë dhe ortodonci.",

    aboutTitle: "Klinika dentare Azalea Dent në Prishtinë",
    aboutDescription:
      "Njihuni me Azalea Dent, klinikë dentare në Prishtinë: hapësira, qasja ndaj pacientit dhe trajtimet që kryhen në klinikë.",

    galleryTitle: "Galeria e klinikës dentare",
    galleryDescription:
      "Fotografi të klinikës dentare Azalea Dent në Prishtinë: hyrja, zona e pritjes, dhoma e trajtimit dhe raste nga puna e përditshme.",

    pricesTitle: "Çmimet e trajtimeve dentare në Prishtinë",
    pricesDescription:
      "Lista e plotë e çmimeve të trajtimeve dentare në Azalea Dent, Prishtinë: kontrolli, pastrimi, mbushjet, endodoncia, kurorat, protezat, implantet dhe zbardhimi.",

    contactTitle: "Kontakti dhe adresa në Prishtinë",
    contactDescription:
      "Kontaktoni klinikën dentare Azalea Dent në Prishtinë, rr. Holger Petersen. Telefon +383 48 306 376, hapur e hënë - e premte, 14:00 - 20:00.",

    appointmentTitle: "Cakto takim te dentisti në Prishtinë",
    appointmentDescription:
      "Dërgoni një kërkesë për takim në klinikën dentare Azalea Dent në Prishtinë. Ju kontaktojmë për të konfirmuar datën dhe orën.",

    implantsTitle: "Implante Dentare në Prishtinë",
    implantsDescription:
      "Implante dentare në Prishtinë te Azalea Dent: si zhvillohet trajtimi, në sa faza, sa zgjat shërimi dhe çfarë duhet ditur paraprakisht. Çmimet sipas listës së klinikës.",

    /** Appended to a treatment page's own title, e.g. "Protetikë … | …". */
    serviceTitleSuffix: "në Prishtinë",
  },
};

export type Dictionary = typeof sq;
