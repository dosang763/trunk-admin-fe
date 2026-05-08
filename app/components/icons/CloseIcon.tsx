import React from "react";
import Icon, { IconProps } from "../bases/Icon";

export default function CloseIcon({ className, ...props }: IconProps): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={22} viewBoxHeight={22} {...props}>
      <path
        xmlns="http://www.w3.org/2000/svg"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0 11C0 4.92487 4.92487 0 11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11ZM14.5356 7.46477C14.9261 7.85529 14.9261 8.48846 14.5356 8.87898L12.4143 11.0003L14.5356 13.1216C14.9261 13.5121 14.9261 14.1453 14.5356 14.5358C14.1451 14.9264 13.5119 14.9264 13.1214 14.5358L11.0001 12.4145L8.87874 14.5358C8.48821 14.9264 7.85505 14.9264 7.46452 14.5358C7.074 14.1453 7.074 13.5121 7.46452 13.1216L9.58584 11.0003L7.46452 8.87898C7.074 8.48846 7.074 7.85529 7.46452 7.46477C7.85505 7.07424 8.48821 7.07424 8.87874 7.46477L11.0001 9.58609L13.1214 7.46477C13.5119 7.07424 14.1451 7.07424 14.5356 7.46477Z"
        fill="#8B8B8B"
      />
    </Icon>
  );
}
