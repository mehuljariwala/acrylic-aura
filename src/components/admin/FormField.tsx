"use client";

import { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from "react";

interface BaseFieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

interface InputFieldProps extends BaseFieldProps, InputHTMLAttributes<HTMLInputElement> {
  as?: "input";
}

interface TextareaFieldProps extends BaseFieldProps, TextareaHTMLAttributes<HTMLTextAreaElement> {
  as: "textarea";
  rows?: number;
}

interface SelectFieldProps extends BaseFieldProps, SelectHTMLAttributes<HTMLSelectElement> {
  as: "select";
  options: { value: string; label: string }[];
}

type FormFieldProps = InputFieldProps | TextareaFieldProps | SelectFieldProps;

const INPUT_BASE =
  "w-full px-3 py-2.5 border rounded-lg text-sm text-gray-900 placeholder-gray-400 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40 focus:border-[#D4A0A7] disabled:bg-gray-50 disabled:text-gray-500";

export function FormField(props: FormFieldProps) {
  const { label, error, hint, required, className = "", as = "input", ...rest } = props;
  const inputClass = `${INPUT_BASE} ${error ? "border-red-400 bg-red-50" : "border-gray-300 bg-white"} ${className}`;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {as === "textarea" ? (
        <textarea
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          rows={(props as TextareaFieldProps).rows ?? 4}
          className={inputClass}
        />
      ) : as === "select" ? (
        <select {...(rest as SelectHTMLAttributes<HTMLSelectElement>)} className={inputClass}>
          {(props as SelectFieldProps).options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input {...(rest as InputHTMLAttributes<HTMLInputElement>)} className={inputClass} />
      )}

      {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
