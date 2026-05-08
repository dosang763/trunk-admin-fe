import React from "react";
import Icon from "../bases/Icon";

export default function CloseToastIcon({ className }: { className?: string }): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={16} viewBoxHeight={16}>
      <g opacity="0.5">
        <path
          d="M12 4L4 12"
          stroke="#171717"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4 4L12 12"
          stroke="#171717"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </Icon>
  );
}
