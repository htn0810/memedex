import type { HTMLInputTypeAttribute, ReactNode } from "react";

type FieldProps = {
  id: string;
  name: string;
  label: string;
  type?: HTMLInputTypeAttribute;
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  defaultValue?: string;
  disabled?: boolean;
  /** Leading icon inside the input. */
  icon?: ReactNode;
  /** Right side of the label row, e.g. a "forgot password" link. */
  labelAside?: ReactNode;
  /** Neutral help text, hidden while an error is shown. */
  hint?: string;
  error?: string;
};

export function Field({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  placeholder,
  required,
  minLength,
  maxLength,
  defaultValue,
  disabled,
  icon,
  labelAside,
  hint,
  error,
}: FieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-display text-sm font-semibold">
          {label}
        </label>
        {labelAside}
      </div>

      <div className="group relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-ink-muted transition-colors group-focus-within:text-ink [&>svg]:size-[18px]">
            {icon}
          </span>
        )}
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          defaultValue={defaultValue}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-11 w-full rounded-md border border-line bg-bg font-text text-[0.95rem] text-ink transition-colors duration-150
                      placeholder:text-ink-muted/70 hover:border-line-strong focus:border-primary focus:outline-none
                      disabled:cursor-not-allowed disabled:opacity-60
                      aria-invalid:border-danger aria-invalid:focus:border-danger
                      ${icon ? "pl-10 pr-3" : "px-3"}`}
        />
      </div>

      {error ? (
        <p id={`${id}-error`} className="font-text text-[0.8rem] text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="font-text text-[0.8rem] text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
