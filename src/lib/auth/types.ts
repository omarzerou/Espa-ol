export type AppRole = "superadmin" | "teacher" | "student";
export type PlanType = "basic" | "pro";
export type LevelCode = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type PaymentMethod = "whatsapp" | "bank_transfer" | "cash" | "other";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: AppRole;
  level: LevelCode;
  teacher_id: string | null;
  locale: "ar" | "es";
  blocked: boolean;
  created_at: string;
  avatar: string | null;
  /** Digits with country code, for WhatsApp. */
  phone: string | null;
  /** Private profile photo ("<user id>/<random>.webp" in the profile-photos bucket). */
  photo_path: string | null;
}

export interface Subscription {
  id: string;
  student_id: string;
  plan: PlanType;
  starts_at: string;
  expires_at: string;
  notes: string | null;
}

export const ROLES: readonly AppRole[] = ["superadmin", "teacher", "student"];
export const PLANS: readonly PlanType[] = ["basic", "pro"];
export const LEVEL_CODES: readonly LevelCode[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const PAYMENT_METHODS: readonly PaymentMethod[] = ["bank_transfer", "whatsapp", "cash", "other"];
