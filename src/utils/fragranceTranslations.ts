import type { SupportedLocale } from '../i18n/translations';
import type { FragranceItem, GenderCategory } from '../types/fragrance';

export function localizeGenderLabel(
  gender: GenderCategory | string,
  locale: SupportedLocale = 'ID'
): string {
  const upper = String(gender || '').toUpperCase();
  if (locale === 'ID' || locale === 'EN') {
    return upper;
  }
  if (locale === 'FR') {
    if (upper === 'GENTLEMAN') return 'HOMME';
    if (upper === 'FEMME') return 'FEMME';
    if (upper === 'UNISEX') return 'MIXTE';
    return upper;
  }
  if (locale === 'AR') {
    if (upper === 'GENTLEMAN') return 'رجالي';
    if (upper === 'FEMME') return 'نسائي';
    if (upper === 'UNISEX') return 'للجنسين';
    return upper;
  }
  if (locale === 'ZH') {
    if (upper === 'GENTLEMAN') return '男士';
    if (upper === 'FEMME') return '女士';
    if (upper === 'UNISEX') return '中性';
    return upper;
  }
  return upper;
}

const LONGEVITY_EXACT_MAP: Record<string, Record<Exclude<SupportedLocale, 'ID'>, string>> = {
  '6 - 8 Jam (Moderate & Intimate)': {
    EN: '6 - 8 Hours (Moderate & Intimate)',
    FR: '6 - 8 Heures (Modéré & Intime)',
    AR: '6 - 8 ساعات (فوحان معتدل وراقي)',
    ZH: '6 - 8 小时（优雅贴肤留香）',
  },
  '6 - 8 Jam (Fresh & Clean)': {
    EN: '6 - 8 Hours (Fresh & Clean)',
    FR: '6 - 8 Heures (Frais & Pur)',
    AR: '6 - 8 ساعات (منعش ونظيف)',
    ZH: '6 - 8 小时（清新洁净留香）',
  },
  '7 - 9 Jam (Moderate to Long)': {
    EN: '7 - 9 Hours (Moderate to Long)',
    FR: '7 - 9 Heures (Modéré à Longue Tenue)',
    AR: '7 - 9 ساعات (ثبات متوسط إلى طويل)',
    ZH: '7 - 9 小时（中长效留香）',
  },
  '8 - 10 Jam (Moderate to Strong)': {
    EN: '8 - 10 Hours (Moderate to Strong)',
    FR: '8 - 10 Heures (Modéré à Intense)',
    AR: '8 - 10 ساعات (ثبات قوي وفواح)',
    ZH: '8 - 10 小时（中强效扩散）',
  },
  '8 - 10 Jam (Long-Lasting)': {
    EN: '8 - 10 Hours (Long-Lasting)',
    FR: '8 - 10 Heures (Longue Tenue)',
    AR: '8 - 10 ساعات (ثبات طويل الأمد)',
    ZH: '8 - 10 小时（持久留香）',
  },
  '8 - 12 Jam (Long-Lasting & Radiant)': {
    EN: '8 - 12 Hours (Long-Lasting & Radiant)',
    FR: '8 - 12 Heures (Longue Tenue & Rayonnant)',
    AR: '8 - 12 ساعة (ثبات طويل وإشراق عطري)',
    ZH: '8 - 12 小时（持久璨亮扩散）',
  },
  '10 - 12 Jam (Strong & Enveloping)': {
    EN: '10 - 12 Hours (Strong & Enveloping)',
    FR: '10 - 12 Heures (Intense & Enveloppant)',
    AR: '10 - 12 ساعة (فوحان قوي ومغلف)',
    ZH: '10 - 12 小时（浓郁包裹留香）',
  },
  '10 - 14 Jam (Powerful Extrait)': {
    EN: '10 - 14 Hours (Powerful Extrait)',
    FR: '10 - 14 Heures (Extrait Puissant)',
    AR: '10 - 14 ساعة (تركيز إكستريت فائق الثبات)',
    ZH: '10 - 14 小时（高浓度精粹强效留香）',
  },
  '12+ Jam (Eternal Projection)': {
    EN: '12+ Hours (Eternal Projection)',
    FR: '12+ Heures (Sillage Éternel)',
    AR: 'أكثر من 12 ساعة (فوحان استثنائي خالد)',
    ZH: '12+ 小时（传奇级持久扩散）',
  },
  '12+ Jam (Beast Mode Projection)': {
    EN: '12+ Hours (Beast Mode Projection)',
    FR: '12+ Heures (Sillage Spectaculaire)',
    AR: 'أكثر من 12 ساعة (ثبات وفوحان فائق القوة)',
    ZH: '12+ 小时（超凡殿堂级扩香）',
  },
};

export function localizeLongevity(
  longevity: string = '',
  locale: SupportedLocale = 'ID'
): string {
  const safe = longevity || '';
  if (!safe || locale === 'ID') return safe;
  const exact = LONGEVITY_EXACT_MAP[safe]?.[locale];
  if (exact) return exact;

  const hoursUnit =
    locale === 'EN'
      ? 'Hours'
      : locale === 'FR'
      ? 'Heures'
      : locale === 'AR'
      ? 'ساعات'
      : '小时';

  let out = safe.replace(/\bJam\b/gi, hoursUnit);
  if (locale === 'FR') {
    out = out
      .replace(/Moderate/gi, 'Modéré')
      .replace(/Long-Lasting/gi, 'Longue Tenue')
      .replace(/Strong/gi, 'Intense')
      .replace(/Powerful/gi, 'Puissant');
  } else if (locale === 'AR') {
    out = out
      .replace(/\(.*\)/, '(ثبات فاخر ممتد)');
  } else if (locale === 'ZH') {
    out = out.replace(/\(.*\)/, '（高定持久留香）');
  }
  return out;
}

const SEASONALITY_EXACT_MAP: Record<
  string,
  Record<Exclude<SupportedLocale, 'ID'>, string>
> = {
  'All Season · Siang & Malam': {
    EN: 'All Season · Day & Evening',
    FR: 'Toutes Saisons · Jour & Soir',
    AR: 'جميع الفصول · صباحاً ومساءً',
    ZH: '四季皆宜 · 日间与晚间',
  },
  'All Season · Pagi hingga Malam': {
    EN: 'All Season · Morning to Evening',
    FR: 'Toutes Saisons · Matin au Soir',
    AR: 'جميع الفصول · من الصباح حتى المساء',
    ZH: '四季皆宜 · 全天候适用',
  },
  'Siang · Musim Panas & Resort': {
    EN: 'Daytime · Summer & Resort',
    FR: 'Journée · Été & Resort',
    AR: 'نهاراً · الصيف والمنتجعات',
    ZH: '日间 · 盛夏与度假',
  },
  'Malam Hari & Acara Formal': {
    EN: 'Evening & Formal Occasions',
    FR: 'Soirée & Occasions Formelles',
    AR: 'المساء والمناسبات الرسمية',
    ZH: '晚间与正式盛典',
  },
  'Malam Hari · Gala & Cuaca Sejuk': {
    EN: 'Evening · Gala & Cool Weather',
    FR: 'Soirée · Gala & Temps Frais',
    AR: 'المساء · الحفلات والأجواء الباردة',
    ZH: '晚间 · 盛典晚宴与凉爽气候',
  },
  'Sepanjang Hari · Kantor & Santai': {
    EN: 'All Day · Executive & Casual',
    FR: 'Toute la Journée · Bureau & Détente',
    AR: 'طوال اليوم · العمل والإطلالات العصرية',
    ZH: '全天 · 商务办公与日常休闲',
  },
};

export function localizeSeasonality(
  seasonality: string = '',
  locale: SupportedLocale = 'ID'
): string {
  const safe = seasonality || '';
  if (!safe || locale === 'ID') return safe;
  const exact = SEASONALITY_EXACT_MAP[safe]?.[locale];
  if (exact) return exact;

  const replacements: Record<Exclude<SupportedLocale, 'ID'>, [RegExp, string][]> = {
    EN: [
      [/Siang/gi, 'Daytime'],
      [/Malam Hari|Malam/gi, 'Evening'],
      [/Pagi/gi, 'Morning'],
      [/Semua Musim|Sepanjang Tahun/gi, 'All Season'],
      [/Musim Panas/gi, 'Summer'],
      [/Musim Dingin|Cuaca Sejuk|Sejuk/gi, 'Cool Weather'],
      [/Acara Formal/gi, 'Formal Occasions'],
      [/Kantor/gi, 'Executive Office'],
      [/Santai/gi, 'Casual'],
      [/Hujan/gi, 'Rainy Evenings'],
      [/dan|&/gi, '&'],
    ],
    FR: [
      [/Siang/gi, 'Journée'],
      [/Malam Hari|Malam/gi, 'Soirée'],
      [/Pagi/gi, 'Matin'],
      [/All Season|Semua Musim|Sepanjang Tahun/gi, 'Toutes Saisons'],
      [/Musim Panas/gi, 'Été'],
      [/Musim Dingin|Cuaca Sejuk|Sejuk/gi, 'Temps Frais'],
      [/Acara Formal/gi, 'Occasions Formelles'],
      [/Kantor/gi, 'Bureau'],
      [/Santai/gi, 'Détente'],
      [/dan/gi, 'et'],
    ],
    AR: [
      [/All Season/gi, 'جميع الفصول'],
      [/Siang & Malam|Day & Evening/gi, 'نهاراً وليلاً'],
      [/Siang/gi, 'النهار'],
      [/Malam Hari|Malam/gi, 'المساء'],
      [/Acara Formal|Formal/gi, 'المناسبات الرسمية'],
      [/Musim Panas/gi, 'الصيف'],
      [/Cuaca Sejuk|Sejuk/gi, 'الأجواء الباردة'],
      [/Kantor/gi, 'بيئة العمل'],
    ],
    ZH: [
      [/All Season/gi, '四季皆宜'],
      [/Siang & Malam/gi, '日夜皆宜'],
      [/Siang/gi, '日间'],
      [/Malam Hari|Malam/gi, '晚间'],
      [/Acara Formal|Formal/gi, '正式场合'],
      [/Musim Panas/gi, '夏季'],
      [/Cuaca Sejuk|Sejuk/gi, '凉爽气候'],
      [/Kantor/gi, '商务场合'],
    ],
  };

  let out = safe;
  for (const [regex, rep] of replacements[locale]) {
    out = out.replace(regex, rep);
  }
  return out;
}

export function localizeFragranceEditorial(
  fragrance: Pick<
    FragranceItem,
    | 'house'
    | 'name'
    | 'concentration'
    | 'origin'
    | 'launchYear'
    | 'perfumer'
    | 'characterSummary'
    | 'editorialDescription'
    | 'pyramid'
  >,
  locale: SupportedLocale = 'ID'
): string {
  if (locale === 'ID') return fragrance.editorialDescription;

  const topStr = fragrance.pyramid.top.slice(0, 2).join(', ');
  const heartStr = fragrance.pyramid.heart.slice(0, 2).join(', ');
  const baseStr = fragrance.pyramid.base.slice(0, 2).join(', ');

  switch (locale) {
    case 'EN':
      return `Composed by ${fragrance.perfumer} for ${fragrance.house} (${fragrance.origin}, ${fragrance.launchYear}), ${fragrance.name} (${fragrance.concentration}) embodies "${fragrance.characterSummary}". It opens with ${topStr}, unfolds into an expressive core of ${heartStr}, and settles into an enduring trail of ${baseStr}.`;
    case 'FR':
      return `Signée ${fragrance.perfumer} pour ${fragrance.house} (${fragrance.origin}, ${fragrance.launchYear}), cette création ${fragrance.name} (${fragrance.concentration}) révèle l’accord « ${fragrance.characterSummary} », associant ${topStr} en tête, ${heartStr} au cœur et un sillage noble de ${baseStr}.`;
    case 'AR':
      return `تحفة عطرية من إبداع ${fragrance.perfumer} لدار ${fragrance.house} (${fragrance.origin} · ${fragrance.launchYear}) بتركيز ${fragrance.concentration}. تتميز بطابع «${fragrance.characterSummary}» مع افتتاحية ${topStr}، وقلب عطري من ${heartStr}، وقاعدة عميقة من ${baseStr}.`;
    case 'ZH':
      return `由调香大师 ${fragrance.perfumer} 为 ${fragrance.house}（${fragrance.origin}，${fragrance.launchYear}）精心打造的 ${fragrance.name}（${fragrance.concentration}），呈现“${fragrance.characterSummary}”的奢华格调：前调洋溢 ${topStr}，中调融合 ${heartStr}，尾调沉淀出迷人的 ${baseStr} 气息。`;
  }
}
