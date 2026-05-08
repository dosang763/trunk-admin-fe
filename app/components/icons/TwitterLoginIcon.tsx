import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
};

export default function TwitterLoginIcon({
  className,
  viewBoxHeight = 28,
  viewBoxWidth = 30,
}: Props): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={viewBoxWidth} viewBoxHeight={viewBoxHeight}>
      <path d="M0.572999 0L12.1556 15.4868L0.5 28.0784H3.12343L13.3282 17.054L21.573 28.0784H30.5L18.2654 11.7206L29.1145 0H26.4911L17.0934 10.1529L9.5 0H0.572999ZM4.43086 1.9322H8.53188L26.6416 26.1462H22.5406L4.43086 1.9322Z" />
    </Icon>
  );
}
