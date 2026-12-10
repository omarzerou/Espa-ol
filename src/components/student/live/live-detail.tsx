"use client";
import type { Locale } from "@/i18n/config";
import type { LiveCopy } from "@/i18n/app/live-copy";
import type { StudentLiveClass } from "@/lib/student/live";
import { LiveIcon } from "./live-icons";
import { canJoin, downloadIcs, fill, liveStatus, longWhen, remaining } from "./live-utils";
import styles from "./live.module.css";

interface LiveDetailProps {
  cls: StudentLiveClass;
  isNext: boolean;
  signed: boolean;
  onToggleSignup: (id: string) => void;
  now: number;
  mounted: boolean;
  lang: Locale;
  copy: LiveCopy;
}

// Right column: the selected class with its countdown, teacher and actions.
export function LiveDetail({ cls, isNext, signed, onToggleSignup, now, mounted, lang, copy }: LiveDetailProps) {
  const status = liveStatus(cls, now);
  const label = status === "live" ? copy.liveClass : isNext ? copy.nextClass : copy.selectedClass;

  return (
    <section className={`${styles.tile} ${styles.detail} ${styles.delay1}`} aria-live="polite">
      <div className={styles.detailHead}>
        <h2 className={styles.detailLabel}>{label}</h2>
        <span className={styles.datePill} suppressHydrationWarning>
          {mounted ? longWhen(cls.starts_at, now, lang) : " "}
        </span>
      </div>
      <p dir="auto" className={styles.detailTitle}>{cls.title}</p>

      {status === "upcoming" ? <Countdown cls={cls} now={now} copy={copy} /> : null}
      {status === "live" ? (
        <p className={styles.liveBanner}>
          <span className={styles.dot} aria-hidden="true" />
          {copy.liveNow}
        </p>
      ) : null}
      {status !== "past" ? (
        <p className={styles.note}>
          <LiveIcon name="bell" size={17} className={styles.noteIcon} />
          {copy.linkOpens}
        </p>
      ) : null}

      <TeacherCard cls={cls} copy={copy} />

      <p className={styles.description}>{status === "past" ? copy.descriptionPast : copy.description}</p>

      <div className={styles.actions}>
        <PrimaryAction cls={cls} status={status} signed={signed} onToggleSignup={onToggleSignup} now={now} copy={copy} />
        {status !== "past" ? (
          <button
            type="button"
            className={styles.secondary}
            onClick={() =>
              downloadIcs({ id: cls.id, title: cls.title, description: copy.description, url: cls.meet_url, starts_at: cls.starts_at, duration_min: cls.duration_min }, Date.now())
            }
          >
            <LiveIcon name="calendar" size={18} />
            {copy.addCalendar}
          </button>
        ) : null}
      </div>
      {status === "upcoming" && signed ? (
        <p className={styles.small}>
          {copy.signedUpNote} ·{" "}
          <button type="button" className="font-semibold text-[#d93a6f] underline underline-offset-2" onClick={() => onToggleSignup(cls.id)}>
            {copy.cancel}
          </button>
        </p>
      ) : null}
    </section>
  );
}

function Countdown({ cls, now, copy }: { cls: StudentLiveClass; now: number; copy: LiveCopy }) {
  const left = remaining(cls, now);
  const boxes = [
    { value: left.days, label: copy.days },
    { value: left.hours, label: copy.hours },
    { value: left.minutes, label: copy.mins },
  ];
  return (
    <div className={styles.countdown} dir="ltr" role="timer">
      {boxes.map((b) => (
        <div key={b.label} className={styles.count}>
          <span className={styles.countNum} suppressHydrationWarning>
            {String(b.value).padStart(2, "0")}
          </span>
          <span className={styles.countLabel}>{b.label}</span>
        </div>
      ))}
    </div>
  );
}

function TeacherCard({ cls, copy }: { cls: StudentLiveClass; copy: LiveCopy }) {
  const name = cls.teacher?.name.trim() || "Sara";
  const group = fill(cls.only_my_students ? copy.myGroup : copy.levelGroup, { level: cls.level });
  return (
    <div className={styles.teacher}>
      <span className={styles.avatar}>
        {cls.teacher?.photo ? (
          // Short-lived signed link from Supabase storage.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cls.teacher.photo} alt="" />
        ) : (
          <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
        )}
      </span>
      <div className="min-w-0">
        <p className={styles.teacherName}>
          {name} <span className="font-normal text-[#6e6e73]">· {copy.teacher}</span>
        </p>
        <p className={styles.teacherMeta}>{group}</p>
        <p className={styles.teacherMeta}>{fill(copy.seats, { n: cls.max_students })}</p>
      </div>
    </div>
  );
}

interface PrimaryActionProps {
  cls: StudentLiveClass;
  status: ReturnType<typeof liveStatus>;
  signed: boolean;
  onToggleSignup: (id: string) => void;
  now: number;
  copy: LiveCopy;
}

function PrimaryAction({ cls, status, signed, onToggleSignup, now, copy }: PrimaryActionProps) {
  if (status === "past") {
    return (
      <span className={`${styles.primary} ${styles.primaryOff}`} aria-disabled="true">
        {copy.noRecording}
      </span>
    );
  }
  if (cls.meet_url && canJoin(cls, now)) {
    return (
      <a href={cls.meet_url} target="_blank" rel="noopener noreferrer" className={styles.primary}>
        {copy.join}
        <LiveIcon name="arrow" size={18} className={styles.arrow} />
      </a>
    );
  }
  if (status === "live") {
    return (
      <span className={`${styles.primary} ${styles.primaryOff}`} aria-disabled="true">
        {copy.noLink}
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={signed}
      onClick={() => onToggleSignup(cls.id)}
      className={`${styles.primary} ${signed ? styles.primarySigned : ""}`}
    >
      {signed ? <LiveIcon name="check" size={18} /> : null}
      {signed ? copy.signedUp : copy.signUp}
      {signed ? null : <LiveIcon name="arrow" size={18} className={styles.arrow} />}
    </button>
  );
}
