import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
};

export default function DropDownIcon({ className }: Props): React.ReactElement {
  return (
    <Icon className={className}>
      <g opacity="0.5">
        <path
          d="M6.00003 8.5C5.59557 8.5 5.23093 8.74364 5.07615 9.11732C4.92137 9.49099 5.00692 9.92111 5.29292 10.2071L11.2929 16.2071C11.6834 16.5976 12.3166 16.5976 12.7071 16.2071L18.7071 10.2071C18.9931 9.92111 19.0787 9.49099 18.9239 9.11732C18.7691 8.74364 18.4045 8.5 18 8.5H6.00003Z"
          fill="#171717"
        />
      </g>
    </Icon>
  );
}
