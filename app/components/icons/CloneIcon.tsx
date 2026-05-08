import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
};

export default function CloneIcon({ className }: Props): React.ReactElement {
  return (
    <Icon className={className}>
      <path d="M17 7h6v16h-16v-6h-6v-16h16v6zm5 1h-14v14h14v-14zm-6-1v-5h-14v14h5v-9h9z" />
    </Icon>
  );
}
