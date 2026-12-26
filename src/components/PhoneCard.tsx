import { Link } from 'react-router-dom';
import { Check, Scale } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCompare } from '../context/CompareContext';
import { FALLBACK_PHONE_IMAGE, USAGE_LABELS } from '../lib/constants';
import { computePhoneSdgPrice, formatSdg } from '../lib/format';
import type { Phone } from '../types';
import { SmartImage } from './SmartImage';

interface PhoneCardProps {
  phone: Phone;
  className?: string;
}

export function PhoneCard({ phone, className = '' }: PhoneCardProps) {
  const { settings, getBrandById } = useCatalog();
  const { isInCompare, toggleCompare } = useCompare();

  const brand = getBrandById(phone.brandId);
  const sdgPrice = computePhoneSdgPrice(phone, settings.exchangeRate);
  const compared = isInCompare(phone.id);
  const primaryImage = phone.images[0] || FALLBACK_PHONE_IMAGE;

  return (
    <article
      className={`clay-surface clay-interactive rounded-[30px] p-4 sm:p-5 flex flex-col gap-4 ${className}`}
    >
      <Link
        to={`/phones/${phone.slug}`}
        className="block clay-well rounded-[22px] overflow-hidden aspect-[4/3] focus-visible:rounded-[22px]"
        aria-label={`عرض مواصفات ${phone.name}`}
      >
        <SmartImage
          src={primaryImage}
          alt={phone.imageAlt || phone.name}
          fallbackSrc={FALLBACK_PHONE_IMAGE}
          className="w-full h-full"
          objectFit="cover"
        />
      </Link>

      <div className="flex flex-col gap-2 flex-1">
        <div className="text-xs text-[#67758B] flex items-center gap-1.5 flex-wrap">
          <span>{brand?.nameAr || brand?.name || 'غير محدد'}</span>
          {phone.usageTags[0] ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{USAGE_LABELS[phone.usageTags[0]]}</span>
            </>
          ) : null}
          {phone.releaseYear ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{phone.releaseYear}</span>
            </>
          ) : null}
        </div>

        <Link to={`/phones/${phone.slug}`} className="group">
          <h3 className="text-lg font-bold text-[#232D3C] group-hover:text-[#2A7A62] transition-colors font-latin leading-snug line-clamp-2">
            {phone.name}
          </h3>
        </Link>

        <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-[#232D3C]/8">
          <div className="flex flex-col">
            <span className="text-[11px] text-[#67758B]">السعر التقريبي</span>
            <span className="text-base font-bold text-[#232D3C] tabular-nums">
              {formatSdg(sdgPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleCompare(phone.id)}
            aria-pressed={compared}
            aria-label={compared ? `إزالة ${phone.name} من المقارنة` : `إضافة ${phone.name} للمقارنة`}
            className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-all ${
              compared ? 'btn-jade' : 'btn-glossy text-[#232D3C]'
            }`}
          >
            {compared ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
            <span>{compared ? 'بالمقارنة' : 'قارن'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
