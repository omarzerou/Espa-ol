-- Real A1 content for the ten open lessons (titles, description, vocabulary, exercises).
-- Replaces the placeholders; everything stays editable in Admin > Content.

update public.lessons set title = '{"es": "Saludos", "ar": "التحيات"}'::jsonb, description = '{"es": "Saluda y despídete en cualquier momento del día.", "ar": "تعلّمي التحية والوداع في أي وقت من اليوم."}'::jsonb,
  vocab = '[{"es": "hola", "ar": "مرحباً"}, {"es": "buenos días", "ar": "صباح الخير"}, {"es": "buenas tardes", "ar": "مساء الخير"}, {"es": "buenas noches", "ar": "تصبحين على خير"}, {"es": "adiós", "ar": "مع السلامة"}, {"es": "hasta luego", "ar": "إلى اللقاء"}, {"es": "gracias", "ar": "شكراً"}, {"es": "por favor", "ar": "من فضلكِ"}, {"es": "de nada", "ar": "عفواً"}, {"es": "¿qué tal?", "ar": "كيف الحال؟"}]'::jsonb,
  exercises = '[{"type": "order", "es": "Hola, buenos días", "ar": "مرحباً، صباح الخير"}, {"type": "order", "es": "Hasta luego y gracias", "ar": "إلى اللقاء وشكراً"}, {"type": "fill", "text": "Buenas ___, ¿qué tal?", "answer": "tardes", "options": ["tardes", "gracias", "adiós"]}, {"type": "choose", "prompt": "ماذا تقولين عندما يشكركِ شخص؟", "answer": "De nada", "options": ["De nada", "Por favor", "Hola"]}]'::jsonb
where level = 'A1' and sort = 1;

update public.lessons set title = '{"es": "Presentarse", "ar": "التعريف بالنفس"}'::jsonb, description = '{"es": "Di tu nombre, de dónde eres y dónde vives.", "ar": "قولي اسمكِ ومن أين أنتِ وأين تسكنين."}'::jsonb,
  vocab = '[{"es": "me llamo", "ar": "اسمي"}, {"es": "¿cómo te llamas?", "ar": "ما اسمكِ؟"}, {"es": "soy de Marruecos", "ar": "أنا من المغرب"}, {"es": "¿de dónde eres?", "ar": "من أين أنتِ؟"}, {"es": "encantada", "ar": "تشرّفتُ بمعرفتكِ"}, {"es": "tengo veinte años", "ar": "عمري عشرون سنة"}, {"es": "vivo en", "ar": "أسكن في"}, {"es": "hablo árabe", "ar": "أتكلّم العربية"}]'::jsonb,
  exercises = '[{"type": "order", "es": "Me llamo Sara", "ar": "اسمي سارة"}, {"type": "order", "es": "Soy de Marruecos", "ar": "أنا من المغرب"}, {"type": "fill", "text": "¿Cómo te ___?", "answer": "llamas", "options": ["llamas", "llamo", "eres"]}, {"type": "choose", "prompt": "كيف تقولين «أسكن في طنجة»؟", "answer": "Vivo en Tánger", "options": ["Vivo en Tánger", "Soy de Tánger", "Hablo árabe"]}]'::jsonb
where level = 'A1' and sort = 2;

update public.lessons set title = '{"es": "Los números", "ar": "الأرقام"}'::jsonb, description = '{"es": "Cuenta del uno al diez.", "ar": "عُدّي من واحد إلى عشرة."}'::jsonb,
  vocab = '[{"es": "uno", "ar": "واحد"}, {"es": "dos", "ar": "اثنان"}, {"es": "tres", "ar": "ثلاثة"}, {"es": "cuatro", "ar": "أربعة"}, {"es": "cinco", "ar": "خمسة"}, {"es": "seis", "ar": "ستة"}, {"es": "siete", "ar": "سبعة"}, {"es": "ocho", "ar": "ثمانية"}, {"es": "nueve", "ar": "تسعة"}, {"es": "diez", "ar": "عشرة"}]'::jsonb,
  exercises = '[{"type": "order", "es": "Tengo tres hermanas", "ar": "عندي ثلاث أخوات"}, {"type": "fill", "text": "Uno, dos, ___, cuatro", "answer": "tres", "options": ["tres", "seis", "diez"]}, {"type": "choose", "prompt": "كم يساوي «cinco + cinco»؟", "answer": "diez", "options": ["diez", "nueve", "ocho"]}]'::jsonb, body = '{}'::jsonb
where level = 'A1' and sort = 3;

update public.lessons set title = '{"es": "La familia", "ar": "العائلة"}'::jsonb, description = '{"es": "Habla de tu madre, tu padre y tus hermanos.", "ar": "تحدّثي عن أمكِ وأبيكِ وإخوتكِ."}'::jsonb,
  vocab = '[{"es": "la madre", "ar": "الأم"}, {"es": "el padre", "ar": "الأب"}, {"es": "la hermana", "ar": "الأخت"}, {"es": "el hermano", "ar": "الأخ"}, {"es": "la hija", "ar": "الابنة"}, {"es": "el hijo", "ar": "الابن"}, {"es": "la abuela", "ar": "الجدّة"}, {"es": "el abuelo", "ar": "الجدّ"}, {"es": "el marido", "ar": "الزوج"}, {"es": "la tía", "ar": "العمّة / الخالة"}]'::jsonb,
  exercises = '[{"type": "order", "es": "Mi madre se llama Amina", "ar": "أمي اسمها أمينة"}, {"type": "order", "es": "Tengo un hermano", "ar": "عندي أخ واحد"}, {"type": "fill", "text": "La madre de mi madre es mi ___.", "answer": "abuela", "options": ["abuela", "hermana", "hija"]}, {"type": "choose", "prompt": "ما معنى «el marido»؟", "answer": "الزوج", "options": ["الزوج", "الأخ", "الأب"]}]'::jsonb
where level = 'A1' and sort = 4;

update public.lessons set title = '{"es": "Los colores", "ar": "الألوان"}'::jsonb, description = '{"es": "Nombra los colores de las cosas que te rodean.", "ar": "سمّي ألوان الأشياء من حولكِ."}'::jsonb,
  vocab = '[{"es": "rojo", "ar": "أحمر"}, {"es": "azul", "ar": "أزرق"}, {"es": "verde", "ar": "أخضر"}, {"es": "amarillo", "ar": "أصفر"}, {"es": "blanco", "ar": "أبيض"}, {"es": "negro", "ar": "أسود"}, {"es": "rosa", "ar": "وردي"}, {"es": "naranja", "ar": "برتقالي"}, {"es": "marrón", "ar": "بنّي"}, {"es": "gris", "ar": "رمادي"}]'::jsonb,
  exercises = '[{"type": "order", "es": "El cielo es azul", "ar": "السماء زرقاء"}, {"type": "fill", "text": "La leche es ___.", "answer": "blanca", "options": ["blanca", "negra", "verde"]}, {"type": "choose", "prompt": "ما لون الطماطم؟", "answer": "rojo", "options": ["rojo", "azul", "gris"]}]'::jsonb
where level = 'A1' and sort = 5;

update public.lessons set title = '{"es": "Los días de la semana", "ar": "أيام الأسبوع"}'::jsonb, description = '{"es": "Los siete días, y hoy, mañana y ayer.", "ar": "أيام الأسبوع السبعة، واليوم وغداً وأمس."}'::jsonb,
  vocab = '[{"es": "lunes", "ar": "الاثنين"}, {"es": "martes", "ar": "الثلاثاء"}, {"es": "miércoles", "ar": "الأربعاء"}, {"es": "jueves", "ar": "الخميس"}, {"es": "viernes", "ar": "الجمعة"}, {"es": "sábado", "ar": "السبت"}, {"es": "domingo", "ar": "الأحد"}, {"es": "hoy", "ar": "اليوم"}, {"es": "mañana", "ar": "غداً"}, {"es": "ayer", "ar": "أمس"}]'::jsonb,
  exercises = '[{"type": "order", "es": "Hoy es lunes", "ar": "اليوم هو الاثنين"}, {"type": "order", "es": "Mañana es viernes", "ar": "غداً الجمعة"}, {"type": "fill", "text": "Después del sábado viene el ___.", "answer": "domingo", "options": ["domingo", "lunes", "martes"]}, {"type": "choose", "prompt": "ما معنى «ayer»؟", "answer": "أمس", "options": ["أمس", "غداً", "اليوم"]}]'::jsonb
where level = 'A1' and sort = 6;

update public.lessons set title = '{"es": "Comida y bebida", "ar": "الطعام والشراب"}'::jsonb, description = '{"es": "Pide en una cafetería y di qué te gusta.", "ar": "اطلبي في المقهى وقولي ما تحبّين."}'::jsonb,
  vocab = '[{"es": "el pan", "ar": "الخبز"}, {"es": "el agua", "ar": "الماء"}, {"es": "la leche", "ar": "الحليب"}, {"es": "el café", "ar": "القهوة"}, {"es": "el té", "ar": "الشاي"}, {"es": "la fruta", "ar": "الفاكهة"}, {"es": "el pollo", "ar": "الدجاج"}, {"es": "el pescado", "ar": "السمك"}, {"es": "el arroz", "ar": "الأرز"}, {"es": "la sopa", "ar": "الحساء"}]'::jsonb,
  exercises = '[{"type": "order", "es": "Quiero un café, por favor", "ar": "أريد قهوة من فضلكِ"}, {"type": "order", "es": "Me gusta el té", "ar": "أحبّ الشاي"}, {"type": "fill", "text": "Bebo ___ con leche.", "answer": "café", "options": ["café", "pan", "arroz"]}, {"type": "choose", "prompt": "كيف تقولين «السمك»؟", "answer": "el pescado", "options": ["el pescado", "el pollo", "la sopa"]}]'::jsonb
where level = 'A1' and sort = 7;

update public.lessons set title = '{"es": "En la ciudad", "ar": "في المدينة"}'::jsonb, description = '{"es": "Encuentra los lugares importantes y pregunta dónde están.", "ar": "اعثري على الأماكن المهمة واسألي أين توجد."}'::jsonb,
  vocab = '[{"es": "la calle", "ar": "الشارع"}, {"es": "la tienda", "ar": "المتجر"}, {"es": "el mercado", "ar": "السوق"}, {"es": "el hospital", "ar": "المستشفى"}, {"es": "la farmacia", "ar": "الصيدلية"}, {"es": "el banco", "ar": "البنك"}, {"es": "la estación", "ar": "المحطة"}, {"es": "la escuela", "ar": "المدرسة"}, {"es": "el parque", "ar": "الحديقة العامة"}, {"es": "la mezquita", "ar": "المسجد"}]'::jsonb,
  exercises = '[{"type": "order", "es": "¿Dónde está la farmacia?", "ar": "أين الصيدلية؟"}, {"type": "order", "es": "Voy al mercado", "ar": "أذهب إلى السوق"}, {"type": "fill", "text": "Compro medicinas en la ___.", "answer": "farmacia", "options": ["farmacia", "escuela", "estación"]}, {"type": "choose", "prompt": "ما معنى «la calle»؟", "answer": "الشارع", "options": ["الشارع", "السوق", "البنك"]}]'::jsonb
where level = 'A1' and sort = 8;

update public.lessons set title = '{"es": "La casa", "ar": "البيت"}'::jsonb, description = '{"es": "Las habitaciones y los muebles de tu casa.", "ar": "غرف بيتكِ وأثاثه."}'::jsonb,
  vocab = '[{"es": "la casa", "ar": "البيت"}, {"es": "la cocina", "ar": "المطبخ"}, {"es": "el baño", "ar": "الحمّام"}, {"es": "el dormitorio", "ar": "غرفة النوم"}, {"es": "el salón", "ar": "غرفة الجلوس"}, {"es": "la puerta", "ar": "الباب"}, {"es": "la ventana", "ar": "النافذة"}, {"es": "la mesa", "ar": "الطاولة"}, {"es": "la silla", "ar": "الكرسي"}, {"es": "la cama", "ar": "السرير"}]'::jsonb,
  exercises = '[{"type": "order", "es": "La cocina es grande", "ar": "المطبخ كبير"}, {"type": "fill", "text": "Duermo en la ___.", "answer": "cama", "options": ["cama", "mesa", "puerta"]}, {"type": "choose", "prompt": "ما معنى «la ventana»؟", "answer": "النافذة", "options": ["النافذة", "الباب", "الكرسي"]}]'::jsonb
where level = 'A1' and sort = 9;

update public.lessons set title = '{"es": "¿Cómo estás?", "ar": "كيف حالكِ؟"}'::jsonb, description = '{"es": "Di cómo te sientes hoy.", "ar": "قولي كيف تشعرين اليوم."}'::jsonb,
  vocab = '[{"es": "estoy bien", "ar": "أنا بخير"}, {"es": "estoy cansada", "ar": "أنا متعبة"}, {"es": "estoy feliz", "ar": "أنا سعيدة"}, {"es": "estoy triste", "ar": "أنا حزينة"}, {"es": "tengo hambre", "ar": "أنا جائعة"}, {"es": "tengo sed", "ar": "أنا عطشانة"}, {"es": "tengo frío", "ar": "أشعر بالبرد"}, {"es": "tengo calor", "ar": "أشعر بالحرّ"}, {"es": "estoy enferma", "ar": "أنا مريضة"}, {"es": "estoy nerviosa", "ar": "أنا متوتّرة"}]'::jsonb,
  exercises = '[{"type": "order", "es": "Hoy estoy muy cansada", "ar": "اليوم أنا متعبة جداً"}, {"type": "order", "es": "Tengo hambre y sed", "ar": "أنا جائعة وعطشانة"}, {"type": "fill", "text": "¿Cómo estás? Estoy ___, gracias.", "answer": "bien", "options": ["bien", "hambre", "frío"]}, {"type": "choose", "prompt": "كيف تقولين «أنا سعيدة»؟", "answer": "Estoy feliz", "options": ["Estoy feliz", "Estoy triste", "Tengo frío"]}]'::jsonb
where level = 'A1' and sort = 10;

-- ───────────── Practice: daily challenge and spaced review ─────────────

-- One row per student and day when the 5-question daily challenge is finished (XP once a day).
create table public.daily_challenges (
  student_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  score smallint not null check (score between 0 and 5),
  primary key (student_id, day)
);
alter table public.daily_challenges enable row level security;
create policy "challenge: read own" on public.daily_challenges for select to authenticated
  using (student_id = (select auth.uid()));
create policy "challenge: insert own today while active" on public.daily_challenges for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and day = public.school_today()
    and (select public.active_plan((select auth.uid()))) is not null
  );
create policy "challenge: teacher reads students" on public.daily_challenges for select to authenticated
  using ((select public.is_teacher_of(student_id)));
create policy "challenge: superadmin reads" on public.daily_challenges for select to authenticated
  using ((select public.is_superadmin()));
grant select, insert on public.daily_challenges to authenticated;
grant all on public.daily_challenges to service_role;

-- Words the student got wrong, reviewed with growing gaps (Leitner boxes 0..5).
create table public.review_words (
  student_id uuid not null references public.profiles (id) on delete cascade,
  es text not null check (char_length(es) between 1 and 120),
  ar text not null check (char_length(ar) between 1 and 120),
  box smallint not null default 0 check (box between 0 and 5),
  due_on date not null default public.school_today(),
  misses integer not null default 1 check (misses >= 0),
  updated_at timestamptz not null default now(),
  primary key (student_id, es)
);
create index review_words_due_idx on public.review_words (student_id, due_on);
alter table public.review_words enable row level security;
create policy "review: read own" on public.review_words for select to authenticated
  using (student_id = (select auth.uid()));
create policy "review: insert own while active" on public.review_words for insert to authenticated
  with check (student_id = (select auth.uid()) and (select public.active_plan((select auth.uid()))) is not null);
create policy "review: update own while active" on public.review_words for update to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()) and (select public.active_plan((select auth.uid()))) is not null);
create policy "review: delete own" on public.review_words for delete to authenticated
  using (student_id = (select auth.uid()));
create policy "review: teacher reads students" on public.review_words for select to authenticated
  using ((select public.is_teacher_of(student_id)));
create policy "review: superadmin reads" on public.review_words for select to authenticated
  using ((select public.is_superadmin()));
grant select, insert, update, delete on public.review_words to authenticated;
grant all on public.review_words to service_role;
