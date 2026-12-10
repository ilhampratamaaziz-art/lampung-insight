import {
  useId,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  readonly id?: string;
  readonly label: string;
  readonly options: readonly SelectOption[];
  readonly helperText?: string;
  readonly errorText?: string;
}

export function SelectField({
  id,
  label,
  options,
  helperText,
  errorText,
  className,
  ...rest
}: SelectFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const descId = helperText || errorText ? `${fieldId}-desc` : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={fieldId} className="li-label">
        {label}
      </label>
      <select
        id={fieldId}
        aria-invalid={Boolean(errorText) || undefined}
        aria-describedby={descId}
        className={cn(
          "min-h-11 w-full rounded-lg border bg-li-surface px-3 text-sm text-li-text",
          "disabled:cursor-not-allowed disabled:bg-li-surface-muted disabled:opacity-60",
          errorText ? "border-li-error-fg" : "border-li-border-strong"
        )}
        {...rest}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      {errorText ? (
        <p id={descId} role="alert" className="text-xs text-li-error-fg">
          {errorText}
        </p>
      ) : helperText ? (
        <p id={descId} className="text-xs text-li-secondary">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export interface TextInputFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  readonly id?: string;
  readonly label: string;
  readonly helperText?: string;
  readonly errorText?: string;
}

export function TextInputField({
  id,
  label,
  helperText,
  errorText,
  type = "text",
  className,
  ...rest
}: TextInputFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const descId = helperText || errorText ? `${fieldId}-desc` : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={fieldId} className="li-label">
        {label}
      </label>
      <input
        id={fieldId}
        type={type}
        aria-invalid={Boolean(errorText) || undefined}
        aria-describedby={descId}
        className={cn(
          "min-h-11 w-full rounded-lg border bg-li-surface px-3 text-sm text-li-text placeholder:text-li-muted",
          "disabled:cursor-not-allowed disabled:bg-li-surface-muted disabled:opacity-60",
          errorText ? "border-li-error-fg" : "border-li-border-strong"
        )}
        {...rest}
      />
      {errorText ? (
        <p id={descId} role="alert" className="text-xs text-li-error-fg">
          {errorText}
        </p>
      ) : helperText ? (
        <p id={descId} className="text-xs text-li-secondary">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export function SearchField(props: Omit<TextInputFieldProps, "type">) {
  return (
    <TextInputField
      autoComplete="off"
      spellCheck={false}
      {...props}
      type="search"
    />
  );
}

export interface CheckboxFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> {
  readonly id?: string;
  readonly label: string;
  readonly description?: string;
}

export function CheckboxField({
  id,
  label,
  description,
  className,
  ...rest
}: CheckboxFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;

  return (
    <label
      htmlFor={fieldId}
      className={cn(
        "flex min-h-11 cursor-pointer items-start gap-3 rounded-lg p-1.5",
        rest.disabled && "cursor-not-allowed opacity-55",
        className
      )}
    >
      <input
        id={fieldId}
        type="checkbox"
        className="mt-0.5 h-5 w-5 shrink-0 accent-li-navy"
        {...rest}
      />
      <span className="flex flex-col">
        <span className="text-sm font-medium text-li-heading">{label}</span>
        {description && (
          <span className="text-xs text-li-secondary">{description}</span>
        )}
      </span>
    </label>
  );
}

export interface RadioGroupOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface RadioGroupFieldProps {
  readonly name: string;
  readonly legend: string;
  readonly options: readonly RadioGroupOption[];
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onChange?: (value: string) => void;
  readonly className?: string;
}

export function RadioGroupField({
  name,
  legend,
  options,
  value,
  defaultValue,
  onChange,
  className,
}: RadioGroupFieldProps) {
  const baseId = useId();

  return (
    <fieldset className={cn("flex flex-col gap-1.5", className)}>
      <legend className="li-label mb-1">{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => {
          const itemId = `${baseId}-${option.value}`;
          return (
            <label
              key={option.value}
              htmlFor={itemId}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-li-border bg-li-surface px-3 text-sm text-li-text",
                option.disabled && "cursor-not-allowed opacity-50"
              )}
            >
              <input
                id={itemId}
                type="radio"
                name={name}
                value={option.value}
                checked={value !== undefined ? value === option.value : undefined}
                defaultChecked={
                  value === undefined ? defaultValue === option.value : undefined
                }
                disabled={option.disabled}
                onChange={(event) => onChange?.(event.target.value)}
                className="h-4 w-4 accent-li-navy"
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
