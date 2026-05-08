import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
};

export default function FacebookLoginIcon({
  className,
  viewBoxHeight = 20,
  viewBoxWidth = 10,
}: Props): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={viewBoxWidth} viewBoxHeight={viewBoxHeight}>
      <path
        d="M11.0482 12.6266L11.7868 8.50141H7.48796V7.04248C7.48796 4.86273 8.32182 4.0242 10.4797 4.0242C11.1498 4.0242 11.6894 4.04094 12 4.07441V0.335305C11.4114 0.167382 9.97271 0 9.13885 0C4.74104 0 2.71375 2.12954 2.71375 6.72392V8.50141H0V12.6266H2.71375V21.6026C3.73187 21.8618 4.79684 22 5.89287 22C6.43246 22 6.96468 21.966 7.48743 21.9012V12.6266H11.0477H11.0482Z"
        fill="white"
      />
    </Icon>
  );
}
