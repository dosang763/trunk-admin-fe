import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
};

export default function PlusIconWhite({ className }: Props): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={12} viewBoxHeight={12}>
      <path
        xmlns="http://www.w3.org/2000/svg"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.02107 0.666749C6.38926 0.667231 6.68734 0.966099 6.68686 1.33429L6.68162 5.33341H10.6666C11.0348 5.33341 11.3333 5.63189 11.3333 6.00008C11.3333 6.36827 11.0348 6.66675 10.6666 6.66675H6.67987L6.67462 10.6676C6.67414 11.0358 6.37527 11.3339 6.00708 11.3334C5.6389 11.3329 5.34081 11.0341 5.34129 10.6659L5.34653 6.66675H1.33329C0.965103 6.66675 0.666626 6.36827 0.666626 6.00008C0.666626 5.63189 0.965103 5.33341 1.33329 5.33341H5.34828L5.35353 1.33254C5.35401 0.964351 5.65288 0.666266 6.02107 0.666749Z"
        fill="white"
      />
    </Icon>
  );
}
