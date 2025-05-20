import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
};

export default function FacebookLoginIcon({
  className,
  viewBoxHeight = 21,
  viewBoxWidth = 11,
}: Props): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={viewBoxWidth} viewBoxHeight={viewBoxHeight}>
      <path d="M7.1484 20.5V11.3771H10.2107L10.6691 7.82175H7.1484V5.55172C7.1484 4.52234 7.43432 3.82085 8.91047 3.82085L10.7932 3.82002V0.640152C10.4674 0.596809 9.34988 0.5 8.04977 0.5C5.33527 0.5 3.47695 2.15688 3.47695 5.19973V7.82175H0.40686V11.3771H3.47695V20.5H7.1484Z" />
    </Icon>
  );
}
