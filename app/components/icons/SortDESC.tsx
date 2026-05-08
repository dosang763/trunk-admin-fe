import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
};

export default function SortIcon({ className }: Props): React.ReactElement {
  return (
    <Icon className={className}>
      <path d="M12 3.202l3.839 4.798h-7.678l3.839-4.798zm0-3.202l-8 10h16l-8-10zm8 14h-16l8 10 8-10z" />
    </Icon>
  );
}
