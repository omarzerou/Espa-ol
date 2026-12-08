// Copy for the "Subscriptions" section variations. Prices are not set yet; payment is arranged
// on WhatsApp (card, transfer or PayPal), so every plan button opens WhatsApp.
import type { Locale } from "@/i18n/config";

export type PlanId = "basic" | "pro";

export interface PlansCopy {
  eyebrow: string;
  title: string;
  lead: string;
  perMonth: string;
  priceSoon: string;
  choose: string;
  popular: string;
  notIncluded: string;
  notConfigured: string;
  /** WhatsApp message; the plan name is appended. */
  message: string;
  payLabel: string;
  payMethods: readonly string[];
  plans: Record<PlanId, { name: string; tagline: string }>;
  /** Every feature, in order, with the plans that include it (for the comparison). */
  features: readonly { label: string; plans: readonly PlanId[] }[];
}

const BOTH: readonly PlanId[] = ["basic", "pro"];
const PRO: readonly PlanId[] = ["pro"];

export const PLANS_COPY = {
  ar: {
    eyebrow: "اشتراك شهري",
    title: "الاشتراكات",
    lead: "اختاري خطّتكِ وأكملي الدفع عبر واتساب.",
    perMonth: "/ شهرياً",
    priceSoon: "السعر يُعلن قريباً",
    choose: "اختاري عبر واتساب",
    popular: "الأكثر طلباً",
    notIncluded: "غير مشمول",
    notConfigured: "رقم واتساب غير مُعدّ بعد",
    message: "مرحباً، أريد الاشتراك",
    payLabel: "طرق الدفع",
    payMethods: ["بطاقة بنكية", "تحويل", "PayPal"],
    plans: {
      basic: { name: "الأساسي", tagline: "لتتعلّمي بإيقاعكِ." },
      pro: { name: "برو", tagline: "لتتحدّثي من اليوم الأول." },
    },
    features: [
      { label: "جميع دروس مستواكِ", plans: BOTH },
      { label: "متابعة التقدّم وسلسلة الأيام", plans: BOTH },
      { label: "شهادة عند إكمال المستوى", plans: BOTH },
      { label: "حصص جماعية مباشرة مع الأستاذة", plans: PRO },
      { label: "تحدّثي وتدرّبي بالميكروفون", plans: PRO },
    ],
  },
  es: {
    eyebrow: "SUSCRIPCIÓN MENSUAL",
    title: "Planes",
    lead: "Elige tu plan y termina el pago por WhatsApp.",
    perMonth: "/ mes",
    priceSoon: "Precio próximamente",
    choose: "Elegir por WhatsApp",
    popular: "El más pedido",
    notIncluded: "No incluido",
    notConfigured: "WhatsApp aún no configurado",
    message: "Hola, quiero suscribirme",
    payLabel: "Formas de pago",
    payMethods: ["Tarjeta", "Transferencia", "PayPal"],
    plans: {
      basic: { name: "Básico", tagline: "Para aprender a tu ritmo." },
      pro: { name: "Pro", tagline: "Para hablar desde el primer día." },
    },
    features: [
      { label: "Todas las clases de tu nivel", plans: BOTH },
      { label: "Progreso y racha de días", plans: BOTH },
      { label: "Certificado al completar el nivel", plans: BOTH },
      { label: "Clases en grupo en directo con la profesora", plans: PRO },
      { label: "Habla y practica con micrófono", plans: PRO },
    ],
  },
} satisfies Record<Locale, PlansCopy>;

export const PLAN_IDS: readonly PlanId[] = ["basic", "pro"];

export function planFeatures(copy: PlansCopy, plan: PlanId): string[] {
  return copy.features.filter((feature) => feature.plans.includes(plan)).map((feature) => feature.label);
}
