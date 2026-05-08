import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
};

export default function ArrowIcon({ className }: Props): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={16} viewBoxHeight={16}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.3335 8.00269C3.3335 7.6345 3.63197 7.33602 4.00016 7.33602H12.0002C12.3684 7.33602 12.6668 7.6345 12.6668 8.00269C12.6668 8.37088 12.3684 8.66935 12.0002 8.66935H4.00016C3.63197 8.66935 3.3335 8.37088 3.3335 8.00269Z"
        fill="#171717"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.52876 3.52851C7.78911 3.26816 8.21122 3.26816 8.47157 3.52851L12.4716 7.52851C12.7319 7.78886 12.7319 8.21097 12.4716 8.47132L8.47157 12.4713C8.21122 12.7317 7.78911 12.7317 7.52876 12.4713C7.26841 12.211 7.26841 11.7889 7.52876 11.5285L11.0574 7.99992L7.52876 4.47132C7.26841 4.21097 7.26841 3.78886 7.52876 3.52851Z"
        fill="#171717"
      />
    </Icon>
  );
}
