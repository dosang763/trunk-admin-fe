import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
};

export default function InformationCircleIcon({ className = "" }: Props): React.ReactElement {
  return (
    <Icon
      className={`w-6 h-6 text-gray-700 ${className}`}
      viewBoxWidth={24}
      viewBoxHeight={24}
      stroke="currentColor"
      fill="none"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"
      />
    </Icon>
  );
}
