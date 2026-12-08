import Link from "next/link";
import { LocalDateTimeInput } from "@/components/teacher/local-datetime-input";
import { TzOffsetInput } from "@/components/teacher/tz-offset-input";
import { BUTTON_GHOST, BUTTON_SMALL, SELECT } from "@/components/ui/styles";
import { DEFAULT_DURATION_MIN, DEFAULT_GROUP_SIZE } from "@/config/live";
import type { Locale } from "@/i18n/config";
import { TEACHER_COPY } from "@/i18n/app/teacher-copy";
import { LEVEL_CODES, type LevelCode } from "@/lib/auth/types";

export interface EditableClass {
  id: string;
  title: string;
  level: LevelCode;
  starts_at: string;
  duration_min: number;
  max_students: number;
  meet_url: string | null;
  only_my_students: boolean;
  teacher_id?: string;
}

interface LiveClassFormProps {
  lang: Locale;
  action: (formData: FormData) => Promise<void>;
  maxSeats: number;
  /** Class being edited; omitted for a new one. */
  initial?: EditableClass | null;
  cancelHref?: string;
  /** Admin only: the teacher who gives the class. */
  teachers?: { id: string; name: string }[];
  /** Hidden fields the action needs (back URL...). */
  hidden?: Record<string, string>;
}

// New or edited live class. Used by the teacher panel and by Admin > Live classes.
export function LiveClassForm({ lang, action, maxSeats, initial, cancelHref, teachers, hidden }: LiveClassFormProps) {
  const copy = TEACHER_COPY[lang].live;
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="lang" value={lang} />
      {initial ? <input type="hidden" name="classId" value={initial.id} /> : null}
      {Object.entries(hidden ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <TzOffsetInput />
      <label className="text-[13px] text-muted sm:col-span-2">
        {copy.name}
        <input name="title" required maxLength={120} defaultValue={initial?.title} className={`${SELECT} mt-1.5`} />
      </label>
      {teachers ? (
        <label className="text-[13px] text-muted sm:col-span-2">
          {copy.teacher}
          <select name="teacherId" required defaultValue={initial?.teacher_id ?? ""} className={`${SELECT} mt-1.5`}>
            <option value="" disabled>{copy.pickTeacher}</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
      ) : null}
      <label className="text-[13px] text-muted">
        {copy.level}
        <select name="level" defaultValue={initial?.level ?? "A1"} className={`${SELECT} mt-1.5`} dir="ltr">
          {LEVEL_CODES.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </label>
      <label className="text-[13px] text-muted">
        {copy.startsAt}
        <LocalDateTimeInput name="startsAt" iso={initial?.starts_at} className={`${SELECT} mt-1.5`} />
      </label>
      <label className="text-[13px] text-muted">
        {copy.duration}
        <input type="number" name="duration" min={15} max={240} step={5} defaultValue={initial?.duration_min ?? DEFAULT_DURATION_MIN} className={`${SELECT} mt-1.5`} />
      </label>
      <label className="text-[13px] text-muted">
        {copy.seats}
        <input type="number" name="seats" min={1} max={maxSeats} defaultValue={Math.min(initial?.max_students ?? DEFAULT_GROUP_SIZE, maxSeats)} className={`${SELECT} mt-1.5`} />
      </label>
      <label className="text-[13px] text-muted sm:col-span-2">
        {copy.meetUrl}
        <input type="url" name="meetUrl" dir="ltr" defaultValue={initial?.meet_url ?? ""} placeholder="https://meet.google.com/abc-defg-hij" className={`${SELECT} mt-1.5`} />
        <span className="mt-1.5 block text-[12.5px] text-subtle">{copy.meetHint}</span>
      </label>
      <label className="flex items-start gap-2.5 rounded-2xl bg-rose-50/60 px-4 py-3 text-[13.5px] text-ink sm:col-span-2">
        <input type="checkbox" name="onlyMine" defaultChecked={initial?.only_my_students ?? false} className="mt-0.5 size-4 accent-rose-600" />
        <span>
          {copy.onlyMine}
          <span className="mt-0.5 block text-[12.5px] text-subtle">{copy.onlyMineHint}</span>
        </span>
      </label>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button type="submit" className={BUTTON_SMALL}>{initial ? copy.update : copy.save}</button>
        {cancelHref ? <Link href={cancelHref} className={BUTTON_GHOST}>{copy.cancel}</Link> : null}
      </div>
    </form>
  );
}
