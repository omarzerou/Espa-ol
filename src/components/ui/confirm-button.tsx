"use client";
import type { ButtonHTMLAttributes } from "react";

interface ConfirmButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Question shown before the form is sent; Cancel keeps everything as it was. */
  message: string;
}

// Submit button that asks first. For actions that are hard to undo (block, change role, delete).
export function ConfirmButton({ message, onClick, type = "submit", ...rest }: ConfirmButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      onClick={(event) => {
        if (!window.confirm(message)) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    />
  );
}
