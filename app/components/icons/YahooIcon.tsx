import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
};

export default function YahooIcon({
  className,
  viewBoxHeight = 17,
  viewBoxWidth = 19,
}: Props): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={viewBoxWidth} viewBoxHeight={viewBoxHeight}>
      <path d="M0.400024 3.00169H4.02796L6.13401 8.52087L8.2708 3.00169H11.8065L6.48758 16.0842H2.9365L4.3969 12.6249L0.400024 3.00169ZM11.9896 10.3225C13.2041 10.3225 14.1879 11.3289 14.1879 12.5711C14.1879 13.8133 13.2041 14.8196 11.9896 14.8196C10.7752 14.8196 9.79136 13.8133 9.79136 12.5711C9.79136 11.3289 10.7752 10.3225 11.9896 10.3225ZM14.9104 9.50488H10.9597L14.4646 0.872314H18.4L14.9104 9.50488Z" />
    </Icon>
  );
}
