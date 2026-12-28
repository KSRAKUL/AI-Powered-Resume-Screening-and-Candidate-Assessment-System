"use client";

import { useRef } from "react";
import { Upload } from "lucide-react";
import Button from "./Button";

interface FileButtonProps {
  label: string;
  variant?: "primary" | "bandPrimary";
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

export default function FileButton({ label, variant = "primary", disabled, onFiles }: FileButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button variant={variant} disabled={disabled} onClick={() => inputRef.current?.click()}>
        <Upload aria-hidden className="size-4" />
        {label}
      </Button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".pdf,application/pdf"
        aria-label={label}
        className="hidden"
        onChange={(event) => {
          onFiles([...(event.target.files ?? [])]);
          event.target.value = ""; // lets the same file be chosen again
        }}
      />
    </>
  );
}
