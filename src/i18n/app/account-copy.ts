import type { Locale } from "@/i18n/config";

// Texts of the account menu and the "My account" page (all roles).
const AR = {
  menu: { open: "قائمة الحساب", account: "حسابي", plan: "خطتي", site: "زيارة الموقع", signOut: "تسجيل الخروج" },
  title: "حسابي",
  intro: "اسمكِ وصورتكِ ولغتكِ وكلمة المرور.",
  profile: "الملف الشخصي",
  name: "الاسم",
  avatar: "الصورة",
  avatarHint: "اختاري ملصقاً يمثّلكِ.",
  noAvatar: "الأحرف الأولى",
  language: "لغة الواجهة",
  save: "حفظ",
  password: "كلمة المرور",
  currentPassword: "كلمة المرور الحالية",
  newPassword: "كلمة المرور الجديدة",
  confirmPassword: "أعيدي كتابة كلمة المرور الجديدة",
  changePassword: "تغيير كلمة المرور",
  plan: "خطتي",
  planNone: "لا توجد خطة مفعّلة بعد. اكتبي لنا عبر واتساب لتفعيلها.",
  validUntil: "صالحة حتى",
  history: "سجلّ الخطط",
  sessions: "الأجهزة",
  sessionsText: "إذا دخلتِ من جهاز ليس لكِ، أغلقي الجلسة في كل مكان.",
  signOutAll: "الخروج من كل الأجهزة",
  email: "البريد الإلكتروني",
  status: {
    saved: "تم الحفظ.",
    error: "لم نتمكن من الحفظ. حاولي مرة أخرى.",
    passwordChanged: "تم تغيير كلمة المرور.",
    wrongPassword: "كلمة المرور الحالية غير صحيحة.",
    passwordShort: "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل، والكلمتان متطابقتان.",
  },
};

export type AccountCopy = typeof AR;

const ES: AccountCopy = {
  menu: { open: "Menú de la cuenta", account: "Mi cuenta", plan: "Mi plan", site: "Ver la web", signOut: "Cerrar sesión" },
  title: "Mi cuenta",
  intro: "Tu nombre, tu foto, tu idioma y tu contraseña.",
  profile: "Perfil",
  name: "Nombre",
  avatar: "Foto",
  avatarHint: "Elige un sticker que te represente.",
  noAvatar: "Iniciales",
  language: "Idioma de la web",
  save: "Guardar",
  password: "Contraseña",
  currentPassword: "Contraseña actual",
  newPassword: "Contraseña nueva",
  confirmPassword: "Repite la contraseña nueva",
  changePassword: "Cambiar contraseña",
  plan: "Mi plan",
  planNone: "Todavía no tienes un plan activo. Escríbenos por WhatsApp para activarlo.",
  validUntil: "Válido hasta el",
  history: "Historial de planes",
  sessions: "Dispositivos",
  sessionsText: "Si entraste desde un dispositivo que no es tuyo, cierra la sesión en todos.",
  signOutAll: "Cerrar sesión en todos los dispositivos",
  email: "Correo",
  status: {
    saved: "Guardado.",
    error: "No se pudo guardar. Inténtalo de nuevo.",
    passwordChanged: "Contraseña cambiada.",
    wrongPassword: "La contraseña actual no es correcta.",
    passwordShort: "La contraseña nueva debe tener al menos 8 caracteres y coincidir en los dos campos.",
  },
};

export const ACCOUNT_COPY: Record<Locale, AccountCopy> = { ar: AR, es: ES };
