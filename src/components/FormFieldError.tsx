import React from "react";
import { Icon } from "./Icons";

interface FormFieldErrorProps {
  id: string;
  message?: string;
}

export const FormFieldError: React.FC<FormFieldErrorProps> = ({ id, message }) => {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="sdwa-field-error flex items-start gap-1.5 mt-1">
      <Icon name="info" size={12} className="shrink-0 mt-0.5 text-[var(--danger-icon)]" />
      <span>{message}</span>
    </p>
  );
};
