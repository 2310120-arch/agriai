import { ChevronDown, MapPin, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import districtsData from '../../data/districts.bd.json';
import { useAppStore } from '../../store/useAppStore';

export interface DistrictItem {
  id: string;
  name: string;
  nameBn: string;
  division: string;
  lat: number;
  lon: number;
  primarySoil: string;
  soilPh: number;
}

const DISTRICTS = districtsData as DistrictItem[];

interface DistrictSelectProps {
  value: string;
  onChange: (district: DistrictItem) => void;
  id?: string;
  label?: string;
}

export function DistrictSelect({ value, onChange, id = 'district-select', label }: DistrictSelectProps) {
  const { t } = useTranslation();
  const language = useAppStore((s) => s.language);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(
    () => DISTRICTS.find((d) => d.id === value) ?? DISTRICTS[0],
    [value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DISTRICTS;
    return DISTRICTS.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.nameBn.includes(q) ||
        d.division.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[#1F2937] mb-1.5">
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 rounded-lg border border-[#D1D9CE] bg-white px-3.5 py-2.5 text-sm text-[#1F2937] hover:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#22C55E] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2 truncate">
          <MapPin className="h-4 w-4 text-[#14532D] shrink-0" aria-hidden="true" />
          <span className="truncate font-medium">
            {language === 'bn' ? `${selected.nameBn} (${selected.name})` : selected.name}
          </span>
          <span className="text-xs text-[#6B7280] shrink-0">· {selected.division}</span>
        </span>
        <ChevronDown className="h-4 w-4 text-[#6B7280] shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute z-40 mt-1.5 w-full rounded-xl border border-[#D1D9CE] bg-white shadow-lg overflow-hidden">
          <div className="p-2 border-b border-[#F1F5EE] flex items-center gap-2 bg-[#F8FAF5]">
            <Search className="h-4 w-4 text-[#6B7280] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('cropRec.districtSearchPlaceholder')}
              autoFocus
              className="w-full bg-transparent text-sm text-[#1F2937] placeholder-[#6B7280] focus:outline-none"
            />
          </div>
          <ul role="listbox" className="max-h-64 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3.5 py-3 text-xs text-[#6B7280] text-center">
                {t('dashboard.noMatches')}
              </li>
            ) : (
              filtered.map((d) => {
                const isSelected = d.id === selected.id;
                return (
                  <li key={d.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(d);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between gap-2 hover:bg-[#F1F5EE] transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#DCFCE7] text-[#14532D] font-semibold' : 'text-[#1F2937]'
                      }`}
                    >
                      <span>{language === 'bn' ? `${d.nameBn} — ${d.name}` : `${d.name} (${d.nameBn})`}</span>
                      <span className="text-xs text-[#6B7280]">{d.division}</span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
