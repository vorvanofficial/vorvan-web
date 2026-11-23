export type SupportedLocale = 'ID' | 'EN' | 'FR' | 'AR' | 'ZH';

export interface LocaleOption {
  code: SupportedLocale;
  label: string;
  nativeName: string;
  regionLabel: string;
  currencyCode: string;
  currencySymbol: string;
  menuLabel: string;
}

export const SUPPORTED_LOCALES: LocaleOption[] = [
  {
    code: 'ID',
    label: 'ID',
    nativeName: 'Bahasa Indonesia',
    regionLabel: 'Indonesia',
    currencyCode: 'IDR',
    currencySymbol: 'Rp',
    menuLabel: 'ID — Bahasa Indonesia (IDR · Rp)',
  },
  {
    code: 'EN',
    label: 'EN',
    nativeName: 'English',
    regionLabel: 'International',
    currencyCode: 'USD',
    currencySymbol: '$',
    menuLabel: 'EN — English (USD · $)',
  },
  {
    code: 'FR',
    label: 'FR',
    nativeName: 'Français',
    regionLabel: 'Paris · Grasse',
    currencyCode: 'EUR',
    currencySymbol: '€',
    menuLabel: 'FR — Français (EUR · €)',
  },
  {
    code: 'AR',
    label: 'AR',
    nativeName: 'العربية',
    regionLabel: 'Dubai · Riyadh',
    currencyCode: 'AED',
    currencySymbol: 'د.إ',
    menuLabel: 'AR — العربية (AED · د.إ)',
  },
  {
    code: 'ZH',
    label: 'ZH',
    nativeName: '中文',
    regionLabel: 'Asia Pacific',
    currencyCode: 'CNY',
    currencySymbol: '¥',
    menuLabel: 'ZH — 中文 (CNY · ¥)',
  },
];

export interface TranslationDictionary {
  nav: {
    showroom: string;
    preOrder: string;
    trackOrder: string;
    privateInvoice: string;
    returnPolicy: string;
    inquireWa: string;
    mobileShowroom: string;
    mobileApex: string;
    mobileUrban: string;
    mobileHouses: string;
    mobileTrack: string;
    mobileInvoice: string;
    conciergeWaShort: string;
    emailToastClose: string;
    emailRegisteredSuccess: string;
    liveExchangeRate: string;
    languageMenuTitle: string;
    rateUpdatedPrefix: string;
  };
  splash: {
    vaultWhisper: string;
    scriptCrown: string;
    welcomeTitle: string;
    tagline: string;
    enterVaultBtn: string;
    bottomNote: string;
  };
  hero: {
    scriptCrown: string;
    kickerLeft: string;
    kickerRight: string;
    headline: string;
    narrativePrefix: string;
    narrativeMiddle: string;
    narrativePriceOnRequest: string;
    narrativeSuffix: string;
    ctaExploreHouses: string;
    ctaPrivateInvoice: string;
  };
  directCuration: {
    scriptCrown: string;
    kicker: string;
    title: string;
    subtitle: string;
    belowRetailBadge: string;
    pillars: {
      index: string;
      subtitle: string;
      title: string;
      description: string;
    }[];
  };
  ticker: {
    title: string;
    cities: string;
  };
  explorer: {
    scriptCrown: string;
    kicker: string;
    title: string;
    subtitle: string;
    activeMaison: string;
    allCollectionLabel: string;
    allCollectionSub: string;
    priceOnRequestNote: string;
    searchPlaceholder: string;
    searchAriaLabel: string;
    clearSearchAriaLabel: string;
    allRibbonLabel: string;
    awaitingHintBeforeBrand: string;
    awaitingHintMiddle: string;
    awaitingHintOr: string;
    awaitingHintAfter: string;
    emptyGenderCategoryLabel: string;
    emptyGenderSeeAllBtn: string;
    emptyGenderWaBtn: string;
    genderSubtitles: {
      GENTLEMAN: string;
      FEMME: string;
      UNISEX: string;
    };
  };
  card: {
    olfactoryDossier: string;
    olfactoryArchitecture: string;
    compactNotes: string;
    detailPyramid: string;
    openingAccord: string;
    coreIdentity: string;
    privateValuation: string;
    priceOnRequest: string;
    inquireViaWhatsapp: string;
    retailBoutiqueLabel: string;
    privilegeBadge: string;
    inquireFinalPrice: string;
    inquireBtnShort: string;
    tgTooltip: string;
  };
  dossier: {
    headerTitle: string;
    archiveRefPrefix: string;
    closeAria: string;
    masterPerfumer: string;
    concentration: string;
    olfactorySillage: string;
    recommendedWearing: string;
    pyramidTitle: string;
    topNotesLabel: string;
    heartNotesLabel: string;
    baseNotesLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    waCta: string;
    tgCta: string;
    trustBadge1: string;
    trustBadge2: string;
  };
  tiers: {
    apexScript: string;
    apexKicker: string;
    apexTitle: string;
    apexSubtitle: string;
    urbanScript: string;
    urbanKicker: string;
    urbanTitle: string;
    urbanSubtitle: string;
    exploreUrbanBtn: string;
    exploreAll83Btn: string;
  };
  extendedArchive: {
    scriptCrown: string;
    badge: string;
    showroomTitle: string;
    catalogFooterTitle: string;
    emptySearchTitleWithKeywordPrefix: string;
    emptySearchTitleWithKeywordSuffix: string;
    emptySearchTitleFallback: string;
    showroomDescPrefix: string;
    footerDescPrefix: string;
    emptyDescPrefix: string;
    highlightText: string;
    closingNote: string;
    box1Tag: string;
    box1Title: string;
    box1Desc: string;
    box2Tag: string;
    box2Title: string;
    box2Desc: string;
    ctaExploreHouses: string;
    ctaWhatsapp: string;
    ctaTelegram: string;
    emptyGenderNoticePrefix: string;
    emptyGenderNoticeSuffix: string;
  };
  invoiceBanner: {
    scriptCrown: string;
    kicker: string;
    title: string;
    description: string;
    openInvoiceBtn: string;
    trackOrderBtn: string;
  };
  preOrder: {
    kicker: string;
    title: string;
    description: string;
    estimatedLeadTime: string;
    quickSelect: string;
    b2bKicker: string;
    b2bTitle: string;
    b2bButton: string;
    formKicker: string;
    formTitle: string;
    clientNameLabel: string;
    whatsappLabel: string;
    houseLabel: string;
    variantLabel: string;
    volumeLabel: string;
    notesLabel: string;
    submitBtn: string;
    sendWaBtn: string;
  };
  returnPolicy: {
    kicker: string;
    title: string;
    subtitle: string;
    clausePrefix: string;
    deadlineTitle: string;
    deadlineDesc: string;
    understandBtn: string;
    sealTitles: [string, string, string, string];
    clauses: {
      number: string;
      title: string;
      description: string;
    }[];
  };
  tracking: {
    backToCatalog: string;
    vaultLogisticsBadge: string;
    kicker: string;
    heading: string;
    subtext: string;
    searchPlaceholder: string;
    searchBtn: string;
    emptyInputError: string;
    notFoundPrefix: string;
    notFoundSuffix: string;
    lockedTitle: string;
    lockedDescBefore: string;
    lockedDescBtn: string;
    buyerLabel: string;
    destinationLabel: string;
    cardRecipientTitle: string;
    cardMethodTitle: string;
    cardItemTitle: string;
    codMethodValue: string;
    codAreaPrefix: string;
    unpaidWaitingLabel: string;
    paidPackingLabel: string;
    awbLabelPrefix: string;
    vaultSealPrefix: string;
    topBadgeA_Cod: string;
    topBadgeA_Exp: string;
    topBadgeB: string;
    topBadgeD_Cod: string;
    topBadgeD_ExpPrefix: string;
    topBadgeC_Cod: string;
    topBadgeC_ExpPrefix: string;
    mainBoxA_CodTitle: string;
    mainBoxA_ExpTitle: string;
    mainBoxA_CodDescPrefix: string;
    mainBoxA_CodDescMid: string;
    mainBoxA_ExpDescPrefix: string;
    mainBoxA_ExpDescSuffix: string;
    openInvoiceCodBtn: string;
    openInvoicePayBtn: string;
    mainBoxB_Title: string;
    mainBoxB_Desc1: string;
    mainBoxB_Desc2: string;
    mainBoxB_Desc3: string;
    mainBoxC_CodPrefix: string;
    mainBoxC_ExpPrefix: string;
    mainBoxC_CodDesc1: string;
    mainBoxC_CodDesc2: string;
    mainBoxC_ExpDesc1: string;
    mainBoxC_ExpDesc2: string;
    mainBoxC_ExpDesc3: string;
    mainBoxD_Title: string;
    mainBoxD_DescPrefix: string;
    mainBoxD_DescIn: string;
    mainBoxD_CodSuffix: string;
    mainBoxD_ExpSuffix1: string;
    mainBoxD_ExpSuffix2: string;
    liveSatellitePrefix: string;
    liveSatelliteDesc1: string;
    liveSatelliteDesc2: string;
    liveSatelliteDesc3: string;
    copyResiBtn: string;
    copiedResiBtn: string;
    liveFetchingPrefix: string;
    liveHistoryTitlePrefix: string;
    liveServicePrefix: string;
    tableDateHeader: string;
    tableLocationHeader: string;
    tableStatusHeader: string;
    codProtocolHeading: string;
    unboxingWarningHeading: string;
    stagesSectionTitle: string;
    realtimeSyncBadge: string;
    verifiedLogisticsFooter: string;
    archiveFooterBadge: string;
  };
  invoice: {
    backToCatalog: string;
    securityBadge: string;
    gateKicker: string;
    gateHeading: string;
    gateSubtext: string;
    gatePlaceholder: string;
    gateSubmitBtn: string;
    emptyCodeError: string;
    notFoundPrefix: string;
    notFoundSuffix: string;
    marqueeTitle: string;
    lockedTitle: string;
    lockedDescBefore: string;
    lockedDescAfter: string;
    dossierKicker: string;
    privateInvoicePrefix: string;
    issuedAtPrefix: string;
    validUntilPrefix: string;
    statusPaid: string;
    statusPending: string;
    personInChargeLabel: string;
    downloadPdfBtnUnlocked: string;
    downloadPdfBtnLocked: string;
    billedToLabel: string;
    sealQualityLabel: string;
    sealCertificationLine: string;
    tableSectionTitle: string;
    colDescription: string;
    colSize: string;
    colArchiveCode: string;
    colQty: string;
    colSubtotal: string;
    archiveCodePrefix: string;
    retailValuationLabel: string;
    curationPrivilegePrefix: string;
    subtotalSealedLabel: string;
    extraPrivilegeLabel: string;
    shippingDefaultLabel: string;
    complimentaryLabel: string;
    agreedTotalLabel: string;
    idrApproxPrefix: string;
    paymentSectionKicker: string;
    paymentSectionTitle: string;
    legalHeaderTitle: string;
    legalToggleShow: string;
    legalToggleHide: string;
    legalClauses: [
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string }
    ];
    clickwrapAgreementText: string;
    legalAgreedLogPrefix: string;
    tab1Kicker: string;
    tab1Subtitle: string;
    tabCodKicker: string;
    tabCodSubtitle: string;
    tab2Kicker: string;
    tab2Subtitle: string;
    lockedPaymentTitle: string;
    lockedPaymentDescBefore: string;
    lockedPaymentDescBold: string;
    lockedPaymentDescAfter: string;
    codPanelKicker: string;
    codPanelTitle: string;
    codPanelDesc: string;
    codBullet1: string;
    codBullet2: string;
    officialLabel: string;
    nationalTransferLabel: string;
    accountNumberLabel: string;
    holderPrefix: string;
    copyAccountBtn: string;
    copiedAccountPrefix: string;
    qrisNoteBefore: string;
    qrisNoteBold: string;
    qrisNoteAfter: string;
    paypalQrKicker: string;
    paypalMerchantTitle: string;
    paypalOfficialLabel: string;
    paypalCopyEmailBtn: string;
    paypalCopiedEmailBtn: string;
    swiftKicker: string;
    swiftTitle: string;
    copySwiftBtn: string;
    copiedSwiftBtn: string;
    proofKicker: string;
    proofHeading: string;
    proofVerifiedBadge: string;
    proofDesc: string;
    proofCompressing: string;
    proofReupload: string;
    proofSelectBtn: string;
    proofViewBtn: string;
    proofReadyTitle: string;
    proofUploadedAtPrefix: string;
    proofUnlockedHint: string;
    bottomConfirmTitle: string;
    bottomTrackLink: string;
    waLockedCod: string;
    waLockedRegular: string;
    waReadyCod: string;
    waNeedProof: string;
    waReadyRegular: string;
    tgLockedCod: string;
    tgLockedRegular: string;
    tgReadyCod: string;
    tgNeedProof: string;
    tgReadyRegular: string;
    lightboxTitlePrefix: string;
    lightboxCloseBtn: string;
    pdfDownloadingSuccessPrefix: string;
    pdfDownloadingFallback: string;
    methodLabelBank: string;
    methodLabelCod: string;
    methodLabelIntl: string;
  };
  officialPdf: {
    modalHeaderTitle: string;
    preparingBtn: string;
    downloadAgainBtn: string;
    generatingBannerPrefix: string;
    docKicker: string;
    issuedPrefix: string;
    validPrefix: string;
    statusAuthTitle: string;
    issuedForTitle: string;
    shippingMethodTitle: string;
    trackingNoTitle: string;
    valuationSectionTitle: string;
    colDesc: string;
    colQty: string;
    colRetail: string;
    colPrivilege: string;
    colCuratedPrice: string;
    discountWord: string;
    retailCompareLabel: string;
    vorvanPrivilegePrefix: string;
    subtotalCuratedLabel: string;
    extraVoucherLabel: string;
    shippingInsuranceLabel: string;
    complimentaryLabel: string;
    officialTotalLabel: string;
    legalFooterTitle: string;
    buyerConsentRecordedPrefix: string;
    buyerConsentPending: string;
    legalNote1Title: string;
    legalNote1Body: string;
    legalNote2Title: string;
    legalNote2Body: string;
    legalNote3Title: string;
    legalNote3Body: string;
  };
  emailGateway: {
    kicker: string;
    title: string;
    desc: string;
    continuingFor: string;
    emailLabel: string;
    emailPlaceholder: string;
    submitBtn: string;
    footerNoteBefore: string;
    footerNoteAfter: string;
    invalidEmailFallback: string;
  };
  b2bModal: {
    kicker: string;
    title: string;
    successTitlePrefix: string;
    successDesc1: string;
    successDesc2: string;
    successDesc3: string;
    doneBtn: string;
    companyLabel: string;
    companyPlaceholder: string;
    picLabel: string;
    picPlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    cityLabel: string;
    cityPlaceholder: string;
    tierLabel: string;
    volumeLabel: string;
    cancelBtn: string;
    submitBtn: string;
    errorFallback: string;
  };
  footer: {
    brandDescription: string;
    quickTrackTitle: string;
    quickTrackSubtitle: string;
    quickTrackBtn: string;
    clientServicesTitle: string;
    explore11Houses: string;
    apexShowcase: string;
    privateInvoiceLink: string;
    returnPolicyLink: string;
    conciergeB2bTitle: string;
    emailConciergeAccess: string;
    customerEmailLog: string;
    b2bWholesaleLink: string;
    contactConciergeWa: string;
    instagramLabel: string;
    whatsappLabel: string;
    telegramLabel: string;
    rightsReserved: string;
  };
}

export const TRANSLATIONS: Record<SupportedLocale, TranslationDictionary> = {
  ID: {
    nav: {
      showroom: 'Showroom',
      preOrder: 'Pre-Order',
      trackOrder: 'Lacak Resi',
      privateInvoice: 'Private Invoice',
      returnPolicy: 'Kebijakan Retur',
      inquireWa: 'Inquire via WhatsApp',
      mobileShowroom: 'SHOWROOM',
      mobileApex: 'APEX',
      mobileUrban: 'URBAN',
      mobileHouses: '19 HOUSES',
      mobileTrack: 'CEK RESI',
      mobileInvoice: 'INVOICE',
      conciergeWaShort: 'CONCIERGE WA',
      emailToastClose: 'Tutup ✕',
      emailRegisteredSuccess:
        'Akses penawaran privat berhasil dibuka. Email Anda telah dicatat ke sistem Concierge VORVAN.',
      liveExchangeRate: 'LIVE EXCHANGE RATE',
      languageMenuTitle: 'Bahasa & Mata Uang Otomatis',
      rateUpdatedPrefix: 'Kurs Aktif:',
    },
    splash: {
      vaultWhisper: 'PRIVATE OLFACTORY VAULT · MMXXVI',
      scriptCrown: 'La Maison de Haute Parfumerie',
      welcomeTitle: 'WELCOME TO VORVAN',
      tagline: 'LIFESTYLE FOR EVERYONE',
      enterVaultBtn: 'MASUKI VAULT EKSKLUSIF',
      bottomNote: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
    },
    hero: {
      scriptCrown: 'La Collection Privée d’Europe',
      kickerLeft: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
      kickerRight: 'LIFESTYLE FOR EVERYONE',
      headline:
        'Gerbang Eksklusif Menuju Mahakarya Wewangian Dunia Tanpa Batasan Ritel Konvensional.',
      narrativePrefix: 'Selamat datang di ruang kurasi privat ',
      narrativeMiddle:
        '. Kami menghadirkan mahakarya wewangian dari rumah mode dan atelier niche paling dihormati di Eropa melalui skema kuotasi privat (',
      narrativePriceOnRequest: 'Price on Request',
      narrativeSuffix:
        '), inspeksi kualitas segel Vault berlapis, serta jaminan keamanan pengiriman penuh hingga ke tangan Anda.',
      ctaExploreHouses: 'Eksplorasi 19 Rumah Parfum',
      ctaPrivateInvoice: 'Buka Private Invoice',
    },
    directCuration: {
      scriptCrown: 'L’Art de la Curation Internationale Directe',
      kicker: 'DIRECT INTERNATIONAL CURATION • TRANSPARENT SOURCING',
      title: 'The Direct Curation Privilege',
      subtitle:
        'Kurasi Internasional Langsung — efisiensi harga 20%–30% di bawah ritel butik diperoleh dari pemangkasan rantai distribusi konvensional dan biaya sewa mal mewah.',
      belowRetailBadge: 'DI BAWAH VALUASI RITEL RESMI',
      pillars: [
        {
          index: '01',
          subtitle: 'MEMOTONG JALUR DISTRIBUSI PANJANG',
          title: 'Arbitrase Rantai Pasok Global',
          description:
            'Mengakses alokasi langsung dari jaringan distribusi resmi Eropa melalui Direct International Curation tanpa beban sewa butik mal mewah atau rantai perantara berlapis.',
        },
        {
          index: '02',
          subtitle: 'ALOKASI KURASI PILIHAN',
          title: 'Seleksi Alokasi Tanpa Kompromi',
          description:
            'Setiap flacon melewati verifikasi kode arsip produksi, segel pabrik, dan penyimpanan suhu terkontrol di dalam Vault VORVAN.',
        },
        {
          index: '03',
          subtitle: 'PRIVILEGE KURASI 20% – 30%',
          title: 'Valuasi Rasional & Eksklusif',
          description:
            'Menghadirkan seluruh koleksi Private Fragrance Curation dari rumah mode dunia dengan efisiensi valuasi 20% hingga 30% di bawah harga ritel butik mal konvensional maupun situs resmi.',
        },
      ],
    },
    ticker: {
      title: 'CURATED FRAGRANCE HOUSES',
      cities: 'Paris · Grasse · Milan · London · Florence · New York · Stockholm',
    },
    explorer: {
      scriptCrown: 'La Navigation Olfactive Privée',
      kicker: 'BESPOKE OLFACTORY NAVIGATION · BRAND → GENDER → PARFUM',
      title: 'Eksplorasi Rumah Wewangian Dunia',
      subtitle:
        'Pilih rumah mode atau atelier niche pilihan Anda, tentukan karakter profil pemakai, dan temukan kurasi parfum lengkap dengan struktur piramida aromanya.',
      activeMaison: 'Maison Aktif',
      allCollectionLabel: 'SEMUA KOLEKSI',
      allCollectionSub: 'Seluruh kurasi maison pilihan Anda',
      priceOnRequestNote: 'Price on Request · Kuotasi Privat Concierge',
      searchPlaceholder:
        'Cari parfum atau brand di 19 Houses (mis. Baccarat, Aventus, Bvlgari, Xerjoff)...',
      searchAriaLabel: 'Cari parfum atau brand di 19 Houses',
      clearSearchAriaLabel: 'Hapus pencarian',
      allRibbonLabel: 'SEMUA',
      awaitingHintBeforeBrand: 'Silakan ketuk kategori',
      awaitingHintMiddle: 'pada bar di atas untuk membuka etalase flacon.',
      awaitingHintOr: 'atau',
      awaitingHintAfter: '',
      emptyGenderCategoryLabel: 'KATEGORI',
      emptyGenderSeeAllBtn: '[ LIHAT SEMUA KOLEKSI ]',
      emptyGenderWaBtn: '[ TANYA CONCIERGE WA ]',
      genderSubtitles: {
        GENTLEMAN: 'Komposisi Maskulin, Kayu Mulia & Rempah Berwibawa',
        FEMME: 'Keanggunan Couture, Flora Grasse & Amber Sensual',
        UNISEX: 'Alkimia Artistik Tanpa Batas Gender',
      },
    },
    card: {
      olfactoryDossier: 'Olfactory Dossier',
      olfactoryArchitecture: 'Olfactory Architecture',
      compactNotes: 'Ringkas Notes',
      detailPyramid: 'Detail Piramida',
      openingAccord: 'Opening Accord',
      coreIdentity: 'Core Identity',
      privateValuation: 'Private Valuation',
      priceOnRequest: 'Price on Request',
      inquireViaWhatsapp: 'Tanya Penawaran via WhatsApp',
      retailBoutiqueLabel: 'Ritel Butik:',
      privilegeBadge: 'Privilege 20%–30% OFF',
      inquireFinalPrice: 'Tanya Harga Final via Concierge',
      inquireBtnShort: 'TANYA HARGA',
      tgTooltip: 'Tanya Harga via Telegram VIP (@vorvanofficial)',
    },
    dossier: {
      headerTitle: 'VORVAN Olfactory Dossier',
      archiveRefPrefix: 'ARCHIVE REF',
      closeAria: 'Close Olfactory Dossier',
      masterPerfumer: 'Master Perfumer',
      concentration: 'Konsentrasi',
      olfactorySillage: 'Ketahanan & Proyeksi',
      recommendedWearing: 'Rekomendasi Waktu',
      pyramidTitle: 'Piramida Olfaktori (Top · Heart · Base Notes)',
      topNotesLabel: 'Top Notes · Kesan Pertama',
      heartNotesLabel: 'Heart Notes · Identitas Inti',
      baseNotesLabel: 'Base Notes · Drydown & Jejak Sillage',
      noteLabel:
        'Catatan ke Concierge (Opsional — misal request gift box atau pengiriman instan):',
      notePlaceholder:
        'Contoh: Mohon info ketersediaan alokasi & opsi pembuatan Private Invoice web...',
      waCta: 'WhatsApp Concierge',
      tgCta: 'Telegram VIP Concierge',
      trustBadge1: 'Private Fragrance Curation · Direct International Archive',
      trustBadge2: 'Efisiensi Valuasi 20% – 30% & Opsi COD Antar Langsung',
    },
    tiers: {
      apexScript: 'Les Extraits Souverains',
      apexKicker: '01. CURATED TIER I · HAUTE NICHE & ARTISANAL EXTRAITS',
      apexTitle: 'APEX PRESTIGE',
      apexSubtitle:
        'Empat pilar kemewahan olfaktori tertinggi dunia. Dirancang bagi kolektor yang menuntut komposisi bahan mentah langka, proyeksi tak terlupakan, dan prestise absolut.',
      urbanScript: 'L’Élégance Métropolitaine',
      urbanKicker: '02. CURATED TIER II · MODERN METROPOLITAN ICONS',
      urbanTitle: 'URBAN SIGNATURES',
      urbanSubtitle:
        'Klasik kontemporer dari rumah mode Eropa terkemuka. Karakter berwibawa dan serbaguna yang memancarkan karisma bersih dari ruang rapat hingga malam gala.',
      exploreUrbanBtn: 'LIHAT KOLEKSI 02. URBAN SIGNATURES →',
      exploreAll83Btn: 'JELAJAHI SELURUH 83 KOLEKSI DI 19 HOUSES →',
    },
    extendedArchive: {
      scriptCrown: 'L’Archive Privée Étendue',
      badge: '✨ EXTENDED VAULT ARCHIVE',
      showroomTitle: '83 Kurasi Utama & 668 Koleksi Tambahan Dunia',
      catalogFooterTitle: 'Koleksi atau Varian yang Anda Cari Belum Tertera di Atas?',
      emptySearchTitleWithKeywordPrefix: 'Pencarian "',
      emptySearchTitleWithKeywordSuffix: '" Tersedia Melalui Layanan Concierge',
      emptySearchTitleFallback: '668 Tipe Parfum Tambahan dari 63 Merk Dunia',
      showroomDescPrefix:
        'Jelajahi 83 kurasi utama dari 19 Rumah Mode Eropa di etalase kami. Apabila parfum spesifik yang Anda cari belum tercantum, sistem Concierge kami terhubung langsung dengan ',
      footerDescPrefix:
        'Selain 83 kurasi utama dari 19 Rumah Mode di atas, sistem Concierge kami terhubung langsung dengan ',
      emptyDescPrefix:
        'Koleksi yang Anda cari tidak ditampilkan pada 83 etalase utama, namun sistem Concierge kami terhubung langsung dengan ',
      highlightText: '668 tipe parfum tambahan (total 63 Merk Internasional)',
      closingNote:
        'Efisiensi valuasi 20%–30% di bawah ritel butik. Silakan hubungi Concierge kami untuk ketersediaan stok & penawaran harga privat.',
      box1Tag: '+342 SKU TAMBAHAN',
      box1Title: '19 Merk Etalase Web',
      box1Desc:
        'Tipe & varian lain dari 19 merk utama yang belum tampil di etalase.',
      box2Tag: '+326 SKU BARU',
      box2Title: '44 Merk Internasional Baru',
      box2Desc:
        'Koleksi dari 44 merk mewah & niche tambahan di luar daftar web.',
      ctaExploreHouses: 'JELAJAHI & CARI DI 19 HOUSES',
      ctaWhatsapp: 'TANYAKAN VIA WHATSAPP CONCIERGE',
      ctaTelegram: 'TANYAKAN VIA TELEGRAM VIP',
      emptyGenderNoticePrefix: 'Koleksi kategori ',
      emptyGenderNoticeSuffix:
        ' untuk rumah mode ini tidak ditampilkan pada 83 Kurasi Utama etalase web, namun tersedia melalui 668 Tipe Parfum Tambahan (Total 63 Merk):',
    },
    invoiceBanner: {
      scriptCrown: 'Transaction Privée & Sécurisée',
      kicker: 'PRIVATE WEB CHECKOUT SYSTEM',
      title: 'Sudah Mendapatkan Penawaran Harga dari Concierge Kami?',
      description:
        'Bagi klien yang telah menyepakati penawaran dengan Concierge VORVAN, masukkan Kode Tagihan Privat Anda untuk menyelesaikan pembayaran via Transfer Bank Resmi (Mandiri / BNI / BRI), COD Antar Langsung, atau International Payment.',
      openInvoiceBtn: 'Buka Tagihan Privat',
      trackOrderBtn: 'Cek Status Pengiriman',
    },
    preOrder: {
      kicker: 'BESPOKE EUROPEAN & OMANI ALLOCATION',
      title: 'Pre-Order Concierge — Niche & High Perfumery',
      description:
        'Mencari mahakarya olfaktori langka di luar katalog reguler kami? Tim Private Sourcing VORVAN melayani pengadaan langsung untuk rumah parfum niche dunia seperti Xerjoff, Amouage, Parfums de Marly, dan Roja Parfums.',
      estimatedLeadTime: 'Estimasi Kedatangan:',
      quickSelect: 'Pilih Cepat:',
      b2bKicker: 'Kemitraan Korporat & Reseller Kurasi',
      b2bTitle: 'Butuh suplai partai besar (B2B Wholesale / Corporate VIP Gifting)?',
      b2bButton: 'Daftar B2B Wholesale',
      formKicker: 'Formulir Permintaan Alokasi Khusus',
      formTitle: 'Ajukan Pre-Order Niche Concierge',
      clientNameLabel: 'Nama Lengkap Klien *',
      whatsappLabel: 'Nomor WhatsApp Aktif *',
      houseLabel: 'Brand / House *',
      variantLabel: 'Varian Parfum *',
      volumeLabel: 'Ukuran Botol',
      notesLabel: 'Catatan Khusus / Request Alokasi (Opsional)',
      submitBtn: 'Catat Permintaan Pre-Order',
      sendWaBtn: 'Kirim via WA',
    },
    returnPolicy: {
      kicker: 'VORVAN QUALITY INSPECTION & CLIENT PROTECTION CHARTER',
      title: 'Syarat, Ketentuan Pengiriman & Kebijakan Retur',
      subtitle:
        'Demi menjaga integritas produk parfum niche & desainer bernilai tinggi, setiap pengiriman dari Vault VORVAN tunduk pada protokol perlindungan ketat berikut.',
      clausePrefix: 'PASAL',
      deadlineTitle:
        'Batas Waktu Pelaporan Klaim: Maksimal 1×24 Jam Sejak Status Resi “Delivered”',
      deadlineDesc:
        'Kirimkan video unboxing utuh beserta foto Kartu Sertifikat Kurasi & Garansi Resmi (Official Curation & Warranty Card · Concierge Support Card) langsung ke WhatsApp Concierge VORVAN.',
      understandBtn: 'Saya Memahami Ketentuan Ini',
      sealTitles: [
        'I · INTEGRITAS FISIK & ATOMIZER',
        'II · PROTOKOL VIDEO UNBOXING',
        'III · TOLERANSI KARGO INTERNASIONAL',
        'IV · KEBIJAKAN FINAL SALE',
      ],
      clauses: [
        {
          number: '01',
          title: 'Cakupan Klaim Retur (Botol Pecah atau Atomizer Macet Pabrik)',
          description:
            'Pengajuan retur atau penggantian unit baru (1-to-1 Vault Replacement) HANYA berlaku apabila produk diterima dalam kondisi botol kaca pecah selama ekspedisi atau mekanisme semprotan (atomizer/sprayer) macet total akibat cacat produksi pabrik.',
        },
        {
          number: '02',
          title: 'Kewajiban Video Unboxing Utuh Tanpa Jeda / Tanpa Cut',
          description:
            'Setiap pengajuan klaim WAJIB menyertakan rekaman video unboxing utuh (single continuous shot) tanpa jeda, tanpa penyuntingan, dimulai sejak paket ekspedisi masih tersegel utuh dari kurir hingga pengetesan semprotan pertama.',
        },
        {
          number: '03',
          title: 'Toleransi Kondisi Box Luar Akibat Transit Kargo Internasional',
          description:
            'Adanya lipatan halus (minor crease) pada kemasan karton luar akibat tekanan kargo udara internasional merupakan hal wajar dan bukan cacat produk selama segel utama dan flacon di dalamnya sempurna.',
        },
        {
          number: '04',
          title: 'Kebijakan Final Sale (Preferensi Aroma & Ketahanan Wangi)',
          description:
            'Seluruh transaksi bersifat FINAL SALE. Kami tidak menerima pengembalian dana atau tukar guling yang didasarkan pada ketidakcocokan selera aroma pribadi (blind-buy regret) atau persepsi subjektif terhadap ketahanan wangi.',
        },
      ],
    },
    tracking: {
      backToCatalog: 'Kembali ke Katalog Utama',
      vaultLogisticsBadge: 'VORVAN VAULT LOGISTICS & DISPATCH',
      kicker: 'VORVAN AUTOMATED COURIER & SATELLITE TRACKING',
      heading: 'Lacak Status Pengiriman Pesanan Anda',
      subtext:
        'Masukkan Nomor Resi Asli (JNE / J&T Express / SiCepat / Paxel / Pos Indonesia / Anteraja) atau Kode Private Invoice Anda untuk memantau status pengemasan dan pergerakan paket secara real-time.',
      searchPlaceholder: 'Ketik Nomor Resi atau Kode Invoice Anda...',
      searchBtn: 'LACAK STATUS RESI',
      emptyInputError:
        'Mohon masukkan Nomor Resi Pengiriman atau Kode Private Invoice Anda.',
      notFoundPrefix: 'Data pengiriman untuk kode "',
      notFoundSuffix:
        '" tidak ditemukan. Pastikan Nomor Resi atau Kode Invoice sesuai dengan yang dikirimkan oleh Concierge VORVAN.',
      lockedTitle: 'Menunggu Input Nomor Resi / Kode Invoice',
      lockedDescBefore:
        'Demi privasi pengiriman klien VORVAN, rincian penerima dan alamat tujuan hanya ditampilkan setelah Anda memasukkan Nomor Resi atau Kode Invoice pada kolom di atas dan menekan tombol',
      lockedDescBtn: 'LACAK STATUS RESI',
      buyerLabel: 'Nama Pembeli:',
      destinationLabel: 'Tujuan:',
      cardRecipientTitle: 'Penerima & Kota Tujuan',
      cardMethodTitle: 'Jalur Pengiriman & Nomor Resi',
      cardItemTitle: 'Parfum yang Dipesan',
      codMethodValue: 'COD / Serah Terima Tatap Muka Langsung (Tanpa Resi Ekspedisi)',
      codAreaPrefix: 'VIP Hand-Delivery · Area',
      unpaidWaitingLabel: '⏳ Menunggu Penyelesaian Pembayaran',
      paidPackingLabel: '📦 Sedang Dikemas di Vault (Menunggu Input Resi Ekspedisi)',
      awbLabelPrefix: 'No. Resi:',
      vaultSealPrefix: 'Segel Vault:',
      topBadgeA_Cod: 'STATUS: MENUNGGU KONFIRMASI JADWAL COD',
      topBadgeA_Exp: 'STATUS: MENUNGGU PEMBAYARAN',
      topBadgeB: 'STATUS: PEMBAYARAN DITERIMA · SEDANG DIKEMAS',
      topBadgeD_Cod: 'VIP HAND-DELIVERY (COD) · DELIVERED',
      topBadgeD_ExpPrefix: 'RESI ASLI',
      topBadgeC_Cod: 'METODE PENYERAHAN: VIP HAND-DELIVERY (COD)',
      topBadgeC_ExpPrefix: 'RESI ASLI',
      mainBoxA_CodTitle:
        '⏳ Menunggu Konfirmasi Persetujuan S&K & Jadwal COD pada Halaman Invoice',
      mainBoxA_ExpTitle:
        '⏳ Silakan Selesaikan Pembayaran & Unggah Bukti Transfer pada Halaman Invoice',
      mainBoxA_CodDescPrefix: 'Pesanan VIP Hand-Delivery (COD) Anda untuk area',
      mainBoxA_CodDescMid:
        'telah tercatat di Vault VORVAN. Silakan buka Halaman Invoice untuk mencentang persetujuan Klausul S&K dan mengonfirmasi jadwal pertemuan tatap muka bersama Kurir VIP VORVAN.',
      mainBoxA_ExpDescPrefix: 'Pesanan Anda telah tercatat di Vault VORVAN dengan kurir',
      mainBoxA_ExpDescSuffix:
        '. Silakan selesaikan pembayaran dan unggah foto/screenshot bukti transfer pada halaman Invoice agar unit segera dikemas dan diserahkan ke pihak ekspedisi.',
      openInvoiceCodBtn: '[ BUKA HALAMAN INVOICE UNTUK KONFIRMASI COD -> ]',
      openInvoicePayBtn: '[ BUKA HALAMAN INVOICE UNTUK PEMBAYARAN -> ]',
      mainBoxB_Title:
        '📦 Pembayaran Terverifikasi — Pesanan Sedang Dikemas di Vault & Menunggu Nomor Resi Ekspedisi',
      mainBoxB_Desc1:
        'Bukti pembayaran Anda telah diterima oleh Concierge VORVAN. Saat ini unit sedang melalui inspeksi akhir, pengemasan Double-Wall Thermal Box, dan menunggu nomor resi asli',
      mainBoxB_Desc2:
        '. Begitu Nomor Resi diinput oleh Admin, tahapan pengiriman akan otomatis berpindah ke Dalam Perjalanan menuju',
      mainBoxB_Desc3: '.',
      mainBoxC_CodPrefix: '🚚 Dalam Pengantaran Kurir VIP COD menuju',
      mainBoxC_ExpPrefix: '🚚 Paket Sedang Dalam Perjalanan Menuju',
      mainBoxC_CodDesc1:
        'Pesanan ini dijadwalkan untuk penyerahan tatap muka langsung (Face-to-Face Hand-Delivery) bersama',
      mainBoxC_CodDesc2:
        'Unit sedang dalam pengantaran oleh Kurir VIP COD VORVAN menuju lokasi penerima.',
      mainBoxC_ExpDesc1: 'Paket Anda telah diserahkan ke ekspedisi',
      mainBoxC_ExpDesc2: 'dengan Nomor Resi Asli',
      mainBoxC_ExpDesc3: 'dan sedang dalam perjalanan menuju',
      mainBoxD_Title: '✅ PAKET TELAH DITERIMA OLEH PEMBELI — SELESAI',
      mainBoxD_DescPrefix: 'Paket untuk',
      mainBoxD_DescIn: 'di',
      mainBoxD_CodSuffix:
        'telah diserahterimakan secara langsung melalui layanan VIP Hand-Delivery VORVAN.',
      mainBoxD_ExpSuffix1: 'melalui ekspedisi',
      mainBoxD_ExpSuffix2: 'telah tiba dan diterima dengan baik.',
      liveSatellitePrefix: 'LIVE COURIER SATELLITE LINK',
      liveSatelliteDesc1: 'Terhubung langsung dengan sistem pelacakan resmi',
      liveSatelliteDesc2: '. Klik tombol di samping untuk menyalin Nomor Resi Asli (',
      liveSatelliteDesc3: ') secara otomatis dan membuka radar pelacakan real-time resmi.',
      copyResiBtn: 'Salin No. Resi',
      copiedResiBtn: 'Resi Tersalin!',
      liveFetchingPrefix: 'Menghubungkan ke server real-time',
      liveHistoryTitlePrefix: 'Riwayat Perjalanan Paket Real-Time Server',
      liveServicePrefix: 'Layanan:',
      tableDateHeader: 'Tanggal & Jam',
      tableLocationHeader: 'Posisi Gudang / Lokasi',
      tableStatusHeader: 'Keterangan Status Kurir',
      codProtocolHeading: 'PROTOKOL RESMI VIP HAND-DELIVERY VORVAN',
      unboxingWarningHeading: 'PERINGATAN RESMI GARANSI VAULT VORVAN',
      stagesSectionTitle:
        'Smart Auto-Tracking Tahapan Pengiriman & Quality Control VORVAN',
      realtimeSyncBadge: '● Sinkronisasi Waktu Otomatis (Real-Time Progression)',
      verifiedLogisticsFooter: 'Terverifikasi Sistem Logistik Otomatis VORVAN',
      archiveFooterBadge: 'Private Fragrance Curation · Direct International Archive',
    },
    invoice: {
      backToCatalog: 'Kembali ke Katalog Utama',
      securityBadge: 'VORVAN ENCRYPTED PRIVATE SETTLEMENT',
      gateKicker: 'AKSES DOKUMEN TAGIHAN PRIVAT VORVAN',
      gateHeading: 'Masukkan Kode Private Invoice Anda',
      gateSubtext:
        'Ketik kode tagihan resmi yang diterbitkan oleh Concierge VORVAN untuk membuka rincian pesanan & instruksi pembayaran.',
      gatePlaceholder: 'Ketik Kode Invoice (mis. INV-VRV-...)',
      gateSubmitBtn: 'BUKA TAGIHAN',
      emptyCodeError: 'Mohon masukkan Kode Tagihan Privat Anda terlebih dahulu.',
      notFoundPrefix: 'Dokumen tagihan untuk kode "',
      notFoundSuffix:
        '" tidak ditemukan. Demi privasi pelanggan VORVAN, hanya dokumen dengan Kode Private Invoice resmi yang valid yang dapat dibuka.',
      marqueeTitle: 'AUTHORIZED PAYMENT & SETTLEMENT CHANNELS',
      lockedTitle: 'Dokumen Tagihan Terkunci demi Privasi Klien',
      lockedDescBefore:
        'Demi menjaga kerahasiaan data transaksi kolektor VORVAN, rincian tagihan hanya ditampilkan setelah Anda memasukkan Kode Tagihan Privat di atas dan menekan tombol',
      lockedDescAfter:
        ', atau melalui tautan khusus yang dikirimkan oleh Concierge kami.',
      dossierKicker: 'VORVAN PRIVATE CLIENT INVOICE',
      privateInvoicePrefix: 'Tagihan Privat',
      issuedAtPrefix: 'Diterbitkan pada',
      validUntilPrefix: 'Berlaku hingga',
      statusPaid: 'PAID · LUNAS TERVERIFIKASI',
      statusPending: 'MENUNGGU PEMBAYARAN',
      personInChargeLabel: 'Penanggung Jawab:',
      downloadPdfBtnUnlocked: '📥 UNDUH DOKUMEN INVOICE RESMI (PDF)',
      downloadPdfBtnLocked:
        '🔒 UNDUH DOKUMEN INVOICE RESMI PDF (TERBUKA SETELAH PEMBAYARAN)',
      billedToLabel: 'Ditujukan Kepada (Private Buyer)',
      sealQualityLabel: 'Inspeksi Kualitas Segel & Jaminan Fisik Vault',
      sealCertificationLine:
        'Private Fragrance Curation · Direct International Archive · Segel & Sertifikat Kurasi Resmi VORVAN',
      tableSectionTitle: 'Rincian Alokasi Flacon Parfum',
      colDescription: 'Deskripsi Koleksi',
      colSize: 'Ukuran',
      colArchiveCode: 'Kode Arsip',
      colQty: 'Qty',
      colSubtotal: 'Harga Satuan',
      archiveCodePrefix: 'KODE ARSIP:',
      retailValuationLabel: 'Valuasi Ritel Resmi Butik (Indonesia)',
      curationPrivilegePrefix: 'Privilege Kurasi VORVAN (Diskon',
      subtotalSealedLabel: 'Subtotal Koleksi Parfum (Full-Size Sealed)',
      extraPrivilegeLabel: '✨ Ekstra Privilese Transaksi Hari Ini (VIP Voucher):',
      shippingDefaultLabel: 'Pengiriman Berasuransi & Double-Wall Thermal Box',
      complimentaryLabel: 'COMPLIMENTARY (Rp 0)',
      agreedTotalLabel: 'TOTAL NOMINAL DISEPAKATI',
      idrApproxPrefix: '≈',
      paymentSectionKicker: 'OFFICIAL SETTLEMENT CHANNELS · VORVAN OFFICIAL CONCIERGE',
      paymentSectionTitle: 'Pilih Metode Pembayaran Resmi VORVAN',
      legalHeaderTitle:
        '⚖️ Ketentuan Transaksi, Kebijakan Final Sale & Pelepasan Klaim',
      legalToggleShow: 'Baca Klausul Lengkap ▾',
      legalToggleHide: 'Tutup Ringkasan ▴',
      legalClauses: [
        {
          title: '1. Status Kurasi Independen (Private Fragrance Curation):',
          body: 'Pembeli memahami dan menyetujui bahwa VORVAN beroperasi sebagai kurator independen melalui jalur Direct International Curation (pengadaan langsung lintas negara non-afiliasi ritel mal lokal), di mana efisiensi harga 20%–30% merupakan keuntungan langsung dari pemangkasan rantai distribusi konvensional tersebut.',
        },
        {
          title: '2. Pelepasan Klaim Subjektif Aroma & Perspektif Pribadi (Olfactory Waiver):',
          body: 'Persepsi terhadap aroma (notes), proyeksi (sillage), ketahanan (longevity), variasi karakter antar-batch produksi (maceration), maupun perspektif atau ekspektasi subjektif pribadi Pembeli BUKAN merupakan cacat produk. Reaksi kimia parfum pada pH kulit dan suhu tubuh tiap individu bersifat unik, sehingga VORVAN menolak segala bentuk klaim, komplain, retur, refund, maupun gugatan yang didasarkan pada masalah aroma atau penilaian subjektif pribadi.',
        },
        {
          title: '3. Kebijakan Final Sale (Non-Returnable & Non-Refundable):',
          body: 'Demi standar higienitas, seluruh transaksi bersifat FINAL SALE. Produk yang telah dibuka segel plastiknya (cellophane wrap) atau telah disemprotkan tidak dapat ditukar atau dikembalikan dengan alasan apa pun.',
        },
        {
          title: '4. Garansi Pengiriman & Fungsi Sprayer (Wajib Video Unboxing):',
          body: 'Garansi penggantian unit baru berlaku penuh apabila: (a) botol pecah saat ekspedisi, (b) kendala fungsi semprotan (sprayer/atomizer macet atau tidak dapat menyemprot saat pertama kali dicoba), atau (c) kesalahan pengiriman varian oleh tim VORVAN. Syarat klaim cukup melampirkan Video Unboxing Tanpa Jeda/Edit (Uncut 360°) sejak paket masih tersegel rapat hingga pengetesan semprotan pertama, maksimal 1x24 jam setelah status resi Delivered.',
        },
        {
          title: '5. Kesepakatan Layanan & Kenyamanan Transaksi:',
          body: 'Dengan mencentang kotak persetujuan di bawah ini dan melanjutkan pembayaran, Pembeli menyatakan telah memahami karakteristik produk serta menyetujui seluruh ketentuan layanan, kebijakan Final Sale, dan prosedur garansi VORVAN di atas secara sadar sebagai kesepakatan transaksi yang sah.',
        },
      ],
      clickwrapAgreementText:
        'SAYA TELAH MEMBACA, MEMAHAMI, DAN MENYETUJUI SECARA SADAR SELURUH KETENTUAN FINAL SALE, KEBIJAKAN NON-RETUR, SERTA PELEPASAN KLAIM SUBJEKTIF AROMA & PERSPEKTIF PRIBADI VORVAN DI ATAS.',
      legalAgreedLogPrefix: '✓ Persetujuan Layanan Elektronik Tercatat:',
      tab1Kicker: 'METODE 1 · TRANSFER BANK RESMI (INDONESIA)',
      tab1Subtitle: 'Bank Mandiri, BNI, BRI & QRIS Instan',
      tabCodKicker: 'PRIVATE COURIER — COD / PRIVATE HAND-DELIVERY',
      tabCodSubtitle: 'COD / PRIVATE HAND-DELIVERY (AREA TERDEKAT)',
      tab2Kicker: 'METODE 2 · INTERNATIONAL PAYMENT (PAYPAL & SWIFT)',
      tab2Subtitle: 'PayPal QR & Rekening Valas SWIFT Wire',
      lockedPaymentTitle: 'Saluran Pembayaran & Konfirmasi Terkunci',
      lockedPaymentDescBefore:
        'Silakan centang kotak persetujuan Syarat & Ketentuan di atas terlebih dahulu untuk membuka',
      lockedPaymentDescBold: 'Rincian Rekening Resmi & Pembayaran',
      lockedPaymentDescAfter: 'serta Tombol Konfirmasi Pembayaran.',
      codPanelKicker: 'LAYANAN KURIR INTERNAL VORVAN · SERAH TERIMA LANGSUNG',
      codPanelTitle: 'COD / Private Hand-Delivery (Khusus Jangkauan Area Terdekat)',
      codPanelDesc:
        'Layanan pengantaran eksklusif langsung oleh tim internal VORVAN ke lokasi Anda (khusus jangkauan area terdekat sesuai kesepakatan). Anda dapat memeriksa fisik unit secara langsung dan melakukan pembayaran saat serah terima.',
      codBullet1: 'Inspeksi Fisik Botol & Segel Vault Langsung di Tempat',
      codBullet2: 'Pembayaran Saat Serah Terima Unit',
      officialLabel: '(RESMI)',
      nationalTransferLabel: 'Transfer Nasional',
      accountNumberLabel: 'Nomor Rekening:',
      holderPrefix: 'a.n',
      copyAccountBtn: 'Salin Nomor Rekening',
      copiedAccountPrefix: 'Nomor Rekening Tersalin!',
      qrisNoteBefore: 'Untuk pembayaran menggunakan',
      qrisNoteBold: 'QRIS Instan (masa aktif 2 menit)',
      qrisNoteAfter:
        ', silakan hubungi Concierge via WhatsApp/Telegram agar kode QR diterbitkan secara real-time.',
      paypalQrKicker: 'SCAN QR CODE PAYPAL RESMI',
      paypalMerchantTitle: 'VORVAN PayPal Merchant',
      paypalOfficialLabel: 'Akun PayPal Resmi:',
      paypalCopyEmailBtn: 'Salin Email PayPal Resmi',
      paypalCopiedEmailBtn: 'Email PayPal Tersalin!',
      swiftKicker: 'INTERNATIONAL BANK WIRE (SWIFT)',
      swiftTitle: 'Rekening Valas & Transfer Internasional',
      copySwiftBtn: 'Salin Data SWIFT',
      copiedSwiftBtn: 'Tersalin!',
      proofKicker: 'TAHAP VERIFIKASI WAJIB · VORVAN VAULT',
      proofHeading:
        '📤 Upload Bukti Pembayaran (Wajib Foto/Screenshot Transfer)',
      proofVerifiedBadge: 'Bukti Terverifikasi',
      proofDesc:
        'Untuk membuka tombol Konfirmasi WhatsApp & Telegram di bawah ini, silakan unggah foto struk ATM, bukti transfer m-banking, atau mutasi pembayaran Anda. File otomatis dikompresi ringan & tersimpan langsung ke sistem Web Admin VORVAN.',
      proofCompressing: 'Mengompres & Menyimpan Bukti Transfer...',
      proofReupload: 'Ganti / Unggah Ulang Bukti Transfer Baru',
      proofSelectBtn: 'Pilih Foto Struk / Screenshot Bukti Transfer',
      proofViewBtn: 'Lihat Bukti Bayar',
      proofReadyTitle: 'Foto Bukti Transfer Siap Digunakan',
      proofUploadedAtPrefix: 'Waktu Unggah:',
      proofUnlockedHint:
        '✓ Tombol konfirmasi WhatsApp & Telegram di bawah telah terbuka!',
      bottomConfirmTitle:
        'Sudah Melakukan Pembayaran atau Siap Konfirmasi Pesanan?',
      bottomTrackLink: 'Lacak Status Resi Pengiriman →',
      waLockedCod: 'KONFIRMASI JADWAL COD VIA WHATSAPP (TERKUNCI)',
      waLockedRegular: 'Konfirmasi Pembayaran via WhatsApp (Terkunci)',
      waReadyCod: 'KONFIRMASI JADWAL COD VIA WHATSAPP',
      waNeedProof: '🔒 Upload Bukti Transfer Untuk Membuka Konfirmasi WA',
      waReadyRegular: 'Konfirmasi Bukti Bayar via WhatsApp',
      tgLockedCod: 'KONFIRMASI VIA TELEGRAM',
      tgLockedRegular: 'Konfirmasi Pembayaran via Telegram',
      tgReadyCod: 'KONFIRMASI VIA TELEGRAM',
      tgNeedProof: '🔒 Upload Bukti Transfer Untuk Membuka Konfirmasi Telegram',
      tgReadyRegular: 'Konfirmasi Bukti Bayar via Telegram',
      lightboxTitlePrefix: 'Foto Bukti Pembayaran',
      lightboxCloseBtn: 'Tutup',
      pdfDownloadingSuccessPrefix: '✓ File PDF resmi',
      pdfDownloadingFallback:
        'Preview dokumen terbuka — klik "Unduh PDF Lagi" jika perangkat Anda meminta konfirmasi ulang.',
      methodLabelBank: 'Transfer Bank Resmi (Mandiri / BNI / BRI)',
      methodLabelCod: 'COD / Private Hand-Delivery',
      methodLabelIntl: 'International Payment (PayPal / SWIFT)',
    },
    officialPdf: {
      modalHeaderTitle: 'Preview Dokumen Invoice Resmi (Standar A4)',
      preparingBtn: 'Menyiapkan PDF...',
      downloadAgainBtn: 'Unduh PDF Lagi',
      generatingBannerPrefix: 'Sedang menyusun dokumen PDF A4',
      docKicker: 'DOKUMEN TAGIHAN RESMI (OFFICIAL INVOICE)',
      issuedPrefix: 'Tanggal Terbit:',
      validPrefix: 'Berlaku Hingga:',
      statusAuthTitle: 'STATUS OTORISASI DOKUMEN',
      issuedForTitle: 'DITERBITKAN UNTUK (PRIVATE BUYER)',
      shippingMethodTitle: 'METODE PENGIRIMAN & LOGISTIK RESMI',
      trackingNoTitle: 'NOMOR RESI PENGIRIMAN:',
      valuationSectionTitle: 'Rincian Valuasi & Alokasi Koleksi Resmi',
      colDesc: 'Deskripsi Koleksi',
      colQty: 'Qty',
      colRetail: 'Ritel Butik',
      colPrivilege: 'Privilege Kurasi',
      colCuratedPrice: 'Harga Kurasi',
      discountWord: 'Diskon',
      retailCompareLabel: 'Harga Ritel Butik Resmi (Pembanding)',
      vorvanPrivilegePrefix: 'Privilege Kurasi VORVAN',
      subtotalCuratedLabel: 'Subtotal Nilai Koleksi Terkurasi',
      extraVoucherLabel: 'Voucher Tambahan / Ekstra Privilese VIP',
      shippingInsuranceLabel: 'Ongkos Kirim Berasuransi & Packaging Protektif',
      complimentaryLabel: 'COMPLIMENTARY (Rp 0)',
      officialTotalLabel: 'TOTAL TAGIHAN RESMI',
      legalFooterTitle: 'CATATAN LEGAL, STANDAR KURASI & GARANSI LAYANAN VORVAN',
      buyerConsentRecordedPrefix:
        '✓ Persetujuan Elektronik Pembeli Tercatat:',
      buyerConsentPending:
        'Persetujuan Elektronik Pembeli: Menunggu centang S&K pada Portal Invoice VORVAN',
      legalNote1Title: '1. Direct International Curation:',
      legalNote1Body:
        'Setiap flacon dikurasi langsung dari arsip internasional resmi dengan inspeksi segel Vault berlapis.',
      legalNote2Title: '2. Garansi Unboxing 360° Tanpa Jeda (1×24 Jam):',
      legalNote2Body:
        'Klaim kerusakan/ketidaksesuaian wajib disertai video unboxing utuh 360° tanpa potongan dalam 1×24 jam sejak paket diterima.',
      legalNote3Title: '3. Kebijakan Final Sale:',
      legalNote3Body:
        'Transaksi bersifat Final Sale & Non-Retur untuk preferensi aroma pribadi atau pembatalan sepihak.',
    },
    emailGateway: {
      kicker: 'VORVAN PRIVATE CLIENT REGISTRY',
      title: 'Akses Kuotasi Privat & Katalog Concierge',
      desc: 'Masukkan alamat email Anda satu kali (tanpa kata sandi) untuk membuka jalur penawaran harga eksklusif WhatsApp & Telegram VIP VORVAN.',
      continuingFor: 'Melanjutkan Penawaran Untuk:',
      emailLabel: 'Alamat Email Klien',
      emailPlaceholder: 'nama.anda@domain.com',
      submitBtn: 'Buka Akses Concierge Sekarang',
      footerNoteBefore:
        'Log pendaftaran klien disinkronkan secara otomatis ke sistem email resmi',
      footerNoteAfter:
        'untuk pengiriman Private Invoice & nomor resi pengiriman.',
      invalidEmailFallback: 'Format alamat email belum sesuai.',
    },
    b2bModal: {
      kicker: 'VORVAN TRADE & PRIVATE SOURCING',
      title: 'Pendaftaran Kemitraan B2B Wholesale / Private Sourcing',
      successTitlePrefix: 'Pengajuan Kemitraan B2B Berhasil Diterima',
      successDesc1: 'Terima kasih,',
      successDesc2: 'dari',
      successDesc3:
        '. Tim Trade Director VORVAN akan mengirimkan katalog harga grosir (Tiered Allocation Sheet) ke',
      doneBtn: 'Selesai & Kembali',
      companyLabel: 'Nama Butik / Perusahaan *',
      companyPlaceholder: 'PT / Nama Bisnis Anda',
      picLabel: 'Nama Penanggung Jawab (PIC) *',
      picPlaceholder: 'Nama Lengkap PIC',
      contactLabel: 'WhatsApp Bisnis / Email Korporat *',
      contactPlaceholder: '0811xxxx / procurement@company.id',
      cityLabel: 'Kota Domisili *',
      cityPlaceholder: 'Jakarta / Surabaya / Bali / Medan',
      tierLabel: 'Kategori Kemitraan',
      volumeLabel: 'Estimasi Kuantitas Bulanan',
      cancelBtn: 'Batal',
      submitBtn: 'Kirim Pendaftaran Kemitraan B2B',
      errorFallback: 'Mohon lengkapi seluruh data kemitraan.',
    },
    footer: {
      brandDescription:
        'Butik kurasi parfum mewah & private olfactory concierge. Seluruh merek dagang dan nama rumah parfum adalah milik masing-masing pemegang hak cipta. VORVAN menerapkan inspeksi kualitas segel Vault berlapis, standar presisi Full-Size Sealed, serta jaminan keamanan pengiriman & fisik flacon pada setiap unit yang keluar dari ruang penyimpanan kami.',
      quickTrackTitle: 'Lacak Pengiriman Cepat',
      quickTrackSubtitle:
        'Masukkan nomor resi VORVAN atau nomor Private Invoice Anda:',
      quickTrackBtn: 'Cek Resi',
      clientServicesTitle: 'Layanan Klien',
      explore11Houses: 'Eksplorasi 19 Rumah Parfum',
      apexShowcase: 'Apex Prestige Showcase',
      privateInvoiceLink: 'Private Invoice Resmi',
      returnPolicyLink: 'Kebijakan Retur & Klaim',
      conciergeB2bTitle: 'Concierge & B2B',
      emailConciergeAccess: 'Akses Email Concierge',
      customerEmailLog: 'Log Email Customer',
      b2bWholesaleLink: 'B2B Wholesale / Private Sourcing',
      contactConciergeWa: 'Hubungi Concierge WA',
      instagramLabel: 'Instagram @vorvanofficial',
      whatsappLabel: 'WhatsApp Concierge',
      telegramLabel: 'Telegram VIP Concierge',
      rightsReserved: 'All Rights Reserved.',
    },
  },
  EN: {
    nav: {
      showroom: 'Showroom',
      preOrder: 'Pre-Order',
      trackOrder: 'Track Order',
      privateInvoice: 'Private Invoice',
      returnPolicy: 'Return Policy',
      inquireWa: 'Inquire via WhatsApp',
      mobileShowroom: 'SHOWROOM',
      mobileApex: 'APEX',
      mobileUrban: 'URBAN',
      mobileHouses: '19 HOUSES',
      mobileTrack: 'TRACK',
      mobileInvoice: 'INVOICE',
      conciergeWaShort: 'CONCIERGE WA',
      emailToastClose: 'Close ✕',
      emailRegisteredSuccess:
        'Private quotation access unlocked. Your email has been registered in the VORVAN Concierge system.',
      liveExchangeRate: 'LIVE EXCHANGE RATE',
      languageMenuTitle: 'Language & Auto Currency',
      rateUpdatedPrefix: 'Active Rate:',
    },
    splash: {
      vaultWhisper: 'PRIVATE OLFACTORY VAULT · MMXXVI',
      scriptCrown: 'La Maison de Haute Parfumerie',
      welcomeTitle: 'WELCOME TO VORVAN',
      tagline: 'LIFESTYLE FOR EVERYONE',
      enterVaultBtn: 'ENTER PRIVATE VAULT',
      bottomNote: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
    },
    hero: {
      scriptCrown: 'La Collection Privée d’Europe',
      kickerLeft: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
      kickerRight: 'LIFESTYLE FOR EVERYONE',
      headline:
        'The Exclusive Gateway to World-Class Olfactory Masterpieces Beyond Conventional Retail.',
      narrativePrefix: 'Welcome to the private curation vault of ',
      narrativeMiddle:
        '. We source iconic creations from Europe’s most revered couture houses and niche ateliers through bespoke private quotation (',
      narrativePriceOnRequest: 'Price on Request',
      narrativeSuffix:
        '), multi-layered Vault seal quality inspection, Full-Size Sealed precision standard, and guaranteed shipping & flacon physical integrity.',
      ctaExploreHouses: 'Explore 19 Fragrance Houses',
      ctaPrivateInvoice: 'Open Private Invoice',
    },
    directCuration: {
      scriptCrown: 'L’Art de la Curation Internationale Directe',
      kicker: 'DIRECT INTERNATIONAL CURATION • TRANSPARENT SOURCING',
      title: 'The Direct Curation Privilege',
      subtitle:
        'Direct International Curation — achieving a 20%–30% valuation efficiency below boutique retail by bypassing conventional distribution chains and luxury mall lease markups.',
      belowRetailBadge: 'BELOW OFFICIAL RETAIL VALUATION',
      pillars: [
        {
          index: '01',
          subtitle: 'BYPASSING BLOATED RETAIL CHAINS',
          title: 'Global Supply Arbitrage',
          description:
            'Direct allocation from authorized European distribution hubs without luxury shopping mall lease markups or middlemen.',
        },
        {
          index: '02',
          subtitle: 'CURATED EUROPEAN ALLOCATIONS',
          title: 'Uncompromising Vault Selection',
          description:
            'Every flacon undergoes archive reference verification, factory seal inspection, and climate-controlled storage inside the VORVAN Vault.',
        },
        {
          index: '03',
          subtitle: 'CURATION PRIVILEGE 20% – 30%',
          title: 'Rational & Exclusive Valuation',
          description:
            'Presenting Private Fragrance Curation collections through Direct International Curation from world fashion houses with a 20% to 30% valuation differential below conventional mall boutiques and official websites.',
        },
      ],
    },
    ticker: {
      title: 'CURATED FRAGRANCE HOUSES',
      cities: 'Paris · Grasse · Milan · London · Florence · New York · Stockholm',
    },
    explorer: {
      scriptCrown: 'La Navigation Olfactive Privée',
      kicker: 'BESPOKE OLFACTORY NAVIGATION · BRAND → GENDER → PARFUM',
      title: 'Explore World Fragrance Houses',
      subtitle:
        'Select your preferred couture house or niche atelier, choose a wearer profile, and inspect our curated flacons with full olfactory pyramids.',
      activeMaison: 'Active Maison',
      allCollectionLabel: 'ALL COLLECTIONS',
      allCollectionSub: 'Complete curation for this maison',
      priceOnRequestNote: 'Price on Request · Private Concierge Quotation',
      searchPlaceholder:
        'Search perfume or house across 19 Houses (e.g., Baccarat, Aventus, Bvlgari, Xerjoff)...',
      searchAriaLabel: 'Search fragrance or brand in 19 Houses',
      clearSearchAriaLabel: 'Clear search query',
      allRibbonLabel: 'ALL',
      awaitingHintBeforeBrand: 'Please tap category',
      awaitingHintMiddle: 'on the bar above to reveal the flacon showcase.',
      awaitingHintOr: 'or',
      awaitingHintAfter: '',
      emptyGenderCategoryLabel: 'CATEGORY',
      emptyGenderSeeAllBtn: '[ VIEW ALL COLLECTIONS ]',
      emptyGenderWaBtn: '[ ASK WA CONCIERGE ]',
      genderSubtitles: {
        GENTLEMAN: 'Masculine Architecture, Noble Woods & Sovereign Spices',
        FEMME: 'Couture Grace, Grasse Florals & Sensual Amber',
        UNISEX: 'Artistic Alchemy Beyond Gender Boundaries',
      },
    },
    card: {
      olfactoryDossier: 'Olfactory Dossier',
      olfactoryArchitecture: 'Olfactory Architecture',
      compactNotes: 'Compact Notes',
      detailPyramid: 'Full Pyramid',
      openingAccord: 'Opening Accord',
      coreIdentity: 'Core Identity',
      privateValuation: 'Private Valuation',
      priceOnRequest: 'Price on Request',
      inquireViaWhatsapp: 'Inquire Offer via WhatsApp',
      retailBoutiqueLabel: 'Boutique Retail:',
      privilegeBadge: 'Privilege 20%–30% OFF',
      inquireFinalPrice: 'Request Final Price via Concierge',
      inquireBtnShort: 'INQUIRE PRICE',
      tgTooltip: 'Inquire Price via Telegram VIP (@vorvanofficial)',
    },
    dossier: {
      headerTitle: 'VORVAN Olfactory Dossier',
      archiveRefPrefix: 'ARCHIVE REF',
      closeAria: 'Close Olfactory Dossier',
      masterPerfumer: 'Master Perfumer',
      concentration: 'Concentration',
      olfactorySillage: 'Olfactory Sillage & Presence',
      recommendedWearing: 'Recommended Wearing',
      pyramidTitle: 'Olfactory Pyramid (Top · Heart · Base Notes)',
      topNotesLabel: 'Top Notes · First Impression',
      heartNotesLabel: 'Heart Notes · Core Identity',
      baseNotesLabel: 'Base Notes · Drydown & Sillage Trail',
      noteLabel:
        'Note to Concierge (Optional — e.g., gift box request or express dispatch):',
      notePlaceholder:
        'Example: Please confirm Vault stock allocation & Private Web Invoice options...',
      waCta: 'WhatsApp Concierge',
      tgCta: 'Telegram VIP Concierge',
      trustBadge1: 'Private Fragrance Curation · Direct International Archive',
      trustBadge2: '20%–30% Valuation Privilege & Private Hand-Delivery COD Option',
    },
    tiers: {
      apexScript: 'Les Extraits Souverains',
      apexKicker: '01. CURATED TIER I · HAUTE NICHE & ARTISANAL EXTRAITS',
      apexTitle: 'APEX PRESTIGE',
      apexSubtitle:
        'Four pillars of supreme olfactory luxury. Crafted for collectors demanding rare raw materials, unforgettable sillage, and absolute prestige.',
      urbanScript: 'L’Élégance Métropolitaine',
      urbanKicker: '02. CURATED TIER II · MODERN METROPOLITAN ICONS',
      urbanTitle: 'URBAN SIGNATURES',
      urbanSubtitle:
        'Contemporary classics from leading European fashion houses. Versatile, commanding signatures from boardroom to evening gala.',
      exploreUrbanBtn: 'EXPLORE 02. URBAN SIGNATURES →',
      exploreAll83Btn: 'EXPLORE ALL 83 CURATIONS IN 19 HOUSES →',
    },
    extendedArchive: {
      scriptCrown: 'L’Archive Privée Étendue',
      badge: '✨ EXTENDED VAULT ARCHIVE',
      showroomTitle: '83 Main Curations & 668 Extended World Collections',
      catalogFooterTitle: 'Looking for a Fragrance or Variant Not Listed Above?',
      emptySearchTitleWithKeywordPrefix: 'Search "',
      emptySearchTitleWithKeywordSuffix: '" Available via Private Concierge',
      emptySearchTitleFallback:
        '668 Extended Collections Across 63 International Brands',
      showroomDescPrefix:
        'Explore 83 Main Curations from 19 European Fashion Houses in our showcase. If your desired scent is not listed, our Concierge connects directly to ',
      footerDescPrefix:
        'Beyond the 83 Main Curations from 19 Houses above, our Concierge connects directly to ',
      emptyDescPrefix:
        'Your requested fragrance is outside our 83 Main Curations showcase, yet our Concierge connects directly to ',
      highlightText: '668 Extended Collections (63 International Brands)',
      closingNote:
        'Valuation privilege 20%–30% below boutique retail. Contact our Concierge for live stock & private quotation.',
      box1Tag: '+342 ADDITIONAL SKUs',
      box1Title: '19 Web Showcase Brands',
      box1Desc:
        'Additional editions & variants from our 19 flagship houses not yet shown on the web.',
      box2Tag: '+326 NEW SKUs',
      box2Title: '44 New International Brands',
      box2Desc:
        'Curated flacons from 44 additional luxury & niche houses outside the web list.',
      ctaExploreHouses: 'EXPLORE & SEARCH 19 HOUSES',
      ctaWhatsapp: 'INQUIRE VIA WHATSAPP CONCIERGE',
      ctaTelegram: 'INQUIRE VIA TELEGRAM VIP',
      emptyGenderNoticePrefix: 'The ',
      emptyGenderNoticeSuffix:
        ' category for this maison is not listed in our 83 Main Curations web showcase, yet is accessible via our 668 Extended Collections (63 International Brands):',
    },
    invoiceBanner: {
      scriptCrown: 'Transaction Privée & Sécurisée',
      kicker: 'PRIVATE WEB CHECKOUT SYSTEM',
      title: 'Already Received a Bespoke Quotation from Our Concierge?',
      description:
        'Enter your dedicated Private Invoice code issued by VORVAN Official Concierge to settle via Official Bank Transfer (Mandiri / BNI / BRI), Private COD Hand-Delivery, or International PayPal & SWIFT.',
      openInvoiceBtn: 'Open Private Invoice',
      trackOrderBtn: 'Track Shipment Status',
    },
    preOrder: {
      kicker: 'BESPOKE EUROPEAN & OMANI ALLOCATION',
      title: 'Pre-Order Concierge — Niche & High Perfumery',
      description:
        'Seeking a rare olfactory masterpiece beyond our regular showroom? VORVAN Private Sourcing arranges direct boutique allocations from Xerjoff, Amouage, Parfums de Marly, and Roja Parfums.',
      estimatedLeadTime: 'Estimated Arrival:',
      quickSelect: 'Quick Select:',
      b2bKicker: 'Corporate & Curated Reseller Partnership',
      b2bTitle: 'Require volume allocation (B2B Wholesale / Corporate VIP Gifting)?',
      b2bButton: 'Register B2B Wholesale',
      formKicker: 'Bespoke Allocation Request Form',
      formTitle: 'Submit Niche Pre-Order Request',
      clientNameLabel: 'Client Full Name *',
      whatsappLabel: 'Active WhatsApp Number *',
      houseLabel: 'Brand / House *',
      variantLabel: 'Fragrance Variant *',
      volumeLabel: 'Bottle Size',
      notesLabel: 'Special Notes / Allocation Request (Optional)',
      submitBtn: 'Log Pre-Order Request',
      sendWaBtn: 'Send via WA',
    },
    returnPolicy: {
      kicker: 'VORVAN QUALITY INSPECTION & CLIENT PROTECTION CHARTER',
      title: 'Shipping Terms, Physical Integrity & Return Charter',
      subtitle:
        'To safeguard the integrity of high-value niche and designer flacons, every shipment from the VORVAN Vault adheres to the following protection protocol.',
      clausePrefix: 'CLAUSE',
      deadlineTitle:
        'Claim Reporting Window: Maximum 1×24 Hours After “Delivered” Status',
      deadlineDesc:
        'Submit your uncut unboxing video along with a photo of the Official Curation & Warranty Card (Concierge Support Card) directly to VORVAN WhatsApp Concierge.',
      understandBtn: 'I Acknowledge This Charter',
      sealTitles: [
        'I · PHYSICAL & ATOMIZER INTEGRITY',
        'II · UNBOXING VIDEO PROTOCOL',
        'III · INTERNATIONAL CARGO TOLERANCE',
        'IV · FINAL SALE POLICY',
      ],
      clauses: [
        {
          number: '01',
          title:
            'Return Eligibility (Shattered Flacon or Factory Defective Atomizer)',
          description:
            '1-to-1 Vault Replacement applies EXCLUSIVELY if the glass flacon arrives shattered in transit or if the sprayer/atomizer is completely non-functional due to factory defect.',
        },
        {
          number: '02',
          title: 'Mandatory Continuous Uncut Unboxing Video',
          description:
            'Every claim MUST include a single continuous, unedited unboxing video starting from the sealed courier parcel showing the waybill, Official Curation & Warranty Card, and first spray test.',
        },
        {
          number: '03',
          title: 'International Air Cargo Outer Box Crease Tolerance',
          description:
            'Minor creases on outer cardboard packaging caused by international air cargo pressure or customs inspection are normal and not considered a defect provided the inner flacon is pristine.',
        },
        {
          number: '04',
          title: 'Final Sale Policy (Scent Preference & Subjective Longevity)',
          description:
            'All transactions are FINAL SALE. Returns or exchanges based on personal scent preference (blind-buy regret) or subjective skin chemistry performance are not accepted.',
        },
      ],
    },
    tracking: {
      backToCatalog: 'Back to Main Catalog',
      vaultLogisticsBadge: 'VORVAN VAULT LOGISTICS & DISPATCH',
      kicker: 'VORVAN AUTOMATED COURIER & SATELLITE TRACKING',
      heading: 'Track Your Shipment Status',
      subtext:
        'Enter your Official Courier Waybill Number (JNE / J&T Express / SiCepat / Paxel / Pos Indonesia / Anteraja) or Private Invoice Code to track packaging and transit milestones in real time.',
      searchPlaceholder: 'Enter Tracking AWB or Private Invoice Code...',
      searchBtn: 'TRACK SHIPMENT',
      emptyInputError:
        'Please enter your Shipment Tracking Number or Private Invoice Code.',
      notFoundPrefix: 'Shipment data for code "',
      notFoundSuffix:
        '" was not found. Please verify that your AWB or Invoice ID matches the confirmation sent by VORVAN Concierge.',
      lockedTitle: 'Awaiting Tracking / Invoice Code Input',
      lockedDescBefore:
        'For VORVAN client shipping privacy, recipient and destination details are displayed only after entering your Tracking Number or Private Invoice Code above and pressing',
      lockedDescBtn: 'TRACK SHIPMENT',
      buyerLabel: 'Client Name:',
      destinationLabel: 'Destination:',
      cardRecipientTitle: 'Recipient & Destination',
      cardMethodTitle: 'Shipping Channel & Waybill',
      cardItemTitle: 'Curated Flacon',
      codMethodValue: 'VIP Hand-Delivery / Face-to-Face COD (No Courier Waybill)',
      codAreaPrefix: 'VIP Hand-Delivery · Area',
      unpaidWaitingLabel: '⏳ Awaiting Payment Settlement',
      paidPackingLabel: '📦 Packing at Vault (Awaiting Courier Waybill Entry)',
      awbLabelPrefix: 'Waybill No.:',
      vaultSealPrefix: 'Vault Seal:',
      topBadgeA_Cod: 'STATUS: AWAITING COD SCHEDULE CONFIRMATION',
      topBadgeA_Exp: 'STATUS: AWAITING PAYMENT',
      topBadgeB: 'STATUS: PAYMENT RECEIVED · PACKING AT VAULT',
      topBadgeD_Cod: 'VIP HAND-DELIVERY (COD) · DELIVERED',
      topBadgeD_ExpPrefix: 'WAYBILL',
      topBadgeC_Cod: 'DELIVERY METHOD: VIP HAND-DELIVERY (COD)',
      topBadgeC_ExpPrefix: 'WAYBILL',
      mainBoxA_CodTitle:
        '⏳ Awaiting Terms Agreement & COD Schedule Confirmation on Invoice Page',
      mainBoxA_ExpTitle:
        '⏳ Please Complete Payment & Upload Transfer Proof on the Invoice Page',
      mainBoxA_CodDescPrefix: 'Your VIP Hand-Delivery (COD) order for area',
      mainBoxA_CodDescMid:
        'is recorded in the VORVAN Vault. Please open the Invoice page to agree to the Legal Clauses and confirm your face-to-face meeting with our VIP Courier.',
      mainBoxA_ExpDescPrefix:
        'Your order is recorded in the VORVAN Vault via courier',
      mainBoxA_ExpDescSuffix:
        '. Please settle payment and upload your transfer proof screenshot on the Invoice page so your flacon can be packed and dispatched immediately.',
      openInvoiceCodBtn: '[ OPEN INVOICE TO CONFIRM COD -> ]',
      openInvoicePayBtn: '[ OPEN INVOICE FOR PAYMENT -> ]',
      mainBoxB_Title:
        '📦 Payment Verified — Packing at VORVAN Vault & Awaiting Courier Waybill',
      mainBoxB_Desc1:
        'Your payment proof has been received by VORVAN Concierge. Your flacon is currently undergoing final inspection, Double-Wall Thermal Box packaging, and awaiting its official',
      mainBoxB_Desc2:
        'waybill number. Once entered by Admin, tracking automatically advances to In Transit toward',
      mainBoxB_Desc3: '.',
      mainBoxC_CodPrefix: '🚚 VIP COD Courier En Route to',
      mainBoxC_ExpPrefix: '🚚 Parcel In Transit Toward',
      mainBoxC_CodDesc1:
        'This order is scheduled for private face-to-face hand-delivery with',
      mainBoxC_CodDesc2:
        'Our VORVAN VIP COD Courier is currently en route to the recipient location.',
      mainBoxC_ExpDesc1: 'Your parcel has been handed over to',
      mainBoxC_ExpDesc2: 'under Waybill Number',
      mainBoxC_ExpDesc3: 'and is currently in transit toward',
      mainBoxD_Title: '✅ PARCEL DELIVERED TO BUYER — COMPLETED',
      mainBoxD_DescPrefix: 'Shipment for',
      mainBoxD_DescIn: 'in',
      mainBoxD_CodSuffix:
        'has been handed over in person via VORVAN VIP Hand-Delivery service.',
      mainBoxD_ExpSuffix1: 'via',
      mainBoxD_ExpSuffix2: 'has arrived and been received in pristine condition.',
      liveSatellitePrefix: 'LIVE COURIER SATELLITE LINK',
      liveSatelliteDesc1: 'Directly connected to the official tracking portal of',
      liveSatelliteDesc2: '. Click beside to copy Waybill Number (',
      liveSatelliteDesc3: ') automatically and launch the real-time courier tracker.',
      copyResiBtn: 'Copy Waybill',
      copiedResiBtn: 'Waybill Copied!',
      liveFetchingPrefix: 'Connecting to live courier server',
      liveHistoryTitlePrefix: 'Real-Time Courier Transit History',
      liveServicePrefix: 'Service:',
      tableDateHeader: 'Date & Time',
      tableLocationHeader: 'Hub / Location',
      tableStatusHeader: 'Courier Status Note',
      codProtocolHeading: 'OFFICIAL VORVAN VIP HAND-DELIVERY PROTOCOL',
      unboxingWarningHeading: 'OFFICIAL VORVAN VAULT WARRANTY NOTICE',
      stagesSectionTitle:
        'Smart Auto-Tracking Dispatch & Quality Control Stages',
      realtimeSyncBadge: '● Real-Time Progression Sync',
      verifiedLogisticsFooter: 'Verified by VORVAN Automated Logistics System',
      archiveFooterBadge: 'Private Fragrance Curation · Direct International Archive',
    },
    invoice: {
      backToCatalog: 'Back to Main Catalog',
      securityBadge: 'VORVAN ENCRYPTED PRIVATE SETTLEMENT',
      gateKicker: 'VORVAN PRIVATE INVOICE ACCESS PORTAL',
      gateHeading: 'Enter Your Private Invoice Code',
      gateSubtext:
        'Enter the official invoice code issued by VORVAN Concierge to unlock order details and settlement instructions.',
      gatePlaceholder: 'Enter Invoice Code (e.g. INV-VRV-...)',
      gateSubmitBtn: 'OPEN INVOICE',
      emptyCodeError: 'Please enter your Private Invoice Code first.',
      notFoundPrefix: 'Invoice document for code "',
      notFoundSuffix:
        '" was not found. For VORVAN client confidentiality, only valid official Private Invoice codes can be opened.',
      marqueeTitle: 'AUTHORIZED PAYMENT & SETTLEMENT CHANNELS',
      lockedTitle: 'Invoice Locked for Client Confidentiality',
      lockedDescBefore:
        'To safeguard VORVAN collector privacy, billing details are displayed only after entering your Private Invoice Code above and pressing',
      lockedDescAfter:
        ', or via the encrypted private link provided by our Concierge.',
      dossierKicker: 'VORVAN PRIVATE CLIENT INVOICE',
      privateInvoicePrefix: 'Private Invoice',
      issuedAtPrefix: 'Issued on',
      validUntilPrefix: 'Valid until',
      statusPaid: 'PAID · VERIFIED SETTLEMENT',
      statusPending: 'AWAITING PAYMENT',
      personInChargeLabel: 'Concierge Advisor:',
      downloadPdfBtnUnlocked: '📥 DOWNLOAD OFFICIAL INVOICE DOCUMENT (PDF)',
      downloadPdfBtnLocked:
        '🔒 DOWNLOAD OFFICIAL PDF INVOICE (UNLOCKS AFTER PAYMENT)',
      billedToLabel: 'Issued To (Private Buyer)',
      sealQualityLabel: 'Vault Seal Quality Inspection & Physical Protection',
      sealCertificationLine:
        'Private Fragrance Curation · Direct International Archive · Official VORVAN Curation Seal & Certificate',
      tableSectionTitle: 'Curated Flacon Allocation Breakdown',
      colDescription: 'Collection Description',
      colSize: 'Volume',
      colArchiveCode: 'Archive Ref',
      colQty: 'Qty',
      colSubtotal: 'Subtotal',
      archiveCodePrefix: 'ARCHIVE REF:',
      retailValuationLabel: 'Official Boutique Retail Reference',
      curationPrivilegePrefix: 'VORVAN Curation Privilege (Discount',
      subtotalSealedLabel: 'Curated Collection Subtotal (Full-Size Sealed)',
      extraPrivilegeLabel: '✨ Additional Daily VIP Privilege Voucher:',
      shippingDefaultLabel: 'Insured Shipping & Double-Wall Thermal Box',
      complimentaryLabel: 'COMPLIMENTARY',
      agreedTotalLabel: 'AGREED GRAND TOTAL',
      idrApproxPrefix: '≈',
      paymentSectionKicker:
        'OFFICIAL SETTLEMENT CHANNELS · VORVAN OFFICIAL CONCIERGE',
      paymentSectionTitle: 'Select Official VORVAN Payment Method',
      legalHeaderTitle:
        '⚖️ Transaction Terms, Final Sale Charter & Claim Waiver',
      legalToggleShow: 'Read Full Clauses ▾',
      legalToggleHide: 'Collapse Summary ▴',
      legalClauses: [
        {
          title: '1. Independent Curation Status (Private Fragrance Curation):',
          body: 'Buyer understands and agrees that VORVAN operates as an independent curator via Direct International Curation (cross-border sourcing outside conventional mall retail networks), passing 20%–30% structural distribution efficiency directly to the client.',
        },
        {
          title: '2. Olfactory Subjectivity & Personal Perception Waiver:',
          body: 'Perceptions of scent notes, projection (sillage), longevity, natural batch maturation variations, or personal subjective expectations DO NOT constitute a product defect. Fragrance chemistry reacts uniquely to individual skin pH and climate; therefore, VORVAN declines all claims, complaints, returns, refunds, or disputes arising from subjective scent perception.',
        },
        {
          title: '3. Final Sale Policy (Non-Returnable & Non-Refundable):',
          body: 'For strict hygiene and collector integrity standards, all transactions are FINAL SALE. Once the cellophane factory seal is opened or the atomizer has been sprayed, the item cannot be returned or exchanged under any circumstances.',
        },
        {
          title: '4. Transit Damage & Sprayer Defect Replacement (Uncut Unboxing Video Required):',
          body: 'Full 1-to-1 Vault Replacement applies if: (a) glass shatters in transit, (b) the atomizer/sprayer is mechanically defective on first test, or (c) an incorrect variant was dispatched. Claims require a continuous uncut 360° unboxing video from sealed parcel to first spray within 24 hours of Delivered status.',
        },
        {
          title: '5. Electronic Service Agreement & Settlement Consent:',
          body: 'By checking the mandatory consent box below and proceeding with payment, Buyer confirms full understanding of fragrance characteristics and binds to all VORVAN service terms, Final Sale policies, and warranty procedures.',
        },
      ],
      clickwrapAgreementText:
        'I HAVE READ, UNDERSTOOD, AND CONSCIOUSLY AGREED TO ALL VORVAN FINAL SALE TERMS, NON-RETURN POLICIES, AND THE OLFACTORY SUBJECTIVITY WAIVER ABOVE.',
      legalAgreedLogPrefix: '✓ Electronic Consent Recorded at:',
      tab1Kicker: 'METHOD 1 · OFFICIAL BANK TRANSFER (INDONESIA)',
      tab1Subtitle: 'Mandiri, BNI, BRI & Instant QRIS',
      tabCodKicker: 'PRIVATE COURIER — COD / PRIVATE HAND-DELIVERY',
      tabCodSubtitle: 'COD / PRIVATE HAND-DELIVERY (LOCAL COVERAGE)',
      tab2Kicker: 'METHOD 2 · INTERNATIONAL PAYMENT (PAYPAL & SWIFT)',
      tab2Subtitle: 'PayPal QR & International SWIFT Wire',
      lockedPaymentTitle: 'Payment Channels & Confirmation Locked',
      lockedPaymentDescBefore:
        'Please check the Terms & Conditions consent box above first to unlock',
      lockedPaymentDescBold: 'Official Bank Account & Settlement Details',
      lockedPaymentDescAfter: 'as well as Payment Confirmation buttons.',
      codPanelKicker: 'INTERNAL VORVAN VIP COURIER · FACE-TO-FACE HAND-DELIVERY',
      codPanelTitle: 'COD / Private Hand-Delivery (Nearest Area Coverage)',
      codPanelDesc:
        'Exclusive direct hand-delivery by VORVAN internal VIP courier to your agreed location. Inspect the flacon seal in person and complete settlement upon handover.',
      codBullet1: 'In-Person Bottle & Vault Seal Inspection on Delivery',
      codBullet2: 'Settlement Upon Handover',
      officialLabel: '(OFFICIAL)',
      nationalTransferLabel: 'Domestic Wire',
      accountNumberLabel: 'Account Number:',
      holderPrefix: 'Account Name:',
      copyAccountBtn: 'Copy Account Number',
      copiedAccountPrefix: 'Account Number Copied!',
      qrisNoteBefore: 'For settlement via',
      qrisNoteBold: 'Instant QRIS (2-minute live validity)',
      qrisNoteAfter:
        ', please contact VORVAN Concierge via WhatsApp or Telegram to generate a live QR code.',
      paypalQrKicker: 'SCAN OFFICIAL PAYPAL QR CODE',
      paypalMerchantTitle: 'VORVAN PayPal Merchant',
      paypalOfficialLabel: 'Official PayPal Account:',
      paypalCopyEmailBtn: 'Copy Official PayPal Email',
      paypalCopiedEmailBtn: 'PayPal Email Copied!',
      swiftKicker: 'INTERNATIONAL BANK WIRE (SWIFT)',
      swiftTitle: 'Foreign Currency & International Wire Transfer',
      copySwiftBtn: 'Copy SWIFT Details',
      copiedSwiftBtn: 'Copied!',
      proofKicker: 'MANDATORY VERIFICATION · VORVAN VAULT',
      proofHeading: '📤 Upload Payment Proof (Transfer Receipt / Screenshot)',
      proofVerifiedBadge: 'Proof Verified',
      proofDesc:
        'To unlock the WhatsApp & Telegram confirmation buttons below, please upload a photo or screenshot of your bank transfer receipt. The file is compressed cleanly and synced directly to VORVAN Vault Admin.',
      proofCompressing: 'Compressing & Saving Transfer Proof...',
      proofReupload: 'Replace / Re-Upload Payment Proof',
      proofSelectBtn: 'Select Transfer Receipt Photo / Screenshot',
      proofViewBtn: 'View Proof',
      proofReadyTitle: 'Payment Proof Ready for Verification',
      proofUploadedAtPrefix: 'Uploaded at:',
      proofUnlockedHint:
        '✓ WhatsApp & Telegram confirmation buttons below are now unlocked!',
      bottomConfirmTitle: 'Payment Completed or Ready to Confirm Your Order?',
      bottomTrackLink: 'Track Live Shipment Status →',
      waLockedCod: 'CONFIRM COD SCHEDULE VIA WHATSAPP (LOCKED)',
      waLockedRegular: 'Confirm Payment via WhatsApp (Locked)',
      waReadyCod: 'CONFIRM COD SCHEDULE VIA WHATSAPP',
      waNeedProof: '🔒 Upload Transfer Proof to Unlock WhatsApp Confirmation',
      waReadyRegular: 'Confirm Payment Proof via WhatsApp',
      tgLockedCod: 'CONFIRM VIA TELEGRAM',
      tgLockedRegular: 'Confirm Payment via Telegram',
      tgReadyCod: 'CONFIRM VIA TELEGRAM',
      tgNeedProof: '🔒 Upload Transfer Proof to Unlock Telegram Confirmation',
      tgReadyRegular: 'Confirm Payment Proof via Telegram',
      lightboxTitlePrefix: 'Payment Receipt Photo',
      lightboxCloseBtn: 'Close',
      pdfDownloadingSuccessPrefix: '✓ Official PDF document',
      pdfDownloadingFallback:
        'Document preview is open — click "Download PDF Again" if your browser prompts for download.',
      methodLabelBank: 'Official Bank Transfer (Mandiri / BNI / BRI)',
      methodLabelCod: 'COD / Private Hand-Delivery',
      methodLabelIntl: 'International Payment (PayPal / SWIFT)',
    },
    officialPdf: {
      modalHeaderTitle: 'Official Invoice Document Preview (A4 Precision)',
      preparingBtn: 'Preparing PDF...',
      downloadAgainBtn: 'Download PDF Again',
      generatingBannerPrefix: 'Generating A4 PDF document',
      docKicker: 'OFFICIAL INVOICE DOCUMENT',
      issuedPrefix: 'Issue Date:',
      validPrefix: 'Valid Until:',
      statusAuthTitle: 'DOCUMENT AUTHORIZATION STATUS',
      issuedForTitle: 'ISSUED TO (PRIVATE BUYER)',
      shippingMethodTitle: 'SHIPPING METHOD & LOGISTICS',
      trackingNoTitle: 'SHIPMENT TRACKING / WAYBILL:',
      valuationSectionTitle: 'Official Valuation & Curated Allocation Breakdown',
      colDesc: 'Collection Description',
      colQty: 'Qty',
      colRetail: 'Boutique Retail',
      colPrivilege: 'Curation Privilege',
      colCuratedPrice: 'Curated Price',
      discountWord: 'Save',
      retailCompareLabel: 'Official Boutique Retail Reference',
      vorvanPrivilegePrefix: 'VORVAN Curation Privilege',
      subtotalCuratedLabel: 'Curated Collection Subtotal',
      extraVoucherLabel: 'Additional VIP Closing Privilege',
      shippingInsuranceLabel: 'Insured Shipping & Protective Packaging',
      complimentaryLabel: 'COMPLIMENTARY',
      officialTotalLabel: 'OFFICIAL GRAND TOTAL',
      legalFooterTitle: 'LEGAL NOTES, CURATION STANDARDS & VORVAN GUARANTEE',
      buyerConsentRecordedPrefix: '✓ Buyer Electronic Consent Recorded:',
      buyerConsentPending:
        'Buyer Electronic Consent: Awaiting S&K Confirmation on VORVAN Invoice Portal',
      legalNote1Title: '1. Direct International Curation:',
      legalNote1Body:
        'Every flacon is sourced through official international curation channels with multi-layered Vault seal inspection.',
      legalNote2Title: '2. Uncut 360° Unboxing Warranty (24h):',
      legalNote2Body:
        'Transit breakage or atomizer claims require an uncut continuous 360° unboxing video submitted within 24 hours of delivery.',
      legalNote3Title: '3. Final Sale Charter:',
      legalNote3Body:
        'All transactions are Final Sale & Non-Returnable regarding subjective scent preference or unilateral cancellation.',
    },
    emailGateway: {
      kicker: 'VORVAN PRIVATE CLIENT REGISTRY',
      title: 'Private Quotation & Concierge Catalog Access',
      desc: 'Enter your email address once (no password required) to unlock exclusive WhatsApp & Telegram VIP quotation channels.',
      continuingFor: 'Continuing Quotation Inquiry For:',
      emailLabel: 'Client Email Address',
      emailPlaceholder: 'your.name@domain.com',
      submitBtn: 'Unlock Concierge Access Now',
      footerNoteBefore:
        'Client registration logs sync automatically with official concierge email',
      footerNoteAfter: 'for issuing Private Invoices and shipment waybills.',
      invalidEmailFallback: 'Please enter a valid email address format.',
    },
    b2bModal: {
      kicker: 'VORVAN TRADE & PRIVATE SOURCING',
      title: 'B2B Wholesale / Private Sourcing Partnership Registration',
      successTitlePrefix: 'B2B Partnership Inquiry Received',
      successDesc1: 'Thank you,',
      successDesc2: 'of',
      successDesc3:
        '. The VORVAN Trade Director desk will dispatch the Tiered Allocation Sheet to',
      doneBtn: 'Done & Close',
      companyLabel: 'Boutique / Company Name *',
      companyPlaceholder: 'Your Company / Atelier Name',
      picLabel: 'Person In Charge (PIC) *',
      picPlaceholder: 'Full Name of PIC',
      contactLabel: 'Business WhatsApp / Corporate Email *',
      contactPlaceholder: '+62... / procurement@company.com',
      cityLabel: 'Operating City *',
      cityPlaceholder: 'Jakarta / Singapore / Dubai / London',
      tierLabel: 'Partnership Category',
      volumeLabel: 'Estimated Monthly Volume',
      cancelBtn: 'Cancel',
      submitBtn: 'Submit B2B Partnership Inquiry',
      errorFallback: 'Please complete all required partnership fields.',
    },
    footer: {
      brandDescription:
        'Luxury fragrance curation boutique & private olfactory concierge. All trademarks belong to their respective owners. VORVAN upholds multi-layered Vault seal quality inspection, Full-Size Sealed precision standard, and guaranteed shipping & flacon physical integrity on every flacon leaving our vault.',
      quickTrackTitle: 'Quick Shipment Tracker',
      quickTrackSubtitle:
        'Enter your VORVAN waybill code or Private Invoice ID:',
      quickTrackBtn: 'Track',
      clientServicesTitle: 'Client Services',
      explore11Houses: 'Explore 19 Fragrance Houses',
      apexShowcase: 'Apex Prestige Showcase',
      privateInvoiceLink: 'Official Private Invoice',
      returnPolicyLink: 'Return Policy & Claims',
      conciergeB2bTitle: 'Concierge & B2B',
      emailConciergeAccess: 'Concierge Email Access',
      customerEmailLog: 'Client Email Log',
      b2bWholesaleLink: 'B2B Wholesale / Private Sourcing',
      contactConciergeWa: 'Contact WA Concierge',
      instagramLabel: 'Instagram @vorvanofficial',
      whatsappLabel: 'WhatsApp Concierge',
      telegramLabel: 'Telegram VIP Concierge',
      rightsReserved: 'All Rights Reserved.',
    },
  },
  FR: {
    nav: {
      showroom: 'Salon Privé',
      preOrder: 'Sur-Mesure',
      trackOrder: 'Suivi Colis',
      privateInvoice: 'Facture Privée',
      returnPolicy: 'Charte & Retours',
      inquireWa: 'Conciergerie WhatsApp',
      mobileShowroom: 'SALON',
      mobileApex: 'APEX',
      mobileUrban: 'URBAN',
      mobileHouses: '19 MAISONS',
      mobileTrack: 'SUIVI',
      mobileInvoice: 'FACTURE',
      conciergeWaShort: 'CONCIERGE WA',
      emailToastClose: 'Fermer ✕',
      emailRegisteredSuccess:
        'Accès aux offres privées débloqué. Votre email est enregistré auprès du Concierge VORVAN.',
      liveExchangeRate: 'TAUX EN DIRECT',
      languageMenuTitle: 'Langue & Devise Automatique',
      rateUpdatedPrefix: 'Taux Actif :',
    },
    splash: {
      vaultWhisper: 'CAVEAU OLFACTIF PRIVÉ · MMXXVI',
      scriptCrown: 'La Maison de Haute Parfumerie',
      welcomeTitle: 'BIENVENUE CHEZ VORVAN',
      tagline: 'LIFESTYLE FOR EVERYONE',
      enterVaultBtn: 'ENTRER DANS LE SALON',
      bottomNote: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
    },
    hero: {
      scriptCrown: 'La Collection Privée d’Europe',
      kickerLeft: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
      kickerRight: 'LIFESTYLE FOR EVERYONE',
      headline:
        'Le Sanctuaire Exclusif des Chefs-d’Œuvre de la Haute Parfumerie Mondiale.',
      narrativePrefix: 'Bienvenue dans le salon privé de ',
      narrativeMiddle:
        '. Nous réunissons les créations les plus nobles des maisons de couture et ateliers de niche européens sur cotation privée (',
      narrativePriceOnRequest: 'Prix sur Demande',
      narrativeSuffix:
        '), avec inspection rigoureuse des scellés du Caveau et garantie intégrale d’expédition jusqu’à vos mains.',
      ctaExploreHouses: 'Explorer les 19 Maisons',
      ctaPrivateInvoice: 'Facture Privée',
    },
    directCuration: {
      scriptCrown: 'L’Art de la Curation Internationale Directe',
      kicker: 'DIRECT INTERNATIONAL CURATION · TRAÇABILITÉ TOTALE',
      title: 'The Direct Curation Privilege',
      subtitle:
        'Pourquoi les collectionneurs avertis privilégient le circuit de Curation Internationale Directe VORVAN (20%–30% sous le prix boutique).',
      belowRetailBadge: 'SOUS LA VALORISATION BOUTIQUE OFFICIELLE',
      pillars: [
        {
          index: '01',
          subtitle: 'CIRCUIT COURT INTERNATIONAL',
          title: 'Arbitrage de Distribution',
          description:
            'Accès direct aux allocations européennes sans les marges immobilières excessives des grands magasins.',
        },
        {
          index: '02',
          subtitle: 'SÉLECTION RIGOUREUSE DES LOTS',
          title: 'Lots de Production Certifiés',
          description:
            'Chaque flacon est inspecté (référence archive, scellé d’origine) et conservé à température contrôlée dans notre caveau.',
        },
        {
          index: '03',
          subtitle: 'PRIVILÈGE DE COTATION PRIVÉE 20% – 30%',
          title: 'Valorisation Juste & Exclusive',
          description:
            'Des flacons en présentation Full-Size Sealed proposés à une valorisation confidentielle 20% à 30% inférieure aux boutiques traditionnelles.',
        },
      ],
    },
    ticker: {
      title: 'MAISONS DE HAUTE PARFUMERIE',
      cities: 'Paris · Grasse · Milan · Londres · Florence · New York · Stockholm',
    },
    explorer: {
      scriptCrown: 'La Navigation Olfactive Privée',
      kicker: 'NAVIGATION OLFACTIVE · MAISON → PROFIL → PARFUM',
      title: 'Explorer les Grandes Maisons',
      subtitle:
        'Sélectionnez votre maison de parfum, choisissez votre signature olfactive et découvrez la pyramide des notes.',
      activeMaison: 'Maison Active',
      allCollectionLabel: 'TOUTE LA COLLECTION',
      allCollectionSub: 'Toutes les créations de la maison',
      priceOnRequestNote: 'Prix sur Demande · Cotation Privée',
      searchPlaceholder:
        'Rechercher un parfum ou une maison parmi 19 Houses (ex. Baccarat, Aventus, Xerjoff)...',
      searchAriaLabel: 'Rechercher un parfum ou une marque',
      clearSearchAriaLabel: 'Effacer la recherche',
      allRibbonLabel: 'TOUT',
      awaitingHintBeforeBrand: 'Veuillez toucher la catégorie',
      awaitingHintMiddle: 'dans la barre ci-dessus pour ouvrir la vitrine des flacons.',
      awaitingHintOr: 'ou',
      awaitingHintAfter: '',
      emptyGenderCategoryLabel: 'CATÉGORIE',
      emptyGenderSeeAllBtn: '[ VOIR TOUTE LA COLLECTION ]',
      emptyGenderWaBtn: '[ DEMANDER AU CONCIERGE WA ]',
      genderSubtitles: {
        GENTLEMAN: 'Architecture Masculine, Bois Précieux & Épices Nobles',
        FEMME: 'Grâce Couture, Fleurs de Grasse & Ambre Sensuel',
        UNISEX: 'Alchimie Artistique Sans Frontières',
      },
    },
    card: {
      olfactoryDossier: 'Dossier Olfactif',
      olfactoryArchitecture: 'Architecture Olfactive',
      compactNotes: 'Réduire',
      detailPyramid: 'Détail Pyramide',
      openingAccord: 'Notes de Tête',
      coreIdentity: 'Notes de Cœur',
      privateValuation: 'Cotation Privée',
      priceOnRequest: 'Price on Request',
      inquireViaWhatsapp: 'Demander une Offre via WhatsApp',
      retailBoutiqueLabel: 'Prix Boutique :',
      privilegeBadge: 'Privilège 20%–30% OFF',
      inquireFinalPrice: 'Demander le Prix Final via Concierge',
      inquireBtnShort: 'DEMANDER PRIX',
      tgTooltip: 'Demander le prix via Telegram VIP (@vorvanofficial)',
    },
    dossier: {
      headerTitle: 'VORVAN Dossier Olfactif',
      archiveRefPrefix: 'RÉF ARCHIVE',
      closeAria: 'Fermer le Dossier Olfactif',
      masterPerfumer: 'Maître Parfumeur',
      concentration: 'Concentration',
      olfactorySillage: 'Tenue & Sillage',
      recommendedWearing: 'Moments Recommandés',
      pyramidTitle: 'Pyramide Olfactive (Tête · Cœur · Fond)',
      topNotesLabel: 'Notes de Tête · Première Impression',
      heartNotesLabel: 'Notes de Cœur · Identité Centrale',
      baseNotesLabel: 'Notes de Fond · Sillage Durable',
      noteLabel:
        'Note au Concierge (Optionnel — ex. coffret cadeau ou livraison express) :',
      notePlaceholder:
        'Exemple : Merci de confirmer la disponibilité et la Facture Privée...',
      waCta: 'Conciergerie WhatsApp',
      tgCta: 'Conciergerie Telegram VIP',
      trustBadge1: 'Private Fragrance Curation · Direct International Archive',
      trustBadge2: 'Avantage Tarifaire 20%–30% & Option Remise en Main Propre',
    },
    tiers: {
      apexScript: 'Les Extraits Souverains',
      apexKicker: '01. SÉLECTION TIER I · HAUTE PARFUMERIE DE NICHE',
      apexTitle: 'APEX PRESTIGE',
      apexSubtitle:
        'Quatre piliers de la haute parfumerie mondiale aux matières premières rares et au sillage inoubliable.',
      urbanScript: 'L’Élégance Métropolitaine',
      urbanKicker: '02. SÉLECTION TIER II · ICÔNES CONTEMPORAINES',
      urbanTitle: 'URBAN SIGNATURES',
      urbanSubtitle:
        'Les grands classiques contemporains des maisons européennes, alliant charisme et élégance.',
      exploreUrbanBtn: 'VOIR 02. URBAN SIGNATURES →',
      exploreAll83Btn: 'EXPLORER LES 83 SÉLECTIONS DANS 19 HOUSES →',
    },
    extendedArchive: {
      scriptCrown: 'L’Archive Privée Étendue',
      badge: '✨ EXTENDED VAULT ARCHIVE',
      showroomTitle: '83 Sélections Principales & 668 Collections Étendues',
      catalogFooterTitle: 'Une Référence ou Contenance Introuvable Ci-Dessus ?',
      emptySearchTitleWithKeywordPrefix: 'Recherche « ',
      emptySearchTitleWithKeywordSuffix: ' » Disponible via Conciergerie',
      emptySearchTitleFallback:
        '668 Références Supplémentaires de 63 Maisons Mondiales',
      showroomDescPrefix:
        'Découvrez nos 83 Sélections Principales issues de 19 Maisons Européennes. Si votre parfum recherché ne figure pas en vitrine, notre Conciergerie accède à ',
      footerDescPrefix:
        'Au-delà des 83 Sélections Principales ci-dessus, notre Conciergerie accède directement à ',
      emptyDescPrefix:
        'Cette référence ne figure pas dans nos 83 Sélections Principales en ligne, mais notre Conciergerie accède à ',
      highlightText:
        '668 références supplémentaires (total 63 Maisons Internationales)',
      closingNote:
        'Valorisation privilégiée 20%–30% sous le prix boutique. Contactez notre Conciergerie pour disponibilité et cotation privée.',
      box1Tag: '+342 SKU SUPPLÉMENTAIRES',
      box1Title: '19 Maisons en Vitrine Web',
      box1Desc:
        'Autres références et éditions de nos 19 maisons principales hors vitrine.',
      box2Tag: '+326 NOUVEAUX SKU',
      box2Title: '44 Nouvelles Maisons Mondiales',
      box2Desc:
        'Créations de 44 maisons de luxe et de niche supplémentaires hors liste web.',
      ctaExploreHouses: 'EXPLORER & CHERCHER DANS 19 HOUSES',
      ctaWhatsapp: 'DEMANDER VIA WHATSAPP CONCIERGERIE',
      ctaTelegram: 'DEMANDER VIA TELEGRAM VIP',
      emptyGenderNoticePrefix: 'La catégorie ',
      emptyGenderNoticeSuffix:
        ' de cette maison n’est pas affichée dans nos 83 Sélections Web, mais reste accessible via nos 668 Références Supplémentaires (63 Maisons) :',
    },
    invoiceBanner: {
      scriptCrown: 'Transaction Privée & Sécurisée',
      kicker: 'SYSTÈME DE RÈGLEMENT PRIVÉ',
      title: 'Vous Avez Reçu une Cotation de Notre Conciergerie ?',
      description:
        'Saisissez votre Code de Facture Privée remis par la Conciergerie VORVAN pour finaliser par Virement Bancaire, Remise en Main Propre COD ou Paiement International.',
      openInvoiceBtn: 'Ouvrir la Facture Privée',
      trackOrderBtn: 'Suivre l’Expédition',
    },
    preOrder: {
      kicker: 'ALLOCATION SUR-MESURE EUROPE & OMAN',
      title: 'Conciergerie Pré-Commande — Parfumerie Rare',
      description:
        'Vous recherchez un flacon rare hors catalogue ? Notre équipe assure l’approvisionnement direct auprès de Xerjoff, Amouage, Parfums de Marly et Roja Parfums.',
      estimatedLeadTime: 'Délai Estimé :',
      quickSelect: 'Sélection Rapide :',
      b2bKicker: 'Partenariat B2B & Cadeaux d’Entreprise',
      b2bTitle: 'Besoin d’une allocation en volume (B2B Wholesale / VIP) ?',
      b2bButton: 'Programme B2B Wholesale',
      formKicker: 'Formulaire d’Allocation Spéciale',
      formTitle: 'Soumettre une Demande Sur-Mesure',
      clientNameLabel: 'Nom Complet du Client *',
      whatsappLabel: 'Numéro WhatsApp Actif *',
      houseLabel: 'Maison de Parfum *',
      variantLabel: 'Nom du Parfum *',
      volumeLabel: 'Contenance',
      notesLabel: 'Préférence de Lot / Notes (Optionnel)',
      submitBtn: 'Enregistrer la Pré-Commande',
      sendWaBtn: 'Envoyer via WA',
    },
    returnPolicy: {
      kicker: 'CHARTE D’INTÉGRITÉ PHYSIQUE & PROTECTION VORVAN',
      title: 'Conditions d’Expédition & Charte de Retour',
      subtitle:
        'Chaque flacon expédié depuis le Caveau VORVAN est protégé par notre protocole de garantie.',
      clausePrefix: 'ARTICLE',
      deadlineTitle:
        'Délai de Déclaration : Maximum 24 Heures Après Réception',
      deadlineDesc:
        'Transmettez votre vidéo d’ouverture continue sans coupure ainsi que la Carte Officielle de Curation & Garantie (Official Curation & Warranty Card) à notre Conciergerie WhatsApp.',
      understandBtn: 'J’Accepte cette Charte',
      sealTitles: [
        'I · INTÉGRITÉ PHYSIQUE & VAPORISATEUR',
        'II · PROTOCOLE VIDÉO D’OUVERTURE',
        'III · TOLÉRANCE FRET AÉRIEN',
        'IV · POLITIQUE DE VENTE DÉFINITIVE',
      ],
      clauses: [
        {
          number: '01',
          title:
            'Couverture de Remplacement (Flacon Brisé ou Vaporisateur Défectueux)',
          description:
            'Le remplacement 1-pour-1 s’applique uniquement en cas de bris de verre durant le transport ou de blocage mécanique d’origine du vaporisateur.',
        },
        {
          number: '02',
          title: 'Vidéo d’Ouverture Continue Sans Montage Obligatoire',
          description:
            'Toute réclamation doit être accompagnée d’une vidéo continue sans coupure depuis le colis scellé jusqu’au premier test de vaporisation.',
        },
        {
          number: '03',
          title: 'Tolérance d’Emballage Fret Aérien International',
          description:
            'De légères marques sur l’étui carton extérieur dues au transit aérien international sont normales tant que le flacon intérieur est intact.',
        },
        {
          number: '04',
          title: 'Vente Ferme et Définitive (Préférence Olfactive)',
          description:
            'Toutes les ventes sont définitives. Aucun retour n’est accepté pour convenance personnelle d’odeur ou tenue sur la peau.',
        },
      ],
    },
    tracking: {
      backToCatalog: 'Retour au Catalogue',
      vaultLogisticsBadge: 'LOGISTIQUE & EXPÉDITION DU CAVEAU VORVAN',
      kicker: 'SUIVI SATELLITE & COURSIER AUTOMATISÉ VORVAN',
      heading: 'Suivez l’Expédition de Votre Commande',
      subtext:
        'Saisissez votre Numéro de Bordereau (JNE / J&T Express / SiCepat / Paxel / Pos Indonesia / Anteraja) ou votre Code Facture Privée pour consulter le suivi en temps réel.',
      searchPlaceholder: 'Saisir le numéro de suivi ou code facture...',
      searchBtn: 'SUIVRE LE COLIS',
      emptyInputError:
        'Veuillez saisir votre numéro de suivi ou code Facture Privée.',
      notFoundPrefix: 'Aucune expédition trouvée pour le code « ',
      notFoundSuffix:
        ' ». Veuillez vérifier le code transmis par votre Conciergerie VORVAN.',
      lockedTitle: 'En Attente du Code de Suivi / Facture',
      lockedDescBefore:
        'Par souci de confidentialité, les détails du destinataire ne sont affichés qu’après saisie du code ci-dessus et validation via',
      lockedDescBtn: 'SUIVRE LE COLIS',
      buyerLabel: 'Client :',
      destinationLabel: 'Destination :',
      cardRecipientTitle: 'Destinataire & Ville',
      cardMethodTitle: 'Transporteur & Bordereau',
      cardItemTitle: 'Parfum Commandé',
      codMethodValue: 'Remise en Main Propre VIP (COD sans bordereau)',
      codAreaPrefix: 'Remise VIP · Secteur',
      unpaidWaitingLabel: '⏳ En Attente de Règlement',
      paidPackingLabel: '📦 En Préparation au Caveau (Attente Bordereau)',
      awbLabelPrefix: 'Bordereau :',
      vaultSealPrefix: 'Scellé Caveau :',
      topBadgeA_Cod: 'STATUT : EN ATTENTE CONFIRMATION RDV COD',
      topBadgeA_Exp: 'STATUT : EN ATTENTE DE PAIEMENT',
      topBadgeB: 'STATUT : PAIEMENT REÇU · PRÉPARATION AU CAVEAU',
      topBadgeD_Cod: 'REMISE VIP EN MAIN PROPRE (COD) · LIVRÉ',
      topBadgeD_ExpPrefix: 'BORDEREAU',
      topBadgeC_Cod: 'MODE DE REMISE : COURSIER VIP COD',
      topBadgeC_ExpPrefix: 'BORDEREAU',
      mainBoxA_CodTitle:
        '⏳ En Attente de Validation des Clauses & Confirmation COD sur la Facture',
      mainBoxA_ExpTitle:
        '⏳ Veuillez Finaliser le Paiement & Téléverser le Justificatif sur la Facture',
      mainBoxA_CodDescPrefix:
        'Votre commande Remise VIP en Main Propre (COD) pour',
      mainBoxA_CodDescMid:
        'est enregistrée dans le Caveau VORVAN. Veuillez ouvrir la page Facture pour approuver les clauses légales et fixer votre rendez-vous.',
      mainBoxA_ExpDescPrefix: 'Votre commande est enregistrée avec le transporteur',
      mainBoxA_ExpDescSuffix:
        '. Merci d’effectuer le règlement et d’envoyer le justificatif sur la page Facture pour expédition immédiate.',
      openInvoiceCodBtn: '[ OUVRIR LA FACTURE POUR CONFIRMER LE COD -> ]',
      openInvoicePayBtn: '[ OUVRIR LA FACTURE POUR PAYER -> ]',
      mainBoxB_Title:
        '📦 Paiement Vérifié — Préparation en Boîte Thermique & Attente Bordereau',
      mainBoxB_Desc1:
        'Votre justificatif de paiement a été vérifié par la Conciergerie VORVAN. Votre flacon est en cours d’inspection et d’emballage en attente du bordereau',
      mainBoxB_Desc2:
        '. Dès saisie par l’administrateur, le suivi basculera vers',
      mainBoxB_Desc3: '.',
      mainBoxC_CodPrefix: '🚚 En Cours de Livraison VIP COD vers',
      mainBoxC_ExpPrefix: '🚚 Colis en Transit vers',
      mainBoxC_CodDesc1:
        'Cette commande est prévue pour une remise en main propre privée avec',
      mainBoxC_CodDesc2:
        'Notre coursier VIP VORVAN est actuellement en route vers le destinataire.',
      mainBoxC_ExpDesc1: 'Votre colis a été remis au transporteur',
      mainBoxC_ExpDesc2: 'sous le numéro',
      mainBoxC_ExpDesc3: 'et voyage actuellement vers',
      mainBoxD_Title: '✅ COLIS LIVRÉ AU DESTINATAIRE — TERMINÉ',
      mainBoxD_DescPrefix: 'Le colis pour',
      mainBoxD_DescIn: 'à',
      mainBoxD_CodSuffix:
        'a été remis en main propre via le service VIP Hand-Delivery VORVAN.',
      mainBoxD_ExpSuffix1: 'via',
      mainBoxD_ExpSuffix2: 'est bien arrivé à destination.',
      liveSatellitePrefix: 'LIEN SATELLITE TRANSPORTEUR',
      liveSatelliteDesc1: 'Connecté directement au portail officiel',
      liveSatelliteDesc2: '. Cliquez à côté pour copier le bordereau (',
      liveSatelliteDesc3: ') et ouvrir le suivi officiel en temps réel.',
      copyResiBtn: 'Copier Bordereau',
      copiedResiBtn: 'Bordereau Copié !',
      liveFetchingPrefix: 'Connexion au serveur temps réel',
      liveHistoryTitlePrefix: 'Historique de Transit en Temps Réel',
      liveServicePrefix: 'Service :',
      tableDateHeader: 'Date & Heure',
      tableLocationHeader: 'Centre / Localisation',
      tableStatusHeader: 'Détail Transporteur',
      codProtocolHeading: 'PROTOCOLE OFFICIEL REMISE EN MAIN PROPRE VIP VORVAN',
      unboxingWarningHeading: 'AVERTISSEMENT OFFICIEL DE GARANTIE VORVAN',
      stagesSectionTitle:
        'Étapes Automatisées d’Expédition & Contrôle Qualité VORVAN',
      realtimeSyncBadge: '● Synchronisation Temps Réel',
      verifiedLogisticsFooter: 'Vérifié par le Système Logistique VORVAN',
      archiveFooterBadge: 'Private Fragrance Curation · Direct International Archive',
    },
    invoice: {
      backToCatalog: 'Retour au Catalogue',
      securityBadge: 'RÈGLEMENT PRIVÉ CHIFFRÉ VORVAN',
      gateKicker: 'ACCÈS FACTURE PRIVÉE VORVAN',
      gateHeading: 'Saisissez Votre Code de Facture Privée',
      gateSubtext:
        'Indiquez le code officiel émis par la Conciergerie VORVAN pour consulter votre dossier et les modalités de règlement.',
      gatePlaceholder: 'Code Facture (ex. INV-VRV-...)',
      gateSubmitBtn: 'OUVRIR FACTURE',
      emptyCodeError: 'Veuillez saisir votre Code de Facture Privée.',
      notFoundPrefix: 'La facture « ',
      notFoundSuffix:
        ' » est introuvable. Seuls les codes officiels de Facture Privée VORVAN sont accessibles.',
      marqueeTitle: 'CANAUX DE RÈGLEMENT AUTORISÉS',
      lockedTitle: 'Document Verrouillé par Confidentialité',
      lockedDescBefore:
        'Pour protéger la confidentialité de nos collectionneurs, le détail de la facture s’affiche après validation du code via',
      lockedDescAfter: ', ou via votre lien privé transmis par la Conciergerie.',
      dossierKicker: 'FACTURE PRIVÉE CLIENT VORVAN',
      privateInvoicePrefix: 'Facture Privée',
      issuedAtPrefix: 'Émise le',
      validUntilPrefix: 'Valable jusqu’au',
      statusPaid: 'PAYÉE · RÈGLEMENT VÉRIFIÉ',
      statusPending: 'EN ATTENTE DE PAIEMENT',
      personInChargeLabel: 'Conseiller :',
      downloadPdfBtnUnlocked: '📥 TÉLÉCHARGER LA FACTURE OFFICIELLE (PDF)',
      downloadPdfBtnLocked:
        '🔒 TÉLÉCHARGER LE PDF OFFICIEL (DÉBLOQUÉ APRÈS PAIEMENT)',
      billedToLabel: 'Destinataire (Acheteur Privé)',
      sealQualityLabel: 'Inspection des Scellés & Garantie du Caveau',
      sealCertificationLine:
        'Private Fragrance Curation · Direct International Archive · Scellé & Certificat Officiel VORVAN',
      tableSectionTitle: 'Détail de l’Allocation Olfactive',
      colDescription: 'Description Collection',
      colSize: 'Contenance',
      colArchiveCode: 'Réf Archive',
      colQty: 'Qté',
      colSubtotal: 'Sous-total',
      archiveCodePrefix: 'RÉF ARCHIVE :',
      retailValuationLabel: 'Référence Prix Boutique Officiel',
      curationPrivilegePrefix: 'Privilège Curation VORVAN (Remise',
      subtotalSealedLabel: 'Sous-total Collection (Full-Size Sealed)',
      extraPrivilegeLabel: '✨ Privilège Supplémentaire du Jour (Bon VIP) :',
      shippingDefaultLabel: 'Expédition Assurée & Emballage Double Paroi',
      complimentaryLabel: 'OFFERT (COMPLIMENTARY)',
      agreedTotalLabel: 'MONTANT TOTAL CONVENU',
      idrApproxPrefix: '≈',
      paymentSectionKicker:
        'CANAUX OFFICIELS · CONCIERGERIE OFFICIELLE VORVAN',
      paymentSectionTitle: 'Choisissez Votre Mode de Règlement VORVAN',
      legalHeaderTitle:
        '⚖️ Conditions de Vente, Charte Vente Définitive & Renonciation',
      legalToggleShow: 'Lire les Clauses ▾',
      legalToggleHide: 'Réduire ▴',
      legalClauses: [
        {
          title: '1. Statut de Curation Indépendante (Private Fragrance Curation) :',
          body: 'L’Acheteur reconnaît que VORVAN opère en tant que curateur indépendant via la Curation Internationale Directe, permettant une efficience tarifaire de 20% à 30% sous les réseaux commerciaux conventionnels.',
        },
        {
          title: '2. Renonciation aux Réclamations Subjectives (Olfactory Waiver) :',
          body: 'La perception des notes olfactives, du sillage, de la tenue, des variations naturelles de macération ou toute attente subjective personnelle ne constituent pas un défaut du produit. Aucun retour ni remboursement ne sera accepté pour appréciation olfactive personnelle.',
        },
        {
          title: '3. Politique de Vente Ferme (Final Sale) :',
          body: 'Pour garantir l’hygiène et l’intégrité absolue des flacons, toute vente est DÉFINITIVE. Tout produit dont le film cellophane d’origine a été ouvert ou vaporisé n’est ni repris ni échangé.',
        },
        {
          title: '4. Garantie Casse Transport & Vaporisateur (Vidéo Obligatoire) :',
          body: 'Le remplacement 1-pour-1 s’applique uniquement en cas de bris de verre au transport, de vaporisateur défectueux à la réception ou d’erreur de référence, sur présentation d’une vidéo continue sans montage (360°) dans les 24 heures suivant la livraison.',
        },
        {
          title: '5. Consentement Électronique & Accord Contractuel :',
          body: 'En cochant la case ci-dessous et en procédant au règlement, l’Acheteur confirme avoir pris connaissance de toutes les clauses et valide son consentement électronique.',
        },
      ],
      clickwrapAgreementText:
        'J’AI LU, COMPRIS ET ACCEPTÉ PLEINEMENT LES CONDITIONS DE VENTE DÉFINITIVE, DE NON-RETOUR ET DE RENONCIATION AUX RÉCLAMATIONS SUBJECTIVES CI-DESSUS.',
      legalAgreedLogPrefix: '✓ Accord Électronique Enregistré le :',
      tab1Kicker: 'MÉTHODE 1 · VIREMENT BANCAIRE OFFICIEL (INDONÉSIE)',
      tab1Subtitle: 'Mandiri, BNI, BRI & QRIS Instantané',
      tabCodKicker: 'COURSIER PRIVÉ — COD / REMISE EN MAIN PROPRE',
      tabCodSubtitle: 'COD / REMISE PRIVÉE (ZONE COUVERTE)',
      tab2Kicker: 'MÉTHODE 2 · PAIEMENT INTERNATIONAL (PAYPAL & SWIFT)',
      tab2Subtitle: 'QR PayPal & Virement SWIFT International',
      lockedPaymentTitle: 'Canaux de Paiement Verrouillés',
      lockedPaymentDescBefore:
        'Veuillez d’abord cocher la case d’acceptation des Conditions ci-dessus pour débloquer',
      lockedPaymentDescBold: 'les Coordonnées Bancaires Officielles',
      lockedPaymentDescAfter: 'et les boutons de confirmation.',
      codPanelKicker: 'COURSIER INTERNE VORVAN · REMISE EN MAIN PROPRE',
      codPanelTitle: 'COD / Remise Privée en Main Propre',
      codPanelDesc:
        'Livraison exclusive assurée directement par notre équipe interne VORVAN. Contrôlez le flacon et son scellé sur place lors du règlement.',
      codBullet1: 'Inspection Physique Directe du Flacon & Scellé',
      codBullet2: 'Règlement lors de la Remise',
      officialLabel: '(OFFICIEL)',
      nationalTransferLabel: 'Virement National',
      accountNumberLabel: 'Numéro de Compte :',
      holderPrefix: 'Titulaire :',
      copyAccountBtn: 'Copier le Numéro',
      copiedAccountPrefix: 'Numéro Copié !',
      qrisNoteBefore: 'Pour un règlement via',
      qrisNoteBold: 'QRIS Instantané (validité 2 min)',
      qrisNoteAfter:
        ', contactez notre Conciergerie via WhatsApp/Telegram pour générer un QR code en direct.',
      paypalQrKicker: 'SCANNEZ LE QR CODE PAYPAL OFFICIEL',
      paypalMerchantTitle: 'Marchand PayPal VORVAN',
      paypalOfficialLabel: 'Compte PayPal Officiel :',
      paypalCopyEmailBtn: 'Copier l’Email PayPal',
      paypalCopiedEmailBtn: 'Email Copié !',
      swiftKicker: 'VIREMENT INTERNATIONAL (SWIFT)',
      swiftTitle: 'Comptes Devises & Transfert SWIFT',
      copySwiftBtn: 'Copier Données SWIFT',
      copiedSwiftBtn: 'Copié !',
      proofKicker: 'VÉRIFICATION OBLIGATOIRE · CAVEAU VORVAN',
      proofHeading:
        '📤 Téléverser le Justificatif de Paiement (Photo / Capture)',
      proofVerifiedBadge: 'Justificatif Vérifié',
      proofDesc:
        'Pour activer les boutons de confirmation WhatsApp et Telegram ci-dessous, veuillez envoyer une capture ou photo de votre justificatif de virement.',
      proofCompressing: 'Compression et enregistrement en cours...',
      proofReupload: 'Remplacer le Justificatif de Virement',
      proofSelectBtn: 'Choisir une Photo / Capture de Virement',
      proofViewBtn: 'Voir Justificatif',
      proofReadyTitle: 'Justificatif Prêt pour Vérification',
      proofUploadedAtPrefix: 'Envoyé le :',
      proofUnlockedHint:
        '✓ Les boutons de confirmation WhatsApp & Telegram sont débloqués !',
      bottomConfirmTitle: 'Paiement Effectué ou Prêt à Confirmer ?',
      bottomTrackLink: 'Suivre l’Expédition en Direct →',
      waLockedCod: 'CONFIRMER RDV COD VIA WHATSAPP (VERROUILLÉ)',
      waLockedRegular: 'Confirmer Paiement via WhatsApp (Verrouillé)',
      waReadyCod: 'CONFIRMER RDV COD VIA WHATSAPP',
      waNeedProof: '🔒 Téléversez le Justificatif pour Débloquer WhatsApp',
      waReadyRegular: 'Confirmer Justificatif via WhatsApp',
      tgLockedCod: 'CONFIRMER VIA TELEGRAM',
      tgLockedRegular: 'Confirmer Paiement via Telegram',
      tgReadyCod: 'CONFIRMER VIA TELEGRAM',
      tgNeedProof: '🔒 Téléversez le Justificatif pour Débloquer Telegram',
      tgReadyRegular: 'Confirmer Justificatif via Telegram',
      lightboxTitlePrefix: 'Justificatif de Paiement',
      lightboxCloseBtn: 'Fermer',
      pdfDownloadingSuccessPrefix: '✓ Document PDF officiel',
      pdfDownloadingFallback:
        'Aperçu ouvert — cliquez sur « Télécharger PDF » si votre appareil le demande.',
      methodLabelBank: 'Virement Bancaire Officiel (Mandiri / BNI / BRI)',
      methodLabelCod: 'COD / Remise Privée en Main Propre',
      methodLabelIntl: 'Paiement International (PayPal / SWIFT)',
    },
    officialPdf: {
      modalHeaderTitle: 'Aperçu de la Facture Officielle (Format A4)',
      preparingBtn: 'Préparation PDF...',
      downloadAgainBtn: 'Télécharger PDF',
      generatingBannerPrefix: 'Création du document PDF A4',
      docKicker: 'FACTURE OFFICIELLE (OFFICIAL INVOICE)',
      issuedPrefix: 'Date d’Émission :',
      validPrefix: 'Valable Jusqu’au :',
      statusAuthTitle: 'STATUT D’AUTORISATION',
      issuedForTitle: 'FACTURÉ À (ACHETEUR PRIVÉ)',
      shippingMethodTitle: 'EXPÉDITION & LOGISTIQUE OFFICIELLE',
      trackingNoTitle: 'NUMÉRO DE SUIVI :',
      valuationSectionTitle: 'Détail de Valorisation & Allocation Officielle',
      colDesc: 'Description Collection',
      colQty: 'Qté',
      colRetail: 'Prix Boutique',
      colPrivilege: 'Privilège',
      colCuratedPrice: 'Prix Curé',
      discountWord: 'Remise',
      retailCompareLabel: 'Prix Boutique de Référence',
      vorvanPrivilegePrefix: 'Privilège Curation VORVAN',
      subtotalCuratedLabel: 'Sous-total Collection Curée',
      extraVoucherLabel: 'Privilège Additionnel VIP',
      shippingInsuranceLabel: 'Expédition Assurée & Emballage Protecteur',
      complimentaryLabel: 'OFFERT',
      officialTotalLabel: 'TOTAL OFFICIEL',
      legalFooterTitle: 'MENTIONS LÉGALES & GARANTIE VORVAN',
      buyerConsentRecordedPrefix: '✓ Accord Électronique Enregistré :',
      buyerConsentPending:
        'Accord Électronique : En attente de validation sur le portail VORVAN',
      legalNote1Title: '1. Direct International Curation :',
      legalNote1Body:
        'Chaque flacon provient de notre circuit international officiel avec inspection des scellés.',
      legalNote2Title: '2. Garantie Vidéo 360° Sans Montage (24h) :',
      legalNote2Body:
        'Toute réclamation casse ou vaporisateur exige une vidéo continue dans les 24h.',
      legalNote3Title: '3. Vente Ferme (Final Sale) :',
      legalNote3Body:
        'Vente définitive non-retournable pour préférence olfactive personnelle.',
    },
    emailGateway: {
      kicker: 'REGISTRE PRIVÉ CLIENT VORVAN',
      title: 'Accès Cotations Privées & Catalogue Conciergerie',
      desc: 'Saisissez votre adresse email une seule fois (sans mot de passe) pour débloquer nos canaux privés WhatsApp & Telegram VIP.',
      continuingFor: 'Poursuivre la Demande Pour :',
      emailLabel: 'Adresse Email Client',
      emailPlaceholder: 'votre.nom@domaine.com',
      submitBtn: 'Débloquer l’Accès Conciergerie',
      footerNoteBefore:
        'Votre inscription est synchronisée automatiquement avec notre adresse officielle',
      footerNoteAfter:
        'pour l’envoi de votre Facture Privée et suivi colis.',
      invalidEmailFallback: 'Format d’adresse email invalide.',
    },
    b2bModal: {
      kicker: 'VORVAN COMMERCE & APPROVISIONNEMENT PRIVÉ',
      title: 'Inscription Partenariat B2B Wholesale / Private Sourcing',
      successTitlePrefix: 'Demande B2B Enregistrée',
      successDesc1: 'Merci,',
      successDesc2: 'de',
      successDesc3:
        '. Notre direction commerciale transmettra la grille tarifaire B2B à',
      doneBtn: 'Terminer',
      companyLabel: 'Nom de la Boutique / Société *',
      companyPlaceholder: 'Nom de votre société',
      picLabel: 'Responsable (PIC) *',
      picPlaceholder: 'Nom complet',
      contactLabel: 'WhatsApp Professionnel / Email *',
      contactPlaceholder: '+33... / achats@societe.com',
      cityLabel: 'Ville *',
      cityPlaceholder: 'Paris / Genève / Dubaï / Jakarta',
      tierLabel: 'Catégorie de Partenariat',
      volumeLabel: 'Volume Mensuel Estimé',
      cancelBtn: 'Annuler',
      submitBtn: 'Envoyer la Demande B2B',
      errorFallback: 'Veuillez remplir tous les champs obligatoires.',
    },
    footer: {
      brandDescription:
        'Boutique de haute parfumerie & conciergerie olfactive privée. VORVAN assure l’inspection multicouche des scellés du Caveau et la sécurité d’expédition de chaque flacon.',
      quickTrackTitle: 'Suivi Rapide d’Expédition',
      quickTrackSubtitle:
        'Entrez votre numéro de suivi VORVAN ou Facture Privée :',
      quickTrackBtn: 'Suivre',
      clientServicesTitle: 'Services Clients',
      explore11Houses: 'Explorer les 19 Maisons',
      apexShowcase: 'Collection Apex Prestige',
      privateInvoiceLink: 'Facture Privée',
      returnPolicyLink: 'Charte de Retour & Garantie',
      conciergeB2bTitle: 'Conciergerie & B2B',
      emailConciergeAccess: 'Accès Email Conciergerie',
      customerEmailLog: 'Registre Emails Clients',
      b2bWholesaleLink: 'B2B Wholesale / Sourcing Privé',
      contactConciergeWa: 'Contacter Conciergerie WA',
      instagramLabel: 'Instagram @vorvanofficial',
      whatsappLabel: 'WhatsApp Concierge',
      telegramLabel: 'Telegram VIP Concierge',
      rightsReserved: 'Tous droits réservés.',
    },
  },
  AR: {
    nav: {
      showroom: 'المعرض الخاص',
      preOrder: 'طلب مسبق',
      trackOrder: 'تتبع الشحنة',
      privateInvoice: 'فاتورة خاصة',
      returnPolicy: 'سياسة الإرجاع',
      inquireWa: 'استفسر عبر واتساب',
      mobileShowroom: 'المعرض',
      mobileApex: 'APEX',
      mobileUrban: 'URBAN',
      mobileHouses: '19 دار',
      mobileTrack: 'تتبع',
      mobileInvoice: 'الفاتورة',
      conciergeWaShort: 'كونسيرج WA',
      emailToastClose: 'إغلاق ✕',
      emailRegisteredSuccess:
        'تم تفعيل الوصول إلى عروض الأسعار الخاصة بنجاح وتسجيل بريدك الإلكتروني لدى كونسيرج VORVAN.',
      liveExchangeRate: 'سعر الصرف المباشر',
      languageMenuTitle: 'اللغة والعملة التلقائية',
      rateUpdatedPrefix: 'السعر النشط:',
    },
    splash: {
      vaultWhisper: 'PRIVATE OLFACTORY VAULT · MMXXVI',
      scriptCrown: 'La Maison de Haute Parfumerie',
      welcomeTitle: 'WELCOME TO VORVAN',
      tagline: 'LIFESTYLE FOR EVERYONE',
      enterVaultBtn: 'دخول الخزينة الخاصة',
      bottomNote: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
    },
    hero: {
      scriptCrown: 'La Collection Privée d’Europe',
      kickerLeft: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
      kickerRight: 'LIFESTYLE FOR EVERYONE',
      headline:
        'بوابتك الحصرية إلى أرقى روائع العطور العالمية خارج حدود التجزئة التقليدية.',
      narrativePrefix: 'مرحباً بكم في المعرض الخاص لعلامة ',
      narrativeMiddle:
        '. نقدم أرقى العطور النيش والفاخرة من أعرق الدور الأوروبية عبر نظام التسعير الخاص (',
      narrativePriceOnRequest: 'السعر عند الطلب',
      narrativeSuffix:
        ') مع فحص جودة أختام الخزينة وضمان سلامة الشحن الكاملة.',
      ctaExploreHouses: 'استكشف 19 دار عطور عالمية',
      ctaPrivateInvoice: 'فاتورة خاصة',
    },
    directCuration: {
      scriptCrown: 'L’Art de la Curation Internationale Directe',
      kicker: 'DIRECT INTERNATIONAL CURATION · TRANSPARENT SOURCING',
      title: 'The Direct Curation Privilege',
      subtitle:
        'لماذا يختار جامعو العطور الفاخرة مسار الانتقاء الدولي المباشر (Direct International Curation) لدى VORVAN بكفاءة سعرية 20%–30% أقل من المتاجر.',
      belowRetailBadge: 'أقل من السعر الرسمي في المتاجر بنسبة',
      pillars: [
        {
          index: '01',
          subtitle: 'تجاوز سلاسل التوزيع الطويلة',
          title: 'توريد مباشر من أوروبا',
          description:
            'الوصول المباشر إلى الموزعين المعتمدين في أوروبا دون تكاليف إيجارات المتاجر الفاخرة.',
        },
        {
          index: '02',
          subtitle: 'دفعات إنتاج منتقاة بعناية',
          title: 'فحص صارم لكل زجاجة',
          description:
            'يتم التحقق من رمز الأرشيف وختم المصنع وحفظ العطور في درجة حرارة مثالية داخل خزينة VORVAN.',
        },
        {
          index: '03',
          subtitle: 'امتياز القيمة العادلة 20% – 30%',
          title: 'تسعير خاص للنخبة',
          description:
            'عطور بحجم كامل ومختومة (Full-Size Sealed) بقيمة استثنائية أقل بنسبة 20% إلى 30% من أسعار التجزئة الرسمية.',
        },
      ],
    },
    ticker: {
      title: 'دور العطور العالمية المختارة',
      cities: 'باريس · غراس · لندن · نيويورك · ستوكهولم',
    },
    explorer: {
      scriptCrown: 'La Navigation Olfactive Privée',
      kicker: 'تصفح العطور الفاخرة · الدار ← الفئة ← العطر',
      title: 'استكشاف دور العطور العالمية',
      subtitle:
        'اختر دار العطور المفضلة لديك، وحدد الفئة، واستعرض الهرم العطري الكامل لكل إصدار.',
      activeMaison: 'الدار المختارة',
      allCollectionLabel: 'جميع المجموعات',
      allCollectionSub: 'كافة إصدارات هذه الدار',
      priceOnRequestNote: 'السعر عند الطلب · عرض سعر خاص',
      searchPlaceholder:
        'ابحث عن عطر أو علامة تجارية في 19 دار (مثل Baccarat، Aventus، Xerjoff)...',
      searchAriaLabel: 'ابحث عن عطر أو دار في 19 دار',
      clearSearchAriaLabel: 'مسح البحث',
      allRibbonLabel: 'الكل',
      awaitingHintBeforeBrand: 'يرجى الضغط على فئة',
      awaitingHintMiddle: 'في الشريط أعلاه لعرض مجموعة العطور.',
      awaitingHintOr: 'أو',
      awaitingHintAfter: '',
      emptyGenderCategoryLabel: 'الفئة',
      emptyGenderSeeAllBtn: '[ عرض جميع المجموعات ]',
      emptyGenderWaBtn: '[ اسأل كونسيرج واتساب ]',
      genderSubtitles: {
        GENTLEMAN: 'تركيبات رجالية فاخرة من الأخشاب النبيلة والتوابل',
        FEMME: 'أناقة راقية من أزهار غراس والعنبر الساحر',
        UNISEX: 'إبداعات عطرية فنية للجنسين',
      },
    },
    card: {
      olfactoryDossier: 'ملف العطر',
      olfactoryArchitecture: 'الهرم العطري',
      compactNotes: 'طي النوتات',
      detailPyramid: 'تفاصيل الهرم',
      openingAccord: 'الافتتاحية',
      coreIdentity: 'قلب العطر',
      privateValuation: 'التقييم الخاص',
      priceOnRequest: 'Price on Request',
      inquireViaWhatsapp: 'اطلب عرض السعر عبر واتساب',
      retailBoutiqueLabel: 'سعر المتجر:',
      privilegeBadge: 'امتياز خصم 20%–30%',
      inquireFinalPrice: 'اطلب السعر النهائي عبر الكونسيرج',
      inquireBtnShort: 'اطلب السعر',
      tgTooltip: 'استفسر عن السعر عبر تيليجرام VIP (@vorvanofficial)',
    },
    dossier: {
      headerTitle: 'ملف العطر الخاص VORVAN',
      archiveRefPrefix: 'مرجع الأرشيف',
      closeAria: 'إغلاق ملف العطر',
      masterPerfumer: 'مصمم العطر',
      concentration: 'التركيز العطري',
      olfactorySillage: 'الثبات والفوحان',
      recommendedWearing: 'أوقات الاستخدام الموصى بها',
      pyramidTitle: 'الهرم العطري (الافتتاحية · القلب · القاعدة)',
      topNotesLabel: 'المقدمة العطرية · الانطباع الأول',
      heartNotesLabel: 'قلب العطر · الهوية الجوهرية',
      baseNotesLabel: 'القاعدة العطرية · الثبات والعمق',
      noteLabel: 'ملاحظة للكونسيرج (اختياري — مثل طلب علبة هدايا أو شحن سريع):',
      notePlaceholder: 'مثال: يرجى تأكيد التوفر وإصدار الفاتورة الخاصة...',
      waCta: 'كونسيرج واتساب',
      tgCta: 'كونسيرج تيليجرام VIP',
      trustBadge1: 'Private Fragrance Curation · Direct International Archive',
      trustBadge2: 'كفاءة تسعير 20%–30% مع خيار التسليم المباشر COD',
    },
    tiers: {
      apexScript: 'Les Extraits Souverains',
      apexKicker: '01. الفئة الأولى · عطور النيش الفاخرة',
      apexTitle: 'APEX PRESTIGE',
      apexSubtitle:
        'أربع ركائز من أرقى عطور النيش العالمية ذات المكونات النادرة والفوحان الاستثنائي.',
      urbanScript: 'L’Élégance Métropolitaine',
      urbanKicker: '02. الفئة الثانية · أيقونات العطور العصرية',
      urbanTitle: 'URBAN SIGNATURES',
      urbanSubtitle:
        'كلاسيكيات عصرية من أرقى دور الأزياء الأوروبية تجمع بين الجاذبية والحضور الواثق.',
      exploreUrbanBtn: 'استكشف مجموعة 02. URBAN SIGNATURES →',
      exploreAll83Btn: 'تصفح جميع الـ 83 عطراً في 19 دار →',
    },
    extendedArchive: {
      scriptCrown: 'L’Archive Privée Étendue',
      badge: '✨ EXTENDED VAULT ARCHIVE',
      showroomTitle: '83 إصداراً رئيسياً و 668 مجموعة إضافية عالمية',
      catalogFooterTitle: 'هل تبحث عن عطر أو حجم غير مدرج أعلاه؟',
      emptySearchTitleWithKeywordPrefix: 'البحث عن "',
      emptySearchTitleWithKeywordSuffix: '" متاح عبر خدمة الكونسيرج',
      emptySearchTitleFallback: '668 عطراً إضافياً من 63 دار عطور عالمية',
      showroomDescPrefix:
        'استعرض 83 إصداراً رئيسياً من 19 دار أزياء أوروبية في معرضنا. وإذا لم تجد العطر المطلوب، يتصل فريق الكونسيرج لدينا مباشرة بـ ',
      footerDescPrefix:
        'بالإضافة إلى 83 إصداراً رئيسياً أعلاه، يتصل فريق الكونسيرج لدينا مباشرة بـ ',
      emptyDescPrefix:
        'العطر الذي تبحث عنه غير معروض ضمن 83 إصداراً رئيسياً، لكن فريق الكونسيرج يتصل مباشرة بـ ',
      highlightText: '668 عطراً إضافياً (إجمالي 63 علامة تجارية عالمية)',
      closingNote:
        'توفير في القيمة بنسبة 20%–30% أقل من سعر المتاجر الرسمية. تواصل مع الكونسيرج لمعرفة المخزون والعرض الخاص.',
      box1Tag: '+342 إصدار إضافي',
      box1Title: '19 علامة تجارية في المعرض',
      box1Desc:
        'أنواع وإصدارات أخرى من العلامات الـ 19 الرئيسية غير معروضة في المتجر.',
      box2Tag: '+326 إصدار جديد',
      box2Title: '44 علامة عالمية جديدة',
      box2Desc:
        'مجموعات من 44 دار عطور فاخرة ونيش إضافية خارج قائمة الموقع.',
      ctaExploreHouses: 'استكشف وابحث في 19 دار عطور',
      ctaWhatsapp: 'استفسر عبر واتساب الكونسيرج',
      ctaTelegram: 'استفسر عبر تيليجرام VIP',
      emptyGenderNoticePrefix: 'فئة ',
      emptyGenderNoticeSuffix:
        ' لهذه الدار غير مدرجة في قائمة الـ 83 إصداراً رئيسياً، ولكنها متوفرة ضمن الأرشيف الموسع (668 عطراً إضافياً · 63 علامة تجارية):',
    },
    invoiceBanner: {
      scriptCrown: 'Transaction Privée & Sécurisée',
      kicker: 'نظام الدفع الإلكتروني الخاص',
      title: 'هل حصلت على عرض سعر من مستشار العطور لدينا؟',
      description:
        'أدخل رمز الفاتورة الخاصة الصادر عن كونسيرج VORVAN لإتمام السداد عبر التحويل البنكي أو التسليم اليدوي COD أو التحويل الدولي PayPal & SWIFT.',
      openInvoiceBtn: 'فتح الفاتورة الخاصة',
      trackOrderBtn: 'تتبع الشحنة',
    },
    preOrder: {
      kicker: 'توريد خاص من أوروبا وعُمان',
      title: 'خدمة الطلب المسبق — عطور النيش النادرة',
      description:
        'هل تبحث عن عطر نادر؟ يوفر فريق VORVAN التوريد المباشر من Xerjoff و Amouage و Parfums de Marly و Roja Parfums.',
      estimatedLeadTime: 'مدة الوصول المتوقعة:',
      quickSelect: 'اختيار سريع:',
      b2bKicker: 'شراكات الأعمال وتوريد الجملة',
      b2bTitle: 'هل تحتاج إلى كميات تجارية (B2B Wholesale / هدايا كبار الشخصيات)؟',
      b2bButton: 'تسجيل شراكة B2B',
      formKicker: 'نموذج طلب التوريد الخاص',
      formTitle: 'تقديم طلب مسبق لعطر نيش',
      clientNameLabel: 'الاسم الكامل للعميل *',
      whatsappLabel: 'رقم واتساب الفعال *',
      houseLabel: 'دار العطور *',
      variantLabel: 'اسم العطر *',
      volumeLabel: 'حجم الزجاجة',
      notesLabel: 'ملاحظات إضافية (اختياري)',
      submitBtn: 'تسجيل الطلب المسبق',
      sendWaBtn: 'إرسال عبر واتساب',
    },
    returnPolicy: {
      kicker: 'ميثاق فحص الجودة وحماية العملاء لدى VORVAN',
      title: 'شروط الشحن وسياسة الاستبدال والضمان',
      subtitle:
        'تخضع كل شحنة تخرج من خزينة VORVAN لبروتوكول الحماية والضمان التالي.',
      clausePrefix: 'البند',
      deadlineTitle:
        'المهلة القصوى للإبلاغ: 24 ساعة من حالة "تم التسليم"',
      deadlineDesc:
        'يرجى إرسال فيديو فتح الصندوق كاملاً دون تقطيع مع صورة بطاقة الانتقاء والضمان الرسمية (Official Curation & Warranty Card) إلى واتساب VORVAN.',
      understandBtn: 'أوافق على هذه الشروط',
      sealTitles: [
        'I · سلامة الزجاجة والبخاخ',
        'II · بروتوكول فيديو فتح الصندوق',
        'III · تحمل الشحن الجوي الدولي',
        'IV · سياسة البيع النهائي',
      ],
      clauses: [
        {
          number: '01',
          title: 'نطاق الضمان (انكسار الزجاجة أو عطل البخاخ المصنعي)',
          description:
            'يسري الاستبدال الفوري فقط في حال وصول الزجاجة مكسورة أثناء الشحن أو تعطل البخاخ المصنعي بالكامل.',
        },
        {
          number: '02',
          title: 'شرط فيديو فتح الصندوق المتواصل دون تقطيع',
          description:
            'يجب إرفاق فيديو واحد متواصل دون مونتاج يبدأ من الطرد المغلق حتى أول تجربة رش للعطر.',
        },
        {
          number: '03',
          title: 'تأثيرات الشحن الجوي الدولي على العلبة الخارجية',
          description:
            'الانثناءات الطفيفة على الكرتون الخارجي نتيجة الشحن الجوي الدولي طبيعية طالما أن الزجاجة الداخلية سليمة تماماً.',
        },
        {
          number: '04',
          title: 'سياسة البيع النهائي (تفضيل الرائحة والثبات)',
          description:
            'جميع المبيعات نهائية ولا يُقبل الإرجاع بناءً على الذوق الشخصي للرائحة.',
        },
      ],
    },
    tracking: {
      backToCatalog: 'العودة إلى الكتالوج الرئيسي',
      vaultLogisticsBadge: 'الخدمات اللوجستية والشحن من خزينة VORVAN',
      kicker: 'تتبع الشحنات والربط المباشر مع شركات التوصيل',
      heading: 'تتبع حالة شحنتك وطلبك',
      subtext:
        'أدخل رقم بوليصة الشحن أو رمز الفاتورة الخاصة لمتابعة مراحل التجهيز والشحن في الوقت الفعلي.',
      searchPlaceholder: 'أدخل رقم الشحنة أو رمز الفاتورة...',
      searchBtn: 'تتبع الشحنة',
      emptyInputError: 'يرجى إدخال رقم التتبع أو رمز الفاتورة الخاصة.',
      notFoundPrefix: 'لم يتم العثور على بيانات للشحنة ذات الرمز "',
      notFoundSuffix:
        '". يرجى التأكد من مطابقة الرمز للبيانات المرسلة من كونسيرج VORVAN.',
      lockedTitle: 'بانتظار إدخال رقم الشحنة / الفاتورة',
      lockedDescBefore:
        'حفاظاً على خصوصية عملاء VORVAN، لا تظهر بيانات المستلم إلا بعد إدخال الرمز أعلاه والضغط على',
      lockedDescBtn: 'تتبع الشحنة',
      buyerLabel: 'اسم العميل:',
      destinationLabel: 'الوجهة:',
      cardRecipientTitle: 'المستلم ومدينة الوجهة',
      cardMethodTitle: 'شركة الشحن وبوليصة التتبع',
      cardItemTitle: 'العطر المطلوب',
      codMethodValue: 'تسليم شخصي مباشر VIP (دون بوليصة شحن)',
      codAreaPrefix: 'تسليم VIP · منطقة',
      unpaidWaitingLabel: '⏳ بانتظار إتمام السداد',
      paidPackingLabel: '📦 قيد التغليف بالخزينة (بانتظار رقم الشحنة)',
      awbLabelPrefix: 'رقم البوليصة:',
      vaultSealPrefix: 'ختم الخزينة:',
      topBadgeA_Cod: 'الحالة: بانتظار تأكيد موعد التسليم COD',
      topBadgeA_Exp: 'الحالة: بانتظار الدفع',
      topBadgeB: 'الحالة: تم استلام الدفع · قيد التغليف',
      topBadgeD_Cod: 'تسليم مباشر VIP (COD) · تم التسليم',
      topBadgeD_ExpPrefix: 'بوليصة الشحن',
      topBadgeC_Cod: 'طريقة التسليم: تسليم شخصي VIP (COD)',
      topBadgeC_ExpPrefix: 'بوليصة الشحن',
      mainBoxA_CodTitle:
        '⏳ بانتظار الموافقة على الشروط وتأكيد موعد COD في صفحة الفاتورة',
      mainBoxA_ExpTitle:
        '⏳ يرجى إتمام السداد ورفع إيصال التحويل في صفحة الفاتورة',
      mainBoxA_CodDescPrefix: 'تم تسجيل طلب التسليم الشخصي VIP لمنطقة',
      mainBoxA_CodDescMid:
        'في خزينة VORVAN. يرجى فتح صفحة الفاتورة للموافقة على الشروط وتأكيد الموعد مع مندوبنا.',
      mainBoxA_ExpDescPrefix: 'تم تسجيل طلبك في خزينة VORVAN عبر الناقل',
      mainBoxA_ExpDescSuffix:
        '. يرجى إتمام الدفع ورفع صورة الإيصال في صفحة الفاتورة ليتم تجهيز وشحن العطر فوراً.',
      openInvoiceCodBtn: '[ فتح الفاتورة لتأكيد COD -> ]',
      openInvoicePayBtn: '[ فتح الفاتورة لإتمام الدفع -> ]',
      mainBoxB_Title:
        '📦 تم تأكيد الدفع — جارٍ التغليف بالخزينة وبانتظار إصدار رقم الشحنة',
      mainBoxB_Desc1:
        'تم استلام إثبات الدفع بنجاح لدى كونسيرج VORVAN. تخضع الزجاجة الآن للفحص النهائي والتغليف الحراري بانتظار بوليصة',
      mainBoxB_Desc2: '. فور إدخال رقم التتبع، سينتقل المسار تلقائياً إلى وجهة',
      mainBoxB_Desc3: '.',
      mainBoxC_CodPrefix: '🚚 المندوب الخاص متجه إلى',
      mainBoxC_ExpPrefix: '🚚 الشحنة في الطريق إلى',
      mainBoxC_CodDesc1: 'الطلب مجدول للتسليم المباشر يداً بيد مع',
      mainBoxC_CodDesc2: 'مندوب VORVAN الخاص في طريقه الآن إلى موقع المستلم.',
      mainBoxC_ExpDesc1: 'تم تسليم الشحنة إلى الناقل',
      mainBoxC_ExpDesc2: 'برقم بوليصة',
      mainBoxC_ExpDesc3: 'وهي في طريقها الآن إلى',
      mainBoxD_Title: '✅ تم تسليم الشحنة للمشتري بنجاح — مكتمل',
      mainBoxD_DescPrefix: 'شحنة',
      mainBoxD_DescIn: 'في',
      mainBoxD_CodSuffix: 'تم تسليمها شخصياً عبر خدمة VORVAN VIP.',
      mainBoxD_ExpSuffix1: 'عبر',
      mainBoxD_ExpSuffix2: 'وصلت وتم استلامها بنجاح.',
      liveSatellitePrefix: 'رابط التتبع المباشر للناقل',
      liveSatelliteDesc1: 'مرتبط مباشرة بنظام التتبع الرسمي لدى',
      liveSatelliteDesc2: '. اضغط لنسخ رقم البوليصة (',
      liveSatelliteDesc3: ') وفتح بوابة التتبع الرسمية.',
      copyResiBtn: 'نسخ رقم الشحنة',
      copiedResiBtn: 'تم النسخ!',
      liveFetchingPrefix: 'جارٍ الاتصال بخادم التتبع المباشر',
      liveHistoryTitlePrefix: 'سجل التحرك المباشر للشحنة',
      liveServicePrefix: 'الخدمة:',
      tableDateHeader: 'التاريخ والوقت',
      tableLocationHeader: 'المركز / الموقع',
      tableStatusHeader: 'حالة الشحنة',
      codProtocolHeading: 'البروتوكول الرسمي للتسليم المباشر VIP',
      unboxingWarningHeading: 'تنبيه الضمان الرسمي لخزينة VORVAN',
      stagesSectionTitle: 'مراحل التتبع الذكي وفحص الجودة VORVAN',
      realtimeSyncBadge: '● مزامنة تلقائية فورية',
      verifiedLogisticsFooter: 'موثق عبر نظام لوجستيات VORVAN الآلي',
      archiveFooterBadge: 'Private Fragrance Curation · Direct International Archive',
    },
    invoice: {
      backToCatalog: 'العودة إلى الكتالوج الرئيسي',
      securityBadge: 'تسوية خاصة مشفرة من VORVAN',
      gateKicker: 'بوابة الوصول للفاتورة الخاصة VORVAN',
      gateHeading: 'أدخل رمز الفاتورة الخاصة بك',
      gateSubtext:
        'اكتب رمز الفاتورة الصادر عن كونسيرج VORVAN لعرض تفاصيل الطلب وتعليمات الدفع.',
      gatePlaceholder: 'أدخل رمز الفاتورة (مثل INV-VRV-...)',
      gateSubmitBtn: 'فتح الفاتورة',
      emptyCodeError: 'يرجى إدخال رمز الفاتورة الخاصة أولاً.',
      notFoundPrefix: 'لم يتم العثور على الفاتورة ذات الرمز "',
      notFoundSuffix:
        '". حفاظاً على خصوصية العملاء، تفتح فقط رموز الفواتير الرسمية المعتمدة.',
      marqueeTitle: 'قنوات الدفع والتسوية المعتمدة',
      lockedTitle: 'الفاتورة مقفلة حفاظاً على خصوصية العميل',
      lockedDescBefore:
        'تظهر تفاصيل الفاتورة فقط بعد إدخال الرمز الخاص أعلاه والضغط على',
      lockedDescAfter: 'أو عبر الرابط الخاص المرسل من مستشار VORVAN.',
      dossierKicker: 'فاتورة العميل الخاصة VORVAN',
      privateInvoicePrefix: 'فاتورة خاصة',
      issuedAtPrefix: 'صدرت في',
      validUntilPrefix: 'صالحة حتى',
      statusPaid: 'مدفوعة · تم التحقق',
      statusPending: 'بانتظار الدفع',
      personInChargeLabel: 'المستشار المسؤول:',
      downloadPdfBtnUnlocked: '📥 تحميل وثيقة الفاتورة الرسمية (PDF)',
      downloadPdfBtnLocked: '🔒 تحميل الفاتورة الرسمية PDF (يفتح بعد الدفع)',
      billedToLabel: 'موجهة إلى (المشتري الخاص)',
      sealQualityLabel: 'فحص أختام الخزينة وضمان السلامة',
      sealCertificationLine:
        'Private Fragrance Curation · Direct International Archive · ختم وشهادة الانتقاء الرسمية VORVAN',
      tableSectionTitle: 'تفاصيل توزيع العطور المختارة',
      colDescription: 'وصف العطر',
      colSize: 'الحجم',
      colArchiveCode: 'رمز الأرشيف',
      colQty: 'الكمية',
      colSubtotal: 'المجموع',
      archiveCodePrefix: 'رمز الأرشيف:',
      retailValuationLabel: 'السعر المرجعي الرسمي في المتاجر',
      curationPrivilegePrefix: 'امتياز انتقاء VORVAN (خصم',
      subtotalSealedLabel: 'المجموع الفرعي للعطور (Full-Size Sealed)',
      extraPrivilegeLabel: '✨ امتياز إضافي إضافي لليوم (VIP):',
      shippingDefaultLabel: 'شحن مؤمّن وتغليف حراري مزدوج الجدار',
      complimentaryLabel: 'مجاني (COMPLIMENTARY)',
      agreedTotalLabel: 'المبلغ الإجمالي المتفق عليه',
      idrApproxPrefix: '≈',
      paymentSectionKicker: 'قنوات الدفع الرسمية · كونسيرج VORVAN',
      paymentSectionTitle: 'اختر وسيلة الدفع الرسمية لدى VORVAN',
      legalHeaderTitle: '⚖️ شروط المعاملة، سياسة البيع النهائي وإخلاء المسؤولية',
      legalToggleShow: 'قراءة البنود الكاملة ▾',
      legalToggleHide: 'طي البنود ▴',
      legalClauses: [
        {
          title: '1. صفة الانتقاء المستقل (Private Fragrance Curation):',
          body: 'يقر المشتري بأن VORVAN يعمل كمستشار انتقاء مستقل عبر التوريد الدولي المباشر، مما يتيح كفاءة سعرية تتراوح بين 20% إلى 30% أقل من المتاجر التقليدية.',
        },
        {
          title: '2. التنازل عن المطالبات الذاتية المتعلقة بالرائحة:',
          body: 'إن تقييم النوتات العطرية أو الفوحان أو الثبات أو تفاعل العطر مع كيمياء البشرة هو أمر نسبي يختلف من شخص لآخر ولا يعد عيباً مصنعياً؛ لذا لا تُقبل أي مطالبات إرجاع بناءً على الذوق الشخصي.',
        },
        {
          title: '3. سياسة البيع النهائي (Final Sale):',
          body: 'لضمان معايير النظافة وسلامة المقتنيات، تعد جميع المبيعات نهائية ولا يُقبل إرجاع أي عبوة فُتح غلافها البلاستيكي أو تم رشها.',
        },
        {
          title: '4. ضمان الشحن والرشاش (فيديو فتح الصندوق إلزامي):',
          body: 'يسري الاستبدال الكامل في حال كسر الزجاج أثناء النقل أو عطل البخاخ المصنعي عند أول تجربة، بشرط إرسال فيديو فتح صندوق متواصل دون مونتاج خلال 24 ساعة من الاستلام.',
        },
        {
          title: '5. الموافقة الإلكترونية الملزمة:',
          body: 'بوضع علامة الموافقة أدناه والمتابعة للدفع، يقر المشتري بفهمه التام وموافقته الإلكترونية على جميع بنود الخدمة.',
        },
      ],
      clickwrapAgreementText:
        'لقد قرأت وفهمت ووافقت بكامل إرادتي على جميع شروط البيع النهائي وسياسة عدم الإرجاع وإخلاء المسؤولية العطرية أعلاه.',
      legalAgreedLogPrefix: '✓ تم تسجيل الموافقة الإلكترونية في:',
      tab1Kicker: 'الوسيلة 1 · التحويل البنكي الرسمي (إندونيسيا)',
      tab1Subtitle: 'Mandiri, BNI, BRI و QRIS الفوري',
      tabCodKicker: 'المندوب الخاص — الدفع عند الاستلام COD',
      tabCodSubtitle: 'التسليم الشخصي المباشر (النطاق المحلي)',
      tab2Kicker: 'الوسيلة 2 · الدفع الدولي (PAYPAL & SWIFT)',
      tab2Subtitle: 'PayPal QR وتحويل SWIFT الدولي',
      lockedPaymentTitle: 'قنوات الدفع والتأكيد مقفلة',
      lockedPaymentDescBefore:
        'يرجى تحديد مربع الموافقة على الشروط والأحكام أعلاه أولاً لفتح',
      lockedPaymentDescBold: 'تفاصيل الحسابات البنكية الرسمية',
      lockedPaymentDescAfter: 'وأزرار تأكيد الدفع.',
      codPanelKicker: 'خدمة المندوب الداخلي VORVAN · تسليم يداً بيد',
      codPanelTitle: 'الدفع عند الاستلام / التسليم المباشر الخاص',
      codPanelDesc:
        'خدمة توصيل حصرية مباشرة عبر فريق VORVAN الداخلي مع إمكانية فحص الزجاجة والختم في الموقع قبل السداد.',
      codBullet1: 'فحص الزجاجة وختم الخزينة مباشرة عند الاستلام',
      codBullet2: 'السداد عند تسليم العطر',
      officialLabel: '(رسمي)',
      nationalTransferLabel: 'تحويل محلي',
      accountNumberLabel: 'رقم الحساب:',
      holderPrefix: 'باسم:',
      copyAccountBtn: 'نسخ رقم الحساب',
      copiedAccountPrefix: 'تم نسخ رقم الحساب!',
      qrisNoteBefore: 'للدفع عبر',
      qrisNoteBold: 'QRIS الفوري (صالح لدقيقتين)',
      qrisNoteAfter:
        '، يرجى التواصل مع الكونسيرج عبر واتساب أو تيليجرام لإصدار الرمز فوراً.',
      paypalQrKicker: 'امسح رمز PAYPAL الرسمي',
      paypalMerchantTitle: 'حساب التاجر PayPal VORVAN',
      paypalOfficialLabel: 'حساب PayPal الرسمي:',
      paypalCopyEmailBtn: 'نسخ بريد PayPal الرسمي',
      paypalCopiedEmailBtn: 'تم نسخ البريد!',
      swiftKicker: 'التحويل البنكي الدولي (SWIFT)',
      swiftTitle: 'حسابات العملات الأجنبية والتحويل الدولي',
      copySwiftBtn: 'نسخ بيانات SWIFT',
      copiedSwiftBtn: 'تم النسخ!',
      proofKicker: 'التحقق الإلزامي · خزينة VORVAN',
      proofHeading: '📤 رفع إيصال الدفع (صورة أو لقطة شاشة للتحويل)',
      proofVerifiedBadge: 'تم التحقق من الإيصال',
      proofDesc:
        'لفتح أزرار التأكيد عبر واتساب وتيليجرام أدناه، يرجى رفع صورة إيصال التحويل البنكي ليتم توثيقها مباشرة في نظام VORVAN.',
      proofCompressing: 'جارٍ ضغط وحفظ الإيصال...',
      proofReupload: 'تغيير / إعادة رفع إيصال التحويل',
      proofSelectBtn: 'اختر صورة إيصال التحويل',
      proofViewBtn: 'عرض الإيصال',
      proofReadyTitle: 'صورة إيصال التحويل جاهزة',
      proofUploadedAtPrefix: 'وقت الرفع:',
      proofUnlockedHint: '✓ تم فتح أزرار التأكيد عبر واتساب وتيليجرام أدناه!',
      bottomConfirmTitle: 'هل أتممت الدفع أو جاهز لتأكيد الطلب؟',
      bottomTrackLink: 'تتبع حالة الشحنة الآن ←',
      waLockedCod: 'تأكيد موعد COD عبر واتساب (مقفل)',
      waLockedRegular: 'تأكيد الدفع عبر واتساب (مقفل)',
      waReadyCod: 'تأكيد موعد COD عبر واتساب',
      waNeedProof: '🔒 ارفع إيصال التحويل لفتح تأكيد واتساب',
      waReadyRegular: 'تأكيد إيصال الدفع عبر واتساب',
      tgLockedCod: 'تأكيد عبر تيليجرام',
      tgLockedRegular: 'تأكيد الدفع عبر تيليجرام',
      tgReadyCod: 'تأكيد عبر تيليجرام',
      tgNeedProof: '🔒 ارفع إيصال التحويل لفتح تأكيد تيليجرام',
      tgReadyRegular: 'تأكيد إيصال الدفع عبر تيليجرام',
      lightboxTitlePrefix: 'صورة إيصال الدفع',
      lightboxCloseBtn: 'إغلاق',
      pdfDownloadingSuccessPrefix: '✓ تم تنزيل ملف PDF الرسمي',
      pdfDownloadingFallback:
        'تم فتح المعاينة — اضغط على تحميل PDF إذا طلب جهازك ذلك.',
      methodLabelBank: 'تحويل بنكي رسمي (Mandiri / BNI / BRI)',
      methodLabelCod: 'COD / تسليم شخصي مباشر',
      methodLabelIntl: 'دفع دولي (PayPal / SWIFT)',
    },
    officialPdf: {
      modalHeaderTitle: 'معاينة وثيقة الفاتورة الرسمية (مقاس A4)',
      preparingBtn: 'جارٍ تجهيز PDF...',
      downloadAgainBtn: 'تحميل PDF مجدداً',
      generatingBannerPrefix: 'جارٍ إعداد وثيقة PDF مقاس A4',
      docKicker: 'وثيقة الفاتورة الرسمية (OFFICIAL INVOICE)',
      issuedPrefix: 'تاريخ الإصدار:',
      validPrefix: 'صالحة حتى:',
      statusAuthTitle: 'حالة اعتماد الوثيقة',
      issuedForTitle: 'صادرة لصالح (المشتري الخاص)',
      shippingMethodTitle: 'طريقة الشحن واللوجستيات',
      trackingNoTitle: 'رقم بوليصة التتبع:',
      valuationSectionTitle: 'تفاصيل التقييم وتوزيع المجموعات',
      colDesc: 'وصف العطر',
      colQty: 'الكمية',
      colRetail: 'سعر المتجر',
      colPrivilege: 'الامتياز',
      colCuratedPrice: 'السعر الخاص',
      discountWord: 'خصم',
      retailCompareLabel: 'سعر التجزئة المرجعي بالمتاجر',
      vorvanPrivilegePrefix: 'امتياز انتقاء VORVAN',
      subtotalCuratedLabel: 'المجموع الفرعي للعطور المختارة',
      extraVoucherLabel: 'قسيمة امتياز VIP إضافية',
      shippingInsuranceLabel: 'الشحن المؤمّن والتغليف الواقي',
      complimentaryLabel: 'مجاني',
      officialTotalLabel: 'الإجمالي الرسمي',
      legalFooterTitle: 'الملاحظات القانونية ومعايير الضمان لدى VORVAN',
      buyerConsentRecordedPrefix: '✓ تم تسجيل الموافقة الإلكترونية:',
      buyerConsentPending:
        'الموافقة الإلكترونية: بانتظار تأكيد الشروط عبر البوابة',
      legalNote1Title: '1. الانتقاء الدولي المباشر:',
      legalNote1Body:
        'يتم انتقاء كل زجاجة مباشرة من الأرشيف الدولي الرسمي مع فحص الأختام.',
      legalNote2Title: '2. ضمان فيديو الفتح المتواصل (24 ساعة):',
      legalNote2Body:
        'تتطلب مطالبات التلف أو البخاخ فيديو متواصلاً 360° خلال 24 ساعة.',
      legalNote3Title: '3. سياسة البيع النهائي:',
      legalNote3Body:
        'المبيعات نهائية ولا ترد بناءً على تفضيل الرائحة الشخصي.',
    },
    emailGateway: {
      kicker: 'سجل العملاء الخاص VORVAN',
      title: 'فتح الوصول لعروض الأسعار الخاصة وكتالوج الكونسيرج',
      desc: 'أدخل بريدك الإلكتروني مرة واحدة (دون كلمة مرور) لفتح قنوات التسعير الحصرية عبر واتساب وتيليجرام VIP.',
      continuingFor: 'متابعة الاستفسار عن:',
      emailLabel: 'البريد الإلكتروني للعميل',
      emailPlaceholder: 'your.name@domain.com',
      submitBtn: 'تفعيل وصول الكونسيرج الآن',
      footerNoteBefore: 'تتم مزامنة سجل العميل تلقائياً مع بريدنا الرسمي',
      footerNoteAfter: 'لإرسال الفواتير الخاصة وأرقام التتبع.',
      invalidEmailFallback: 'صيغة البريد الإلكتروني غير صحيحة.',
    },
    b2bModal: {
      kicker: 'VORVAN للتوريد التجاري والجملة',
      title: 'تسجيل شراكة الجملة B2B والتوريد الخاص',
      successTitlePrefix: 'تم استلام طلب شراكة B2B بنجاح',
      successDesc1: 'شكراً لك،',
      successDesc2: 'من',
      successDesc3: '. سيتواصل فريق إدارة المبيعات معكم وإرسال قائمة الأسعار إلى',
      doneBtn: 'إتمام وإغلاق',
      companyLabel: 'اسم المتجر / الشركة *',
      companyPlaceholder: 'اسم الشركة أو البوتيك',
      picLabel: 'اسم المسؤول (PIC) *',
      picPlaceholder: 'الاسم الكامل',
      contactLabel: 'واتساب العمل / البريد الرسمي *',
      contactPlaceholder: '+971... / procurement@company.com',
      cityLabel: 'المدينة *',
      cityPlaceholder: 'دبي / الرياض / جاكرتا',
      tierLabel: 'فئة الشراكة',
      volumeLabel: 'الكمية الشهرية المتوقعة',
      cancelBtn: 'إلغاء',
      submitBtn: 'إرسال طلب الشراكة B2B',
      errorFallback: 'يرجى استكمال كافة البيانات المطلوبة.',
    },
    footer: {
      brandDescription:
        'بوتيك عطور فاخرة ومستشار عطري خاص. تطبق VORVAN فحص جودة أختام الخزينة وضمان سلامة الشحن لكل زجاجة.',
      quickTrackTitle: 'التتبع السريع للشحنات',
      quickTrackSubtitle: 'أدخل رقم تتبع الشحنة أو رقم الفاتورة الخاصة:',
      quickTrackBtn: 'تتبع',
      clientServicesTitle: 'خدمات العملاء',
      explore11Houses: 'استكشاف 19 دار عطور',
      apexShowcase: 'مجموعة Apex Prestige',
      privateInvoiceLink: 'فاتورة خاصة',
      returnPolicyLink: 'سياسة الضمان والإرجاع',
      conciergeB2bTitle: 'الكونسيرج والأعمال B2B',
      emailConciergeAccess: 'تسجيل البريد الإلكتروني',
      customerEmailLog: 'سجل بريد العملاء',
      b2bWholesaleLink: 'توريد الجملة B2B',
      contactConciergeWa: 'تواصل عبر واتساب',
      instagramLabel: 'Instagram @vorvanofficial',
      whatsappLabel: 'WhatsApp Concierge',
      telegramLabel: 'Telegram VIP Concierge',
      rightsReserved: 'جميع الحقوق محفوظة.',
    },
  },
  ZH: {
    nav: {
      showroom: '私人展厅',
      preOrder: '专属预订',
      trackOrder: '物流追踪',
      privateInvoice: '私人账单',
      returnPolicy: '退换保障',
      inquireWa: 'WhatsApp 专属询价',
      mobileShowroom: '展厅',
      mobileApex: 'APEX',
      mobileUrban: 'URBAN',
      mobileHouses: '19世家',
      mobileTrack: '查快递',
      mobileInvoice: '账单',
      conciergeWaShort: 'WA 礼宾',
      emailToastClose: '关闭 ✕',
      emailRegisteredSuccess:
        '私人询价通道已成功解锁，您的邮箱已同步至 VORVAN 礼宾系统。',
      liveExchangeRate: '实时汇率',
      languageMenuTitle: '语言与自动汇率',
      rateUpdatedPrefix: '当前汇率:',
    },
    splash: {
      vaultWhisper: 'PRIVATE OLFACTORY VAULT · MMXXVI',
      scriptCrown: 'La Maison de Haute Parfumerie',
      welcomeTitle: 'WELCOME TO VORVAN',
      tagline: 'LIFESTYLE FOR EVERYONE',
      enterVaultBtn: '进入私人香氛金库',
      bottomNote: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
    },
    hero: {
      scriptCrown: 'La Collection Privée d’Europe',
      kickerLeft: 'PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE',
      kickerRight: 'LIFESTYLE FOR EVERYONE',
      headline: '突破传统零售界限，通往世界殿堂级高定香氛的私密之门。',
      narrativePrefix: '欢迎莅临 ',
      narrativeMiddle:
        ' 私人典藏展厅。我们甄选欧洲最具声望的高定品牌与沙龙香氛工坊，采用专属私密报价（',
      narrativePriceOnRequest: 'Price on Request · 尊享询价',
      narrativeSuffix: '）、金库多层封条品质检验与全程运输安全保障。',
      ctaExploreHouses: '探索 19 大高定香氛世家',
      ctaPrivateInvoice: '私人账单',
    },
    directCuration: {
      scriptCrown: 'L’Art de la Curation Internationale Directe',
      kicker: 'DIRECT INTERNATIONAL CURATION · TRANSPARENT SOURCING',
      title: 'The Direct Curation Privilege',
      subtitle:
        '为何全球资深香氛藏家青睐 VORVAN 国际直采甄选 (Direct International Curation) 渠道，尊享较专柜零售低 20%–30% 之估值优势。',
      belowRetailBadge: '低于官方专柜零售估值',
      pillars: [
        {
          index: '01',
          subtitle: '省去冗长中间分销链条',
          title: '全球供应链套利优势',
          description:
            '直接对接欧洲官方授权分销枢纽，免去奢华百货专柜高昂店租溢价。',
        },
        {
          index: '02',
          subtitle: '严选黄金生产批次',
          title: '零妥协批次核验',
          description:
            '每一瓶香氛均经过档案编码核验、原厂封膜检查，并储存于 VORVAN 恒温金库。',
        },
        {
          index: '03',
          subtitle: '私密询价特权 20% – 30%',
          title: '理性且尊贵的藏家估值',
          description:
            '以较传统百货专柜低 20% 至 30% 的私人礼宾估值，奉上 Full-Size Sealed 完整塑封高定香氛。',
        },
      ],
    },
    ticker: {
      title: '殿堂级高定香氛世家',
      cities: '巴黎 · 格拉斯 · 伦敦 · 纽约 · 斯德哥尔摩',
    },
    explorer: {
      scriptCrown: 'La Navigation Olfactive Privée',
      kicker: 'BESPOKE OLFACTORY NAVIGATION · 品牌 → 格调 → 香氛',
      title: '探索世界殿堂级香氛世家',
      subtitle:
        '选择您心仪的高定时装屋或沙龙香氛工坊，筛选气质定位，鉴赏完整前中后调香氛金字塔。',
      activeMaison: '当前品牌',
      allCollectionLabel: '全部典藏系列',
      allCollectionSub: '展示该品牌旗下所有甄选香氛',
      priceOnRequestNote: 'Price on Request · 礼宾私密询价',
      searchPlaceholder:
        '在 19 大香氛世家中搜索香水或品牌（例如 Baccarat, Aventus, Xerjoff）...',
      searchAriaLabel: '搜索 19 大香氛世家的香水或品牌',
      clearSearchAriaLabel: '清除搜索',
      allRibbonLabel: '全部',
      awaitingHintBeforeBrand: '请点击上方栏中的',
      awaitingHintMiddle: '分类以展开典藏香水展示。',
      awaitingHintOr: '或',
      awaitingHintAfter: '',
      emptyGenderCategoryLabel: '分类',
      emptyGenderSeeAllBtn: '[ 查看该品牌全部系列 ]',
      emptyGenderWaBtn: '[ 咨询 WHATSAPP 礼宾部 ]',
      genderSubtitles: {
        GENTLEMAN: '绅士风范 · 珍贵木质与威严辛香',
        FEMME: '高定优雅 · 格拉斯花卉与感性琥珀',
        UNISEX: '无界沙龙 · 超越性别的艺术炼金术',
      },
    },
    card: {
      olfactoryDossier: '香调档案',
      olfactoryArchitecture: '香氛金字塔结构',
      compactNotes: '收起香调',
      detailPyramid: '完整金字塔',
      openingAccord: '前调开篇',
      coreIdentity: '核心中调',
      privateValuation: '私人礼宾估值',
      priceOnRequest: 'Price on Request',
      inquireViaWhatsapp: '通过 WhatsApp 获取专属报价',
      retailBoutiqueLabel: '专柜零售价:',
      privilegeBadge: '尊享礼宾特惠 20%–30% OFF',
      inquireFinalPrice: '联系礼宾顾问获取最终报价',
      inquireBtnShort: '咨询报价',
      tgTooltip: '通过 Telegram VIP 询价 (@vorvanofficial)',
    },
    dossier: {
      headerTitle: 'VORVAN 香氛典藏档案',
      archiveRefPrefix: '档案编号',
      closeAria: '关闭香氛档案',
      masterPerfumer: '调香大师',
      concentration: '香精浓度',
      olfactorySillage: '留香与扩散表现',
      recommendedWearing: '推荐佩戴场合',
      pyramidTitle: '香氛金字塔结构（前调 · 中调 · 尾调）',
      topNotesLabel: '前调 · 初印象气息',
      heartNotesLabel: '中调 · 核心香氛灵魂',
      baseNotesLabel: '尾调 · 沉韵与留香轨迹',
      noteLabel: '给礼宾顾问的备注（选填 — 如礼盒包装或加急配送需求）：',
      notePlaceholder: '例如：请协助核实金库库存并开具私人网页账单...',
      waCta: 'WhatsApp 礼宾部',
      tgCta: 'Telegram VIP 礼宾部',
      trustBadge1: 'Private Fragrance Curation · Direct International Archive',
      trustBadge2: '尊享 20%–30% 估值礼遇及专员当面交付 COD 选项',
    },
    tiers: {
      apexScript: 'Les Extraits Souverains',
      apexKicker: '01. 殿堂级沙龙甄选 · HAUTE NICHE & EXTRAITS',
      apexTitle: 'APEX PRESTIGE',
      apexSubtitle:
        '世界高定香氛的四座巅峰之作。甄选珍稀天然原料，带来震撼留香与非凡气场。',
      urbanScript: 'L’Élégance Métropolitaine',
      urbanKicker: '02. 都会高定经典 · MODERN METROPOLITAN ICONS',
      urbanTitle: 'URBAN SIGNATURES',
      urbanSubtitle:
        '来自欧洲顶级时装屋的现代经典之作，从商务会议到晚宴盛典皆散发从容魅力。',
      exploreUrbanBtn: '探索 02. URBAN SIGNATURES 系列 →',
      exploreAll83Btn: '前往 19 HOUSES 探索全部 83 款典藏 →',
    },
    extendedArchive: {
      scriptCrown: 'L’Archive Privée Étendue',
      badge: '✨ EXTENDED VAULT ARCHIVE',
      showroomTitle: '83 款核心甄选与 668 款全球延展珍藏',
      catalogFooterTitle: '未在上方看到您寻找的香氛或规格？',
      emptySearchTitleWithKeywordPrefix: '“',
      emptySearchTitleWithKeywordSuffix: '” 可通过私人礼宾部专属调拨',
      emptySearchTitleFallback: '涵盖 63 个国际品牌的 668 款延展珍藏香氛',
      showroomDescPrefix:
        '探索线上展厅源自 19 大欧洲时装屋的 83 款核心甄选。若您寻觅的特定香氛尚未列出，我们的礼宾系统可直连 ',
      footerDescPrefix: '除上述 83 款核心甄选外，我们的私人礼宾系统更直连 ',
      emptyDescPrefix:
        '您所搜寻的香氛暂未列入线上 83 款常规展陈，但我们的私人礼宾系统可直连 ',
      highlightText: '668 款延展香氛档案（共计 63 个国际奢华品牌）',
      closingNote:
        '礼宾甄选尊享较专柜零售价低 20%–30% 之估值优势。请联系礼宾顾问查询现货与私人报价。',
      box1Tag: '+342 款延展 SKU',
      box1Title: '19 个线上核心品牌',
      box1Desc: '来自 19 个主要品牌但暂未在线上展出的其他香调与版本。',
      box2Tag: '+326 款全新 SKU',
      box2Title: '44 个新增国际品牌',
      box2Desc: '线上名录之外的 44 个欧洲高定及小众沙龙香水品牌珍藏。',
      ctaExploreHouses: '前往 19 HOUSES 探索与搜索',
      ctaWhatsapp: '通过 WHATSAPP 礼宾部咨询',
      ctaTelegram: '通过 TELEGRAM VIP 咨询',
      emptyGenderNoticePrefix: '该品牌的 ',
      emptyGenderNoticeSuffix:
        ' 系列未收录于线上 83 款核心展陈，但可通过 668 款延展档案（共 63 个国际品牌）调拨：',
    },
    invoiceBanner: {
      scriptCrown: 'Transaction Privée & Sécurisée',
      kicker: 'PRIVATE WEB CHECKOUT SYSTEM',
      title: '已收到我们礼宾顾问发送的专属报价？',
      description:
        '请输入 VORVAN 官方礼宾顾问为您签发的专属私人账单编号，支持官方银行转账、专员当面交付 COD 或 PayPal / SWIFT 国际支付。',
      openInvoiceBtn: '打开专属账单',
      trackOrderBtn: '查询物流状态',
    },
    preOrder: {
      kicker: '欧洲与阿曼专属直配',
      title: 'Pre-Order 专属预订 — 珍稀沙龙香氛',
      description:
        '正在寻找常规展厅之外的罕见高定香氛？VORVAN 私人采购团队提供 Xerjoff、Amouage、Parfums de Marly 与 Roja Parfums 欧洲专柜直采服务。',
      estimatedLeadTime: '预计到货周期：',
      quickSelect: '快速选择：',
      b2bKicker: '企业定制与精品买手店合作',
      b2bTitle: '需要大宗采购配额 (B2B Wholesale / 企业 VIP 伴手礼)？',
      b2bButton: '申请 B2B 合作',
      formKicker: '专属配额申请表',
      formTitle: '提交高定沙龙香预订申请',
      clientNameLabel: '客户全名 *',
      whatsappLabel: 'WhatsApp 号码 *',
      houseLabel: '香氛品牌 *',
      variantLabel: '香氛名称 *',
      volumeLabel: '容量规格',
      notesLabel: '批次偏好 / 特殊备注（选填）',
      submitBtn: '登记预订申请',
      sendWaBtn: '通过 WA 发送',
    },
    returnPolicy: {
      kicker: 'VORVAN 品质检验与客户权益宪章',
      title: '国际运输条款与退换保障政策',
      subtitle:
        '为确保高价值沙龙及高定香氛的完好无损，所有自 VORVAN 金库发出的包裹均遵循以下保障协议。',
      clausePrefix: '条款',
      deadlineTitle: '理赔申报时效：物流显示“已签收”后 24 小时内',
      deadlineDesc:
        '请将完整无剪辑的开箱视频及官方甄选与保修证书卡 (Official Curation & Warranty Card) 照片发送至 VORVAN WhatsApp 礼宾部。',
      understandBtn: '我已阅读并同意上述条款',
      sealTitles: [
        'I · 瓶身与喷头物理完整性',
        'II · 无剪辑开箱视频协议',
        'III · 国际航空货运外盒容差',
        'IV · 最终销售政策',
      ],
      clauses: [
        {
          number: '01',
          title: '退换适用范围（玻璃瓶身破裂或原厂喷头故障）',
          description:
            '1对1换新服务仅适用于运输途中玻璃瓶身破裂，或原厂喷头完全无法按压喷雾的机械制造瑕疵。',
        },
        {
          number: '02',
          title: '必须提供一镜到底无剪辑开箱视频',
          description:
            '所有理赔申请必须附带从快递外包装完好未拆封状态开始、展示面单与金库质量封条直至首次喷雾测试的连续无剪辑视频。',
        },
        {
          number: '03',
          title: '国际航空货运外盒细微折痕说明',
          description:
            '因跨国航空货运气压或海关查验导致外层纸盒出现细微折痕属正常现象，只要内部塑封与香水瓶身完好均不属于质量瑕疵。',
        },
        {
          number: '04',
          title: '最终销售政策（个人气味偏好与留香感知）',
          description:
            '所有交易均为最终销售（FINAL SALE），恕不接受因个人气味喜好（盲买不合）或肤质差异导致的留香主观感知退换。',
        },
      ],
    },
    tracking: {
      backToCatalog: '返回主目录',
      vaultLogisticsBadge: 'VORVAN 金库物流与调度中心',
      kicker: 'VORVAN 自动快递追踪与实时节点系统',
      heading: '实时追踪您的包裹状态',
      subtext:
        '输入您的官方快递运单号（JNE / J&T Express / SiCepat / Paxel / Pos Indonesia / Anteraja）或私人账单编号，实时查看金库打包与派送进度。',
      searchPlaceholder: '输入运单号或私人账单编号...',
      searchBtn: '查询物流状态',
      emptyInputError: '请输入您的快递运单号或私人账单编号。',
      notFoundPrefix: '未找到编号为“',
      notFoundSuffix:
        '”的物流记录，请确认运单号或账单号与 VORVAN 礼宾顾问发送的一致。',
      lockedTitle: '等待输入运单号或账单编号',
      lockedDescBefore:
        '为保障 VORVAN 客户隐私，收件信息仅在您于上方输入运单号或账单编号并点击',
      lockedDescBtn: '查询物流状态',
      buyerLabel: '客户姓名：',
      destinationLabel: '目的地：',
      cardRecipientTitle: '收件人与目的地',
      cardMethodTitle: '物流方式与运单号',
      cardItemTitle: '预订香氛',
      codMethodValue: 'VIP 专员当面交付 COD（无需第三方快递单）',
      codAreaPrefix: 'VIP 当面交付 · 区域',
      unpaidWaitingLabel: '⏳ 等待完成付款',
      paidPackingLabel: '📦 金库包装中（等待录入快递单号）',
      awbLabelPrefix: '运单号：',
      vaultSealPrefix: '金库封条编号：',
      topBadgeA_Cod: '状态：等待确认 COD 当面交付预约',
      topBadgeA_Exp: '状态：等待付款',
      topBadgeB: '状态：款项已确认 · 金库打包中',
      topBadgeD_Cod: 'VIP 当面交付 (COD) · 已送达',
      topBadgeD_ExpPrefix: '官方运单',
      topBadgeC_Cod: '交付方式：VIP 当面交付 (COD)',
      topBadgeC_ExpPrefix: '官方运单',
      mainBoxA_CodTitle: '⏳ 请前往私人账单页面勾选条款并确认 COD 交付时间',
      mainBoxA_ExpTitle: '⏳ 请前往私人账单页面完成付款并上传转账凭证',
      mainBoxA_CodDescPrefix: '您的 VIP 当面交付 (COD) 订单（区域：',
      mainBoxA_CodDescMid:
        '）已登记至 VORVAN 金库。请打开账单页面勾选法律条款并确认当面交付时间。',
      mainBoxA_ExpDescPrefix: '您的订单已登记至 VORVAN 金库，承运快递为',
      mainBoxA_ExpDescSuffix:
        '。请完成付款并在账单页面上传转账凭证，以便我们立即打包发出。',
      openInvoiceCodBtn: '[ 打开账单页面确认 COD -> ]',
      openInvoicePayBtn: '[ 打开账单页面完成付款 -> ]',
      mainBoxB_Title: '📦 付款已核验 — 金库双层保温箱打包中，等待录入快递单号',
      mainBoxB_Desc1:
        'VORVAN 礼宾部已收到您的付款凭证。香氛正在进行最终质检与双层保温包装，等待录入',
      mainBoxB_Desc2: '官方运单号。管理员录入后，状态将自动更新为发往',
      mainBoxB_Desc3: '的运输途中。',
      mainBoxC_CodPrefix: '🚚 VIP COD 专员正在派送前往',
      mainBoxC_ExpPrefix: '🚚 包裹正运输前往',
      mainBoxC_CodDesc1: '本订单已安排 VIP 专员与',
      mainBoxC_CodDesc2: '当面交付，目前专员正前往收件地址。',
      mainBoxC_ExpDesc1: '您的包裹已交由',
      mainBoxC_ExpDesc2: '承运，运单号',
      mainBoxC_ExpDesc3: '，目前正派送前往',
      mainBoxD_Title: '✅ 包裹已由买家签收 — 交易完成',
      mainBoxD_DescPrefix: '发往',
      mainBoxD_DescIn: '（地址：',
      mainBoxD_CodSuffix: '）的香氛已由 VORVAN VIP 专员当面顺利交付。',
      mainBoxD_ExpSuffix1: '经由',
      mainBoxD_ExpSuffix2: '派送并已完好签收。',
      liveSatellitePrefix: '官方快递实时追踪直连',
      liveSatelliteDesc1: '已直连官方追踪系统：',
      liveSatelliteDesc2: '。点击右侧按钮可自动复制真实运单号（',
      liveSatelliteDesc3: '）并跳转官方实时查询页面。',
      copyResiBtn: '复制运单号',
      copiedResiBtn: '已复制运单号！',
      liveFetchingPrefix: '正在连接快递实时服务器：',
      liveHistoryTitlePrefix: '实时物流轨迹记录',
      liveServicePrefix: '服务类型：',
      tableDateHeader: '日期与时间',
      tableLocationHeader: '中转站 / 位置',
      tableStatusHeader: '物流状态详情',
      codProtocolHeading: 'VORVAN VIP 当面交付官方查验规范',
      unboxingWarningHeading: 'VORVAN 金库官方质保提示',
      stagesSectionTitle: 'VORVAN 智能物流追踪与金库质检四阶段',
      realtimeSyncBadge: '● 实时进度自动同步',
      verifiedLogisticsFooter: '已通过 VORVAN 自动物流系统核验',
      archiveFooterBadge: 'Private Fragrance Curation · Direct International Archive',
    },
    invoice: {
      backToCatalog: '返回主目录',
      securityBadge: 'VORVAN 加密私人结算系统',
      gateKicker: 'VORVAN 私人账单访问入口',
      gateHeading: '请输入您的私人账单编号',
      gateSubtext:
        '输入 VORVAN 礼宾顾问签发的官方账单代码，即可查看订单明细与付款指引。',
      gatePlaceholder: '输入账单编号（例如 INV-VRV-...）',
      gateSubmitBtn: '打开账单',
      emptyCodeError: '请先输入您的私人账单编号。',
      notFoundPrefix: '未找到编号为“',
      notFoundSuffix:
        '”的账单。为保障客户隐私，仅限有效的官方私人账单编号可被开启。',
      marqueeTitle: '官方授权支付与结算渠道',
      lockedTitle: '账单已锁定以保障客户隐私',
      lockedDescBefore:
        '为保护 VORVAN 藏家交易私密性，账单详情仅在上方输入私人账单编号并点击',
      lockedDescAfter: '或通过礼宾顾问发送的专属链接后显示。',
      dossierKicker: 'VORVAN 私人客户账单',
      privateInvoicePrefix: '私人账单',
      issuedAtPrefix: '签发时间：',
      validUntilPrefix: '有效期至：',
      statusPaid: '已付款 · 核验完成',
      statusPending: '待付款',
      personInChargeLabel: '专属顾问：',
      downloadPdfBtnUnlocked: '📥 下载官方正式账单文档 (PDF)',
      downloadPdfBtnLocked: '🔒 下载官方正式 PDF 账单（完成付款后解锁）',
      billedToLabel: '收件人 / 私人买家',
      sealQualityLabel: '金库封条质检与物理完好保障',
      sealCertificationLine:
        'Private Fragrance Curation · Direct International Archive · VORVAN 官方封条与甄选证书',
      tableSectionTitle: '香氛典藏配额明细',
      colDescription: '藏品描述',
      colSize: '规格',
      colArchiveCode: '档案编码',
      colQty: '数量',
      colSubtotal: '小计',
      archiveCodePrefix: '档案编码：',
      retailValuationLabel: '官方专柜零售参考价',
      curationPrivilegePrefix: 'VORVAN 甄选礼遇（立省',
      subtotalSealedLabel: '香氛藏品小计（Full-Size Sealed）',
      extraPrivilegeLabel: '✨ 今日额外尊享礼遇（VIP 礼券）：',
      shippingDefaultLabel: '全额保价运输与双层保温防护箱',
      complimentaryLabel: '尊享免运费 (COMPLIMENTARY)',
      agreedTotalLabel: '最终确认应付总额',
      idrApproxPrefix: '≈',
      paymentSectionKicker: '官方结算通道 · VORVAN 官方礼宾部',
      paymentSectionTitle: '选择 VORVAN 官方支付方式',
      legalHeaderTitle: '⚖️ 交易条款、最终销售声明及主观气味免责协议',
      legalToggleShow: '展开完整条款 ▾',
      legalToggleHide: '收起条款 ▴',
      legalClauses: [
        {
          title: '1. 独立甄选机构身份 (Private Fragrance Curation)：',
          body: '买方理解并同意 VORVAN 作为独立香氛甄选机构，通过国际直采渠道绕过传统商场专柜溢价，将 20%–30% 的渠道效率直接回馈客户。',
        },
        {
          title: '2. 主观香气感知与皮肤差异免责声明：',
          body: '对香调、扩散度、留香时长、批次自然醇化差异的主观感受及个人期待均不构成质量瑕疵。香水与个人体温及肤质反应因人而异，VORVAN 不受理基于个人气味偏好的退换或退款请求。',
        },
        {
          title: '3. 最终销售政策 (Final Sale)：',
          body: '为严格保障卫生与藏品完整度，所有订单均为最终销售（FINAL SALE）。一旦拆封外层透明塑封膜或按压喷雾，概不退换。',
        },
        {
          title: '4. 破损与喷头故障质保（须提供完整开箱视频）：',
          body: '若运输途中有玻璃破损、首次试喷喷头卡顿故障或错发款式，凭签收后 24 小时内提交的连续无剪辑 360° 开箱视频可享 1 对 1 免费换新。',
        },
        {
          title: '5. 电子签署与合规交易确认：',
          body: '勾选下方同意框并继续付款即代表买方已充分阅读并自愿受上述全部服务条款与保障协议约束。',
        },
      ],
      clickwrapAgreementText:
        '我已完整阅读、充分理解并自愿同意上述 VORVAN 最终销售政策、不可退换规定及主观气味免责条款。',
      legalAgreedLogPrefix: '✓ 电子协议确认时间已记录：',
      tab1Kicker: '方式 1 · 官方银行转账 (印尼本地银行)',
      tab1Subtitle: 'Mandiri, BNI, BRI 与即时 QRIS',
      tabCodKicker: '专属专员 — 当面交付 COD',
      tabCodSubtitle: '专员当面交付 (限定支持区域)',
      tab2Kicker: '方式 2 · 国际支付 (PAYPAL & SWIFT)',
      tab2Subtitle: 'PayPal 二维码与 SWIFT 国际电汇',
      lockedPaymentTitle: '付款账号与确认按钮已锁定',
      lockedPaymentDescBefore: '请先勾选上方的交易条款与条件确认框，即可解锁',
      lockedPaymentDescBold: '官方收款账号与付款说明',
      lockedPaymentDescAfter: '以及付款确认按钮。',
      codPanelKicker: 'VORVAN 内部专属快递 · 当面检验交付',
      codPanelTitle: 'COD / 专员当面交付服务',
      codPanelDesc:
        '由 VORVAN 内部专员直接送达约定地点，您可当场查验香水瓶身、原厂封条与喷头后完成付款。',
      codBullet1: '现场当面查验瓶身与金库封条',
      codBullet2: '交付当场完成结算',
      officialLabel: '(官方账号)',
      nationalTransferLabel: '印尼国内转账',
      accountNumberLabel: '银行账号：',
      holderPrefix: '户名：',
      copyAccountBtn: '复制银行账号',
      copiedAccountPrefix: '银行账号已复制！',
      qrisNoteBefore: '如需使用',
      qrisNoteBold: '即时 QRIS（有效期 2 分钟）',
      qrisNoteAfter: '付款，请通过 WhatsApp 或 Telegram 联系礼宾部实时生成二维码。',
      paypalQrKicker: '扫描官方 PAYPAL 收款码',
      paypalMerchantTitle: 'VORVAN PayPal 官方商户',
      paypalOfficialLabel: '官方 PayPal 账户：',
      paypalCopyEmailBtn: '复制官方 PayPal 邮箱',
      paypalCopiedEmailBtn: 'PayPal 邮箱已复制！',
      swiftKicker: '国际银行电汇 (SWIFT WIRE)',
      swiftTitle: '外币收款账户与 SWIFT 国际电汇',
      copySwiftBtn: '复制 SWIFT 信息',
      copiedSwiftBtn: '已复制！',
      proofKicker: '必需核验步骤 · VORVAN 金库',
      proofHeading: '📤 上传付款凭证（银行回单或转账截图）',
      proofVerifiedBadge: '凭证已核验',
      proofDesc:
        '为开启下方 WhatsApp 与 Telegram 确认按钮，请上传转账回单或网银截图。图片将自动轻量化压缩并直传至 VORVAN 后台系统。',
      proofCompressing: '正在压缩并保存转账凭证...',
      proofReupload: '更换 / 重新上传付款凭证',
      proofSelectBtn: '选择转账凭证照片 / 截图',
      proofViewBtn: '查看已传凭证',
      proofReadyTitle: '付款凭证已准备就绪',
      proofUploadedAtPrefix: '上传时间：',
      proofUnlockedHint: '✓ 下方 WhatsApp 与 Telegram 确认按钮已解锁！',
      bottomConfirmTitle: '已完成付款或准备确认您的订单？',
      bottomTrackLink: '实时查询物流单号状态 →',
      waLockedCod: '通过 WHATSAPP 确认 COD 预约（已锁定）',
      waLockedRegular: '通过 WhatsApp 确认付款（已锁定）',
      waReadyCod: '通过 WHATSAPP 确认 COD 交付预约',
      waNeedProof: '🔒 请先上传转账凭证以解锁 WhatsApp 确认',
      waReadyRegular: '通过 WhatsApp 发送付款凭证确认',
      tgLockedCod: '通过 TELEGRAM 确认',
      tgLockedRegular: '通过 Telegram 确认付款',
      tgReadyCod: '通过 TELEGRAM 确认',
      tgNeedProof: '🔒 请先上传转账凭证以解锁 Telegram 确认',
      tgReadyRegular: '通过 Telegram 发送付款凭证确认',
      lightboxTitlePrefix: '付款凭证照片',
      lightboxCloseBtn: '关闭',
      pdfDownloadingSuccessPrefix: '✓ 官方 PDF 文档',
      pdfDownloadingFallback:
        '文档预览已打开 — 如浏览器提示下载，请点击再次下载 PDF。',
      methodLabelBank: '官方银行转账 (Mandiri / BNI / BRI)',
      methodLabelCod: 'COD / 专员当面交付',
      methodLabelIntl: '国际支付 (PayPal / SWIFT)',
    },
    officialPdf: {
      modalHeaderTitle: '官方正式账单预览（A4 标准版式）',
      preparingBtn: '正在生成 PDF...',
      downloadAgainBtn: '重新下载 PDF',
      generatingBannerPrefix: '正在排版生成 A4 PDF 文档',
      docKicker: '官方正式账单 (OFFICIAL INVOICE)',
      issuedPrefix: '签发日期：',
      validPrefix: '有效期至：',
      statusAuthTitle: '文档授权状态',
      issuedForTitle: '收件客户（私人买家）',
      shippingMethodTitle: '物流方式与配送信息',
      trackingNoTitle: '快递运单编号：',
      valuationSectionTitle: '官方估值与典藏配额明细',
      colDesc: '藏品描述',
      colQty: '数量',
      colRetail: '专柜价',
      colPrivilege: '礼宾优惠',
      colCuratedPrice: '甄选价',
      discountWord: '立省',
      retailCompareLabel: '官方专柜零售参考价',
      vorvanPrivilegePrefix: 'VORVAN 甄选礼遇',
      subtotalCuratedLabel: '甄选藏品小计',
      extraVoucherLabel: '额外 VIP 专属礼券',
      shippingInsuranceLabel: '保价物流与防护包装费',
      complimentaryLabel: '免运费',
      officialTotalLabel: '官方账单总额',
      legalFooterTitle: '法律声明、甄选标准与 VORVAN 质保条款',
      buyerConsentRecordedPrefix: '✓ 买家电子签署已记录：',
      buyerConsentPending: '买家电子签署：等待在 VORVAN 账单门户勾选确认',
      legalNote1Title: '1. Direct International Curation：',
      legalNote1Body:
        '每瓶香氛均直采自官方国际档案渠道，并经过金库多层封条检验。',
      legalNote2Title: '2. 360° 无剪辑开箱质保（24小时）：',
      legalNote2Body:
        '破损或喷头故障须于签收后 24 小时内提交一镜到底开箱视频。',
      legalNote3Title: '3. 最终销售政策：',
      legalNote3Body:
        '所有交易均为最终销售，恕不因个人气味偏好退换。',
    },
    emailGateway: {
      kicker: 'VORVAN 私人客户登记处',
      title: '解锁私人报价与礼宾典藏目录',
      desc: '仅需填写一次电子邮箱（无需密码），即可立即开启 WhatsApp 与 Telegram VIP 私人报价通道。',
      continuingFor: '继续咨询以下香氛：',
      emailLabel: '客户电子邮箱',
      emailPlaceholder: 'your.name@domain.com',
      submitBtn: '立即开启礼宾访问权限',
      footerNoteBefore: '客户登记信息将自动同步至官方礼宾邮箱',
      footerNoteAfter: '用于后续发送私人账单及快递单号。',
      invalidEmailFallback: '电子邮箱格式不正确。',
    },
    b2bModal: {
      kicker: 'VORVAN 商业贸易与私人采购部',
      title: 'B2B 批发与私人采购合作申请',
      successTitlePrefix: 'B2B 合作申请已成功受理',
      successDesc1: '感谢您，',
      successDesc2: '（',
      successDesc3: '）。VORVAN 商务总监团队将把分级批发报价表发送至',
      doneBtn: '完成并返回',
      companyLabel: '精品店 / 公司名称 *',
      companyPlaceholder: '您的公司或商业实体名称',
      picLabel: '负责人姓名 (PIC) *',
      picPlaceholder: '负责人全名',
      contactLabel: '商务 WhatsApp / 企业邮箱 *',
      contactPlaceholder: '+86... / procurement@company.com',
      cityLabel: '所在城市 *',
      cityPlaceholder: '上海 / 香港 / 新加坡 / 雅加达',
      tierLabel: '合作类别',
      volumeLabel: '预计月度采购量',
      cancelBtn: '取消',
      submitBtn: '提交 B2B 合作申请',
      errorFallback: '请完整填写所有必填合作信息。',
    },
    footer: {
      brandDescription:
        '高定奢华香氛买手精品店与私人气味礼宾部。VORVAN 为金库发出的每一瓶香氛提供多层封条品质检验与运输安全保障。',
      quickTrackTitle: '快速物流追踪',
      quickTrackSubtitle: '输入您的 VORVAN 运单号或私人账单编号：',
      quickTrackBtn: '查询',
      clientServicesTitle: '客户服务',
      explore11Houses: '探索 19 大香氛世家',
      apexShowcase: 'Apex Prestige 典藏展厅',
      privateInvoiceLink: '私人账单',
      returnPolicyLink: '退换保障与理赔条款',
      conciergeB2bTitle: '礼宾部与 B2B 合作',
      emailConciergeAccess: '礼宾部邮箱登记',
      customerEmailLog: '客户邮箱档案',
      b2bWholesaleLink: 'B2B 批发 / 私人采购合作',
      contactConciergeWa: '联系 WhatsApp 礼宾部',
      instagramLabel: 'Instagram @vorvanofficial',
      whatsappLabel: 'WhatsApp Concierge',
      telegramLabel: 'Telegram VIP Concierge',
      rightsReserved: '版权所有.',
    },
  },
};

export function getTranslation(locale: SupportedLocale): TranslationDictionary {
  return TRANSLATIONS[locale] || TRANSLATIONS.ID;
}
