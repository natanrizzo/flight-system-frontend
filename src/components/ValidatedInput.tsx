import { useState } from "react";
import { Input as InputUI } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { masks, validations, errorMessages } from "@/lib/validators";

interface ValidatedInputProps {
  id?: string;
  label: string;
  type?: "text" | "email" | "password" | "tel" | "date" | "number";
  validationType?: keyof typeof validations;
  maskType?: keyof typeof masks;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  placeholder?: string;
  maxLength?: number;
  className?: string;
  disabled?: boolean;
}

export const ValidatedInput = ({
  id,
  label,
  type = "text",
  validationType,
  maskType,
  value,
  onChange,
  required = false,
  error: externalError,
  placeholder,
  maxLength,
  className,
  disabled,
}: ValidatedInputProps) => {
  const [localError, setLocalError] = useState("");
  const fieldId = id || label.toLowerCase().replace(/\s+/g, "-");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value;

    // Apply mask
    if (maskType && masks[maskType]) {
      newValue = masks[maskType](newValue);
    }

    onChange(newValue);
    setLocalError("");
  };

  const handleBlur = () => {
    if (required && !value.trim()) {
      setLocalError(errorMessages.required);
      return;
    }

    if (validationType && validations[validationType]) {
      const isValid = validations[validationType](value);
      if (!isValid && value.trim()) {
        setLocalError(errorMessages[validationType] || "Campo inválido");
      }
    }
  };

  const displayError = externalError || localError;

  return (
    <div className="space-y-2">
      <Label
        htmlFor={fieldId}
        className={required ? "after:content-['_*'] after:text-red-500" : ""}
      >
        {label}
      </Label>
      <div className="relative">
        <InputUI
          id={fieldId}
          type={type}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          className={`${displayError ? "border-red-500" : ""} ${
            className || ""
          }`}
          aria-invalid={!!displayError}
          aria-describedby={displayError ? `${fieldId}-error` : undefined}
        />
        {displayError && (
          <p
            id={`${fieldId}-error`}
            className="text-xs text-red-500 mt-1 flex items-center gap-1"
          >
            ⚠ {displayError}
          </p>
        )}
      </div>
    </div>
  );
};
