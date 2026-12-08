import { FIELD } from "@/components/ui/styles";
import type { I18nText } from "@/lib/content/types";

interface BilingualProps {
  name: string;
  label: string;
  value?: I18nText;
  labels: { ar: string; es: string };
  multiline?: boolean;
  rows?: number;
  maxLength?: number;
  required?: boolean;
}

// The same text in Arabic and Spanish, side by side on desktop.
export function Bilingual({ name, label, value, labels, multiline, rows = 3, maxLength = 200, required }: BilingualProps) {
  const field = (lang: "ar" | "es") => {
    const common = {
      name: `${name}_${lang}`,
      defaultValue: value?.[lang] ?? "",
      maxLength,
      dir: lang === "ar" ? "rtl" : "ltr",
      lang,
      required: required && lang === "es",
    } as const;
    return (
      <label key={lang} className="block text-[12.5px] text-subtle">
        {labels[lang]}
        {multiline ? (
          <textarea {...common} rows={rows} className={`${FIELD} h-auto py-3 leading-relaxed`} />
        ) : (
          <input {...common} className={FIELD} />
        )}
      </label>
    );
  };
  return (
    <fieldset>
      <legend className="text-[13.5px] font-medium text-muted">{label}</legend>
      <div className="mt-1 grid gap-3 md:grid-cols-2">
        {field("es")}
        {field("ar")}
      </div>
    </fieldset>
  );
}
