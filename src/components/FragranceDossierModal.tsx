import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, MessageCircle, Send, ShieldCheck, X } from 'lucide-react';
import { FragranceItem } from '../types/fragrance';
import {
  buildTelegramInquiryUrl,
  buildWhatsAppInquiryUrl,
  formatCurrency,
  resolveArchiveRefCode,
  resolveVorvanSkuPricing,
} from '../utils/businessRules';
import { FlaconArt } from './FlaconArt';
import { getTranslation, SupportedLocale } from '../i18n/translations';
import { FxRates } from '../utils/fxRates';
import {
  localizeFragranceEditorial,
  localizeGenderLabel,
  localizeLongevity,
  localizeSeasonality,
} from '../utils/fragranceTranslations';

interface FragranceDossierModalProps {
  fragrance: FragranceItem | null;
  initialVolume?: string;
  registeredEmail?: string | null;
  locale?: SupportedLocale;
  fxRates?: FxRates;
  onClose: () => void;
  onRequireEmailGateway: (fragrance: FragranceItem, volume: string) => void;
}

export const FragranceDossierModal: React.FC<FragranceDossierModalProps> = ({
  fragrance,
  initialVolume,
  registeredEmail,
  locale = 'ID',
  fxRates,
  onClose,
  onRequireEmailGateway,
}) => {
  if (!fragrance) return null;

  const [selectedVolume, setSelectedVolume] = useState<string>(
    initialVolume || fragrance.defaultVolume
  );
  const [clientNote, setClientNote] = useState<string>('');

  const fullT = getTranslation(locale);
  const t = fullT.dossier;
  const cardT = fullT.card;

  const skuPricing =
    resolveVorvanSkuPricing(fragrance.id, undefined, selectedVolume) ||
    resolveVorvanSkuPricing(fragrance.name, undefined, selectedVolume);
  const retailPriceIDR = skuPricing?.retail || 4500000;
  const formattedRetail = formatCurrency(retailPriceIDR, locale, fxRates);

  const whatsappUrl = buildWhatsAppInquiryUrl(
    fragrance,
    selectedVolume,
    clientNote,
    registeredEmail || undefined,
    undefined,
    locale,
    fxRates
  );

  const telegramUrl = buildTelegramInquiryUrl(
    fragrance,
    selectedVolume,
    clientNote,
    registeredEmail || undefined,
    undefined,
    locale,
    fxRates
  );

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!registeredEmail) {
      e.preventDefault();
      onRequireEmailGateway(fragrance, selectedVolume);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-modal-title"
    >
      <div className="relative w-full max-w-4xl bg-[#111114] border border-zinc-700/80 shadow-2xl overflow-hidden my-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 uppercase tracking-[0.22em]">
            <span>{t.headerTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{localizeGenderLabel(fragrance.gender, locale)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[#E5C87E]">
              {t.archiveRefPrefix} · {resolveArchiveRefCode(fragrance.name, fragrance.batchCode)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            aria-label={t.closeAria}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Flacon & Specs */}
          <div className="lg:col-span-5 bg-[#0D0D0F] p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-800">
            <div className="aspect-[4/5] w-full p-0 rounded-xl overflow-hidden bg-[#070605] border border-[#D4AF37]/20">
              <FlaconArt fragrance={fragrance} selectedVolume={selectedVolume} />
            </div>

            <div className="mt-6 space-y-3 pt-4 border-t border-zinc-800/80 text-xs">
              <div className="flex items-center justify-between text-zinc-400">
                <span>{t.masterPerfumer}</span>
                <span className="text-zinc-200 font-medium">{fragrance.perfumer}</span>
              </div>
              <div className="flex items-center justify-between text-zinc-400">
                <span>{t.concentration}</span>
                <span className="text-zinc-200 font-medium">{fragrance.concentration}</span>
              </div>
              <div className="flex items-center justify-between gap-4 text-zinc-400">
                <span>{t.olfactorySillage}</span>
                <span className="text-zinc-200 font-medium text-right">
                  {localizeLongevity(fragrance.longevity, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-400">
                <span>{t.recommendedWearing}</span>
                <span className="text-zinc-200 font-medium">
                  {localizeSeasonality(fragrance.seasonality, locale)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Olfactory Pyramid & WhatsApp Concierge */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <div className="text-xs uppercase tracking-[0.24em] text-zinc-400">
                {fragrance.house} · {fragrance.origin} ({fragrance.launchYear})
              </div>
              <h2
                id="dossier-modal-title"
                className="mt-1 font-serif-luxury text-3xl sm:text-4xl font-semibold text-white"
              >
                {fragrance.name}
              </h2>
              <p className="mt-3 font-latin-italic italic text-base text-zinc-200 leading-relaxed">
                {localizeFragranceEditorial(fragrance, locale)}
              </p>

              {/* Visual Olfactory Pyramid Diagram */}
              <div className="mt-6 p-5 bg-[#0D0D0F] border border-zinc-800">
                <h3 className="text-xs uppercase tracking-[0.24em] text-zinc-300 font-semibold mb-4 text-center">
                  {t.pyramidTitle}
                </h3>

                <div className="flex flex-col items-center space-y-3">
                  <div className="w-full sm:w-3/5 bg-[#17171B] border border-zinc-700/70 p-3 text-center">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                      {t.topNotesLabel}
                    </p>
                    <p className="mt-1 text-xs font-medium text-white">
                      {fragrance.pyramid.top.join(' · ')}
                    </p>
                  </div>

                  <div className="w-full sm:w-4/5 bg-[#17171B] border border-zinc-700/70 p-3 text-center">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                      {t.heartNotesLabel}
                    </p>
                    <p className="mt-1 text-xs font-medium text-white">
                      {fragrance.pyramid.heart.join(' · ')}
                    </p>
                  </div>

                  <div className="w-full bg-[#17171B] border border-zinc-600/80 p-3.5 text-center">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-300">
                      {t.baseNotesLabel}
                    </p>
                    <p className="mt-1 text-xs font-medium text-white">
                      {fragrance.pyramid.base.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Concierge Action Module */}
            <div className="pt-4 border-t border-zinc-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className="font-latin-italic italic">
                      {cardT.retailBoutiqueLabel}
                    </span>
                    <span className="line-through decoration-[#D4AF37]/85 text-zinc-300 font-mono-tabular">
                      {formattedRetail}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#18140C] border border-[#D4AF37]/45 font-brand text-[9px] font-bold uppercase tracking-wider text-[#E5C87E]">
                      {cardT.privilegeBadge}
                    </span>
                  </div>
                  <span className="font-latin-italic italic text-base font-semibold text-[#F5E6B8] block">
                    {cardT.inquireFinalPrice}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {fragrance.volumes.map((vol) => (
                    <button
                      key={vol}
                      type="button"
                      onClick={() => setSelectedVolume(vol)}
                      className={`px-3 py-1.5 text-xs font-mono-tabular border transition-colors cursor-pointer whitespace-nowrap shrink-0 rounded-md ${
                        selectedVolume === vol
                          ? 'btn-luxury-gold text-[#0D0B07] border-[#F5E6B8] font-semibold'
                          : 'bg-[#0D0D10] text-zinc-300 border-zinc-700 hover:border-[#D4AF37]/60'
                      }`}
                    >
                      {vol}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="dossier-custom-note"
                  className="block text-xs text-zinc-400 mb-1.5"
                >
                  {t.noteLabel}
                </label>
                <input
                  id="dossier-custom-note"
                  type="text"
                  value={clientNote}
                  onChange={(e) => setClientNote(e.target.value)}
                  placeholder={t.notePlaceholder}
                  className="w-full px-3.5 py-2.5 bg-[#0D0D0F] border border-zinc-800 focus:border-zinc-400 text-sm text-white placeholder:text-zinc-600 outline-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCtaClick}
                  className="flex-1 py-3.5 px-4 rounded-xl btn-luxury-gold text-zinc-950 text-xs font-bold uppercase tracking-[0.16em] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{t.waCta}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </a>

                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCtaClick}
                  className="flex-1 py-3.5 px-4 rounded-xl bg-[#0B0A0E] border border-[#D4AF37]/45 hover:border-[#F5E6B8] text-[#F5E6B8] hover:text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4 shrink-0 text-[#E5C87E]" />
                  <span>{t.tgCta}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 text-[#E5C87E]" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[11px] text-zinc-400 pt-1">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#E5C87E]" />
                  {t.trustBadge1}
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#E5C87E]" />
                  {t.trustBadge2}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
