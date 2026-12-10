import { useMemo, useRef, useState } from "react";
import { getCountries } from "react-phone-number-input";
import { Check, ChevronsUpDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
// Include territories without telephone numbering codes as well.
const COUNTRY_CODES = [...new Set([...getCountries(), "AQ", "BV", "GS", "HM", "PN", "TF", "UM"])];

interface CountrySelectProps {
  value: string;
  onChange: (country: string) => void;
  language: "en" | "es";
  label: string;
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  disabled?: boolean;
  error?: string;
}

export function CountrySelect({
  value, onChange, language, label, placeholder, searchPlaceholder, emptyText, disabled, error,
}: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const countries = useMemo(() => {
    const local = new Intl.DisplayNames([language], { type: "region" });
    const english = new Intl.DisplayNames(["en"], { type: "region" });
    const spanish = new Intl.DisplayNames(["es"], { type: "region" });
    return COUNTRY_CODES.map((code) => ({
      code,
      name: english.of(code) ?? code,
      label: local.of(code) ?? code,
      spanish: spanish.of(code) ?? code,
    })).sort((a, b) => a.label.localeCompare(b.label, language));
  }, [language]);
  const selected = countries.find((country) => country.name === value);

  return (
    <div className="partners-field">
      <label htmlFor="partner-country">{label}</label>
      <Popover open={open && !disabled} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id="partner-country"
            type="button"
            role="combobox"
            aria-expanded={open && !disabled}
            aria-haspopup="listbox"
            aria-required="true"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "error-country" : undefined}
            aria-label={label}
            disabled={disabled}
            className="partners-country-trigger"
            data-testid="input-country"
          >
            <span className={selected ? "" : "text-black/50"}>{selected?.label ?? placeholder}</span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] max-w-[calc(100vw-32px)] border-black/20 bg-white p-0 text-black shadow-lg"
          onOpenAutoFocus={(event) => { event.preventDefault(); searchRef.current?.focus(); }}
        >
          <Command
            className="bg-white text-black"
            filter={(value, search, keywords) => normalize([value, ...(keywords ?? [])].join(" ")).includes(normalize(search)) ? 1 : 0}
          >
            <CommandInput ref={searchRef} aria-label={searchPlaceholder} placeholder={searchPlaceholder} autoComplete="off" />
            <CommandList className="max-h-[min(260px,var(--radix-popover-content-available-height))] overscroll-contain">
              <CommandEmpty>{emptyText}</CommandEmpty>
              {countries.map((country) => (
                <CommandItem
                  key={country.code}
                  value={country.name}
                  keywords={[country.label, country.spanish, country.code]}
                  onSelect={() => { onChange(country.name); setOpen(false); }}
                  className="min-h-11 cursor-pointer px-3 data-[selected=true]:bg-black/5 data-[selected=true]:text-black"
                >
                  <span className="flex-1">{country.label}</span>
                  {selected?.code === country.code && <Check className="h-4 w-4" aria-hidden="true" />}
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <input type="hidden" name="country" value={value} disabled={disabled} />
      {error && <span id="error-country" className="text-xs text-red-700" role="alert">{error}</span>}
    </div>
  );
}
