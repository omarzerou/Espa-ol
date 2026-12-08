import type { Locale } from "@/i18n/config";

// Texts of the sign-in, sign-up and password pages. Arabic first; the student is addressed in the feminine.
const AR = {
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    passwordHint: "8 أحرف على الأقل",
    fullName: "الاسم الكامل",
    login: {
      eyebrow: "مرحباً",
      title: "أهلاً بعودتكِ",
      submit: "دخول",
      forgot: "نسيتِ كلمة المرور؟",
      noAccount: "ليس لديكِ حساب؟",
      register: "سجّلي الآن",
    },
    register: {
      eyebrow: "حساب جديد",
      title: "أنشئي حسابكِ",
      text: "بعد التسجيل نفعّل خطتكِ عبر واتساب.",
      submit: "إنشاء الحساب",
      hasAccount: "لديكِ حساب؟",
      login: "سجّلي الدخول",
      checkEmailTitle: "تحقّقي من بريدكِ",
      checkEmailText: "أرسلنا لكِ رابطاً لتأكيد البريد الإلكتروني. افتحيه من هذا الجهاز لإكمال التسجيل.",
    },
    forgot: {
      eyebrow: "كلمة المرور",
      title: "استعادة كلمة المرور",
      text: "اكتبي بريدكِ وسنرسل لكِ رابطاً لاختيار كلمة مرور جديدة.",
      submit: "إرسال الرابط",
      sent: "إذا كان البريد مسجّلاً، ستصلكِ رسالة خلال دقائق.",
      back: "العودة لتسجيل الدخول",
    },
    reset: {
      eyebrow: "كلمة المرور",
      title: "كلمة مرور جديدة",
      submit: "حفظ كلمة المرور",
      confirm: "أعيدي كتابة كلمة المرور",
      expired: "انتهت صلاحية الرابط. اطلبي رابطاً جديداً.",
    },
    errors: {
      invalid: "البريد أو كلمة المرور غير صحيحة.",
      throttled: "محاولات كثيرة. انتظري 15 دقيقة ثم حاولي مجدداً.",
      unconfirmed: "لم تؤكّدي بريدكِ بعد. افتحي الرابط الذي أرسلناه لكِ.",
      blocked: "هذا الحساب موقوف. تواصلي معنا عبر واتساب.",
      emailInvalid: "اكتبي بريداً إلكترونياً صحيحاً.",
      passwordShort: "كلمة المرور يجب أن تكون 8 أحرف على الأقل.",
      passwordMismatch: "كلمتا المرور غير متطابقتين.",
      nameRequired: "اكتبي اسمكِ.",
      exists: "هذا البريد مسجّل من قبل. سجّلي الدخول.",
      generic: "حدث خطأ. حاولي مرة أخرى.",
      link: "الرابط غير صالح أو منتهي الصلاحية.",
    },
  signOut: "تسجيل الخروج",
};

export type AuthCopy = typeof AR;
export type AuthErrorKey = keyof AuthCopy["errors"];

const ES: AuthCopy = {
    email: "Correo electrónico",
    password: "Contraseña",
    passwordHint: "Mínimo 8 caracteres",
    fullName: "Nombre completo",
    login: {
      eyebrow: "BIENVENIDA",
      title: "Hola de nuevo",
      submit: "Entrar",
      forgot: "¿Olvidaste tu contraseña?",
      noAccount: "¿Aún no tienes cuenta?",
      register: "Regístrate",
    },
    register: {
      eyebrow: "NUEVA CUENTA",
      title: "Crea tu cuenta",
      text: "Después del registro activamos tu plan por WhatsApp.",
      submit: "Crear cuenta",
      hasAccount: "¿Ya tienes cuenta?",
      login: "Entra",
      checkEmailTitle: "Revisa tu correo",
      checkEmailText: "Te hemos enviado un enlace para confirmar tu correo. Ábrelo desde este dispositivo para terminar.",
    },
    forgot: {
      eyebrow: "CONTRASEÑA",
      title: "Recuperar contraseña",
      text: "Escribe tu correo y te enviaremos un enlace para elegir una nueva.",
      submit: "Enviar enlace",
      sent: "Si el correo está registrado, recibirás un mensaje en unos minutos.",
      back: "Volver a entrar",
    },
    reset: {
      eyebrow: "CONTRASEÑA",
      title: "Nueva contraseña",
      submit: "Guardar contraseña",
      confirm: "Repite la contraseña",
      expired: "El enlace ha caducado. Pide uno nuevo.",
    },
    errors: {
      invalid: "Correo o contraseña incorrectos.",
      throttled: "Demasiados intentos. Espera 15 minutos y vuelve a probar.",
      unconfirmed: "Aún no has confirmado tu correo. Abre el enlace que te enviamos.",
      blocked: "Esta cuenta está bloqueada. Escríbenos por WhatsApp.",
      emailInvalid: "Escribe un correo válido.",
      passwordShort: "La contraseña debe tener al menos 8 caracteres.",
      passwordMismatch: "Las contraseñas no coinciden.",
      nameRequired: "Escribe tu nombre.",
      exists: "Este correo ya está registrado. Entra con él.",
      generic: "Algo ha fallado. Inténtalo otra vez.",
      link: "El enlace no es válido o ha caducado.",
    },
  signOut: "Cerrar sesión",
};

export const AUTH_COPY: Record<Locale, AuthCopy> = { ar: AR, es: ES };
