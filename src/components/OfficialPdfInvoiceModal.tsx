import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileCheck2,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  formatCurrency,
  formatIDRCurrency,
  formatIdrEquivalent,
  formatRegisteredWhatsAppDisplay,
} from '../utils/businessRules';
import {
  OfficialPdfInvoiceData,
  downloadOfficialPdfInvoice,
} from '../utils/officialInvoicePdf';
import { VORVAN_OFFICIAL_CIRCLE_LOGO_ASSET } from './VorvanLogo';
import { getTranslation, SupportedLocale } from '../i18n/translations';

interface OfficialPdfInvoiceModalProps {
  data: OfficialPdfInvoiceData | null;
  isGenerating?: boolean;
  downloadSuccessMessage?: string | null;
  onClose: () => void;
}

export const OfficialPdfInvoiceModal: React.FC<
  OfficialPdfInvoiceModalProps
> = ({ data, isGenerating = false, downloadSuccessMessage, onClose }) => {
  const [reDownloading, setReDownloading] = useState(false);

  if (!data) return null;

  const locale: SupportedLocale = data.locale || 'ID';
  const fxRates = data.fxRates;
  const t = getTranslation(locale).officialPdf;
  const isForeign = locale !== 'ID';
  const fmtPrimary = (idr: number) =>
    locale === 'ID'
      ? formatIDRCurrency(idr)
      : formatCurrency(idr, locale, fxRates);

  const handleManualDownload = async () => {
    setReDownloading(true);
    try {
      await downloadOfficialPdfInvoice(data);
    } finally {
      setReDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="official-pdf-preview-title"
      data-testid="official-pdf-preview-modal"
    >
      <div
        className="relative w-full max-w-4xl max-h-[94vh] flex flex-col bg-[#121118] border border-[#D4AF37]/60 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.9)] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0B0A0E] border-b border-[#D4AF37]/35 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#1A1724] border border-[#D4AF37]/50 flex items-center justify-center text-[#E5C87E] shrink-0">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="official-pdf-preview-title"
                className="font-brand text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#F5E6B8] truncate"
              >
                {t.modalHeaderTitle}
              </h3>
              <p className="font-mono-tabular text-[11px] text-zinc-400 truncate">
                {data.filename}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleManualDownload}
              disabled={isGenerating || reDownloading}
              data-testid="official-pdf-modal-download-btn"
              className="px-3.5 py-2 rounded-xl btn-luxury-gold text-zinc-950 font-brand text-[10px] sm:text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              {isGenerating || reDownloading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>{t.preparingBtn}</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.downloadAgainBtn}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF Preview"
              data-testid="official-pdf-modal-close-btn"
              className="p-2 rounded-xl bg-[#181622] hover:bg-[#242133] border border-zinc-700 text-zinc-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status Notification Strip */}
        {(isGenerating || downloadSuccessMessage) && (
          <div className="px-4 sm:px-6 py-2 bg-[#161E18] border-b border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-300 shrink-0">
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#E5C87E]" />
                <span>
                  {t.generatingBannerPrefix}{' '}
                  <strong className="font-mono-tabular">{data.filename}</strong>
                  ...
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{downloadSuccessMessage}</span>
              </>
            )}
          </div>
        )}

        {/* Scrollable A4 Luxury Paper Preview */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-[#1B1923]">
          <div
            className="mx-auto max-w-[794px] bg-[#FCF9F2] text-[#141218] border-2 border-[#C5A059] shadow-2xl p-4 sm:p-10 space-y-6 relative"
            style={{ outline: '1px solid #E4CFA0', outlineOffset: '-8px' }}
            data-testid="official-pdf-a4-sheet"
          >
            {/* 1. KOP SURAT RESMI */}
            <header className="pb-5 border-b-2 border-[#C5A059] flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div
                className="w-[74px] h-[74px] rounded-full bg-[#000000] border-2 border-[#C5A059] overflow-hidden flex items-center justify-center shrink-0 shadow-md"
                style={{ boxShadow: 'inset 0 0 0 1px #E6CA82' }}
                data-testid="official-pdf-header-logo"
              >
                <img
                  src={VORVAN_OFFICIAL_CIRCLE_LOGO_ASSET}
                  alt="VORVAN — Lifestyle For Everyone Official Logo"
                  crossOrigin="anonymous"
                  className="w-full h-full object-cover scale-[1.12] rounded-full"
                />
              </div>
              <div className="space-y-1 min-w-0">
                <h1 className="font-serif-luxury text-lg sm:text-2xl font-bold tracking-wide text-[#141218]">
                  VORVAN — LA MAISON DE HAUTE PARFUMERIE
                </h1>
                <p className="font-brand text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#8F6A23]">
                  PRIVATE FRAGRANCE CURATION · DIRECT INTERNATIONAL ARCHIVE
                </p>
                <p className="text-[11px] sm:text-xs text-[#4B4652]">
                  Official Portal: <strong>www.vorvanofficial.com</strong> |
                  Concierge: <strong>{data.conciergeEmail}</strong>
                </p>
              </div>
            </header>

            {/* 2. METADATA DOKUMEN & STATUS STEMPEL */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-brand text-[10px] font-bold uppercase tracking-[0.18em] text-[#8F6A23]">
                  {t.docKicker}
                </p>
                <p className="font-mono-tabular text-xl sm:text-2xl font-bold text-[#141218]">
                  #{data.invoiceId}
                </p>
                <p className="text-xs text-[#3F3B47]">
                  {t.issuedPrefix} <strong>{data.createdAt}</strong>
                </p>
                <p className="text-xs text-[#3F3B47]">
                  {t.validPrefix} {data.expiresAt}
                </p>
              </div>

              <div
                className={`px-4 py-3 rounded-xl border-2 text-center shadow-sm ${
                  data.isPaid
                    ? 'bg-[#ECFDF3] border-[#1E7E4C] text-[#135E38]'
                    : 'bg-[#FEF8EA] border-[#C5922C] text-[#7D5410]'
                }`}
                data-testid="official-pdf-status-stamp"
              >
                <p className="font-brand text-[9px] font-bold uppercase tracking-[0.2em]">
                  {t.statusAuthTitle}
                </p>
                <p className="font-brand text-xs sm:text-sm font-bold tracking-wide mt-0.5">
                  {data.statusStampLabel}
                </p>
              </div>
            </div>

            {/* 3. DATA KLIEN & LOGISTIK */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white border border-[#DFC896] space-y-1.5 text-xs">
                <p className="font-brand text-[10px] font-bold uppercase tracking-[0.16em] text-[#8F6A23] border-b border-[#EFE3C6] pb-1.5">
                  {t.issuedForTitle}
                </p>
                <p className="font-serif-luxury text-base font-bold text-[#141218] pt-1">
                  {data.buyerName}
                </p>
                <p
                  className="text-[#3F3B47]"
                  data-testid="official-pdf-buyer-whatsapp"
                >
                  {locale === 'ID'
                    ? 'WhatsApp Klien Terdaftar:'
                    : locale === 'FR'
                    ? 'WhatsApp Client Enregistré :'
                    : locale === 'AR'
                    ? 'واتساب العميل المسجل:'
                    : locale === 'ZH'
                    ? '已登记客户 WhatsApp：'
                    : 'Registered Client WhatsApp:'}{' '}
                  <span className="font-mono-tabular font-semibold">
                    {formatRegisteredWhatsAppDisplay(data.buyerPhone) ||
                      data.buyerPhone}
                  </span>
                </p>
                {Boolean(data.buyerEmail && data.buyerEmail.trim()) && (
                  <p
                    className="text-[#3F3B47] break-all"
                    data-testid="official-pdf-buyer-email"
                  >
                    Email:{' '}
                    <span className="font-mono-tabular">{data.buyerEmail}</span>
                  </p>
                )}
                <div className="pt-1">
                  <p className="font-brand text-[9px] font-bold uppercase tracking-[0.14em] text-[#8F6A23]">
                    {locale === 'ID'
                      ? 'ALAMAT PENGIRIMAN:'
                      : locale === 'FR'
                      ? 'ADRESSE DE LIVRAISON :'
                      : locale === 'AR'
                      ? 'عنوان التوصيل:'
                      : locale === 'ZH'
                      ? '收货地址：'
                      : 'SHIPPING ADDRESS:'}
                  </p>
                  <p className="text-[#1F1D26] font-medium leading-relaxed">
                    {data.buyerAddress}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#DFC896] space-y-1.5 text-xs">
                <p className="font-brand text-[10px] font-bold uppercase tracking-[0.16em] text-[#8F6A23] border-b border-[#EFE3C6] pb-1.5">
                  {t.shippingMethodTitle}
                </p>
                <p className="font-serif-luxury text-base font-bold text-[#141218] pt-1">
                  {data.courierDisplay}
                </p>
                <p className="text-[#4B4652] leading-relaxed">
                  {data.shippingZoneLabel}
                </p>
                <div className="pt-1">
                  <p className="font-brand text-[9px] font-bold uppercase tracking-[0.14em] text-[#8F6A23]">
                    {t.trackingNoTitle}
                  </p>
                  <p className="font-mono-tabular font-bold text-[#141218] text-sm">
                    {data.resiDisplay}
                  </p>
                </div>
              </div>
            </div>

            {/* 4. TABEL RINCIAN VALUASI RESMI */}
            <div className="space-y-3">
              <p className="font-brand text-xs font-bold uppercase tracking-[0.14em] text-[#141218]">
                {t.valuationSectionTitle}
              </p>

              <div className="overflow-x-auto rounded-lg border border-[#DFC896]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#16141C] text-[#F2DBA0] font-brand text-[10px] uppercase tracking-wider">
                      <th className="py-3 px-3">{t.colDesc}</th>
                      <th className="py-3 px-2 text-center">{t.colQty}</th>
                      <th className="py-3 px-3 text-right">{t.colRetail}</th>
                      <th className="py-3 px-3 text-right">{t.colPrivilege}</th>
                      <th className="py-3 px-3 text-right">{t.colCuratedPrice}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7D7B2] bg-white">
                    {data.items.map((item, idx) => (
                      <tr key={`${item.archiveCode}-${idx}`}>
                        <td className="py-3 px-3 align-top">
                          <p className="font-serif-luxury font-bold text-sm text-[#141218]">
                            {item.description}
                          </p>
                          <p className="text-[11px] text-[#6B6475] mt-0.5">
                            {item.concentration} · {locale === 'ID' ? 'Kode Arsip' : 'Archive Ref'}: {item.archiveCode}
                          </p>
                        </td>
                        <td className="py-3 px-2 text-center font-mono-tabular font-bold align-top">
                          {item.qty}
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular text-[#736D7C] whitespace-nowrap align-top">
                          <span className="line-through block">
                            {fmtPrimary(item.retailLineIDR)}
                          </span>
                          {isForeign && (
                            <span className="text-[10px] text-[#8E8796] block">
                              {formatIdrEquivalent(item.retailLineIDR)}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right text-[#166534] whitespace-nowrap align-top">
                          <span className="font-bold block">
                            {t.discountWord} {item.discountPct}%
                          </span>
                          <span className="font-mono-tabular text-[11px]">
                            -{fmtPrimary(item.discountIDR)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-mono-tabular font-bold text-[#141218] whitespace-nowrap align-top">
                          <span className="block">{fmtPrimary(item.curatedLineIDR)}</span>
                          {isForeign && (
                            <span className="text-[10px] font-normal text-[#6B6475] block">
                              {formatIdrEquivalent(item.curatedLineIDR)}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Ledger */}
              <div className="flex flex-col items-end space-y-1.5 text-xs pt-2">
                <div className="w-full sm:w-[430px] flex justify-between text-[#4B4652]">
                  <span>{t.retailCompareLabel}</span>
                  <div className="text-right">
                    <span className="font-mono-tabular line-through text-[#6B6475] block">
                      {fmtPrimary(data.retailTotalIDR)}
                    </span>
                    {isForeign && (
                      <span className="font-mono-tabular text-[10px] text-[#8E8796] block">
                        {formatIdrEquivalent(data.retailTotalIDR)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="w-full sm:w-[430px] flex justify-between font-bold text-[#8F6A23]">
                  <span>
                    {t.vorvanPrivilegePrefix} ({t.discountWord} {data.curationDiscountPct}%)
                  </span>
                  <span className="font-mono-tabular text-[#166534]">
                    - {fmtPrimary(data.curationDiscountIDR)}
                  </span>
                </div>
                <div className="w-full sm:w-[430px] flex justify-between font-semibold text-[#141218]">
                  <span>{t.subtotalCuratedLabel}</span>
                  <div className="text-right">
                    <span className="font-mono-tabular block">
                      {fmtPrimary(data.itemsSubtotalIDR)}
                    </span>
                    {isForeign && (
                      <span className="font-mono-tabular text-[10px] font-normal text-[#6B6475] block">
                        {formatIdrEquivalent(data.itemsSubtotalIDR)}
                      </span>
                    )}
                  </div>
                </div>
                {data.extraDiscountIDR > 0 && (
                  <div className="w-full sm:w-[430px] flex justify-between font-bold text-[#8F6A23]">
                    <span>{t.extraVoucherLabel}</span>
                    <div className="text-right">
                      <span className="font-mono-tabular text-[#166534] block">
                        - {fmtPrimary(data.extraDiscountIDR)}
                      </span>
                      {isForeign && (
                        <span className="font-mono-tabular text-[10px] font-normal text-[#6B6475] block">
                          {formatIdrEquivalent(data.extraDiscountIDR)}
                        </span>
                      )}
                    </div>
                  </div>
                )}
                <div className="w-full sm:w-[430px] flex justify-between text-[#4B4652]">
                  <span>{t.shippingInsuranceLabel}</span>
                  <div className="text-right">
                    <span className="font-mono-tabular font-semibold text-[#166534] block">
                      {data.shippingInsuranceIDR === 0
                        ? t.complimentaryLabel
                        : fmtPrimary(data.shippingInsuranceIDR)}
                    </span>
                    {isForeign && data.shippingInsuranceIDR > 0 && (
                      <span className="font-mono-tabular text-[10px] text-[#6B6475] block">
                        {formatIdrEquivalent(data.shippingInsuranceIDR)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="w-full sm:w-[430px] mt-2 px-4 py-3 rounded-xl bg-[#15131B] border-2 border-[#C5A059] flex items-center justify-between text-white">
                  <span className="font-brand text-xs font-bold uppercase tracking-[0.14em] text-[#F2DBA0]">
                    {t.officialTotalLabel}
                  </span>
                  <div className="text-right">
                    <span className="font-mono-tabular text-base sm:text-lg font-extrabold text-white block">
                      {fmtPrimary(data.grandTotalIDR)}
                    </span>
                    {isForeign && (
                      <span className="font-mono-tabular text-[11px] text-[#D8BE82] block">
                        {formatIdrEquivalent(data.grandTotalIDR)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 5. FOOTER LEGAL & STEMPEL KURASI DIGITAL */}
            <footer className="pt-5 border-t-2 border-[#C5A059] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="space-y-2 text-[11px] text-[#332F3B] leading-relaxed flex-1">
                <p className="font-brand text-[10px] font-bold uppercase tracking-[0.16em] text-[#8F6A23]">
                  {locale === 'ID' ? (
                    <>CATATAN LEGAL, STANDAR KURASI &amp; GARANSI LAYANAN VORVAN</>
                  ) : (
                    t.legalFooterTitle
                  )}
                </p>
                <p
                  className={`font-semibold ${
                    data.electronicAgreementTimestamp
                      ? 'text-[#166534]'
                      : 'text-[#7D5410]'
                  }`}
                >
                  {data.electronicAgreementTimestamp
                    ? `${t.buyerConsentRecordedPrefix} ${data.electronicAgreementTimestamp}`
                    : t.buyerConsentPending}
                </p>
                <p>
                  <strong>{t.legalNote1Title}</strong> {t.legalNote1Body}
                </p>
                <p>
                  <strong>{t.legalNote2Title}</strong> {t.legalNote2Body}
                </p>
                <p>
                  <strong>{t.legalNote3Title}</strong> {t.legalNote3Body}
                </p>
              </div>

              {/* Luxury Concentric Vault Seal (130px x 130px, 18px inner padding) */}
              <div className="shrink-0 mx-auto sm:mx-0">
                <div
                  className="w-[130px] h-[130px] rounded-full border-2 border-[#B88E3D] bg-[#FCF7EB] flex flex-col items-center justify-center text-center -rotate-6 shadow-inner"
                  style={{
                    padding: '18px',
                    outline: '1px dashed #C5A059',
                    outlineOffset: '-7px',
                  }}
                  data-testid="official-pdf-digital-seal"
                >
                  <span className="font-brand text-[5.2px] font-bold uppercase tracking-[0.06em] text-[#9A7222] leading-none whitespace-nowrap">
                    ★ VORVAN OFFICIAL VAULT ★
                  </span>
                  <div className="w-full border-y border-[#C5A059]/80 py-0.5 my-1 flex items-center justify-center">
                    <span className="font-serif-luxury text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A6216] leading-none">
                      VERIFIED
                    </span>
                  </div>
                  <span className="font-brand text-[5.8px] font-bold uppercase tracking-[0.05em] text-[#7D5C1B] leading-tight whitespace-nowrap">
                    CURATION DOCUMENT
                  </span>
                  <span className="font-brand text-[5px] font-bold uppercase tracking-[0.06em] text-[#9A7222] leading-none mt-1 whitespace-nowrap">
                    VORVANOFFICIAL.COM
                  </span>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
};
