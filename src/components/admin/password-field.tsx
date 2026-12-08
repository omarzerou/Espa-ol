"use client";
import { useState } from "react";
import { BUTTON_GHOST, SELECT } from "@/components/ui/styles";

interface PasswordFieldProps {
  label: string;
  hint: string;
  generateLabel: string;
  copyLabel: string;
  copiedLabel: string;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
const GENERATED_LENGTH = 12;

// Easy to dictate/copy: no 0/O or 1/l/I.
function generatePassword(): string {
  const bytes = crypto.getRandomValues(new Uint32Array(GENERATED_LENGTH));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

// Password typed by the superadmin (shown in clear, she sends it by WhatsApp), with generate and copy.
export function PasswordField({ label, hint, generateLabel, copyLabel, copiedLabel }: PasswordFieldProps) {
  const [value, setValue] = useState("");
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="text-[13px] text-muted">
      <label htmlFor="password">{label}</label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="password"
          name="password"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
          minLength={8}
          maxLength={72}
          autoComplete="off"
          spellCheck={false}
          dir="ltr"
          className={`${SELECT} font-mono`}
        />
        <button type="button" onClick={() => setValue(generatePassword())} className={BUTTON_GHOST}>{generateLabel}</button>
        <button type="button" onClick={copy} className={BUTTON_GHOST}>{copied ? copiedLabel : copyLabel}</button>
      </div>
      <span className="mt-1.5 block text-[12.5px] text-subtle">{hint}</span>
    </div>
  );
}
