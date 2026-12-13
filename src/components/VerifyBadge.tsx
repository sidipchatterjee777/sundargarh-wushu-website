import React from "react";
import { Icon } from "./Icons";

interface VerifyBadgeProps {
  label?: string;
  note?: string;
}

export const VerifyBadge: React.FC<VerifyBadgeProps> = ({
  label = "[VERIFY]",
  note = "Pending official confirmation from SDWA Secretariat / WAO Bhubaneswar",
}) => (
  <span className="verify-badge" title={note}>
    <Icon name="info" size={12} />
    <span>{label}</span>
  </span>
);
