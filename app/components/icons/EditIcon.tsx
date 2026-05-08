import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
} & Partial<React.SVGProps<SVGSVGElement>>;

export default function EditIcon({ className, ...props }: Props): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={18} viewBoxHeight={18} {...props}>
      <g opacity="0.3">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M13.2062 1.66675C13.4273 1.66671 13.6394 1.75456 13.7957 1.91095L16.8394 4.956C17.1647 5.2814 17.1647 5.80884 16.8394 6.13425L8.22159 14.7559C8.0653 14.9122 7.85328 15.0001 7.63221 15.0001H4.58337C4.12314 15.0001 3.75004 14.627 3.75004 14.1667V11.1334C3.75004 10.9125 3.8377 10.7007 3.99377 10.5445L12.6167 1.91118C12.773 1.75472 12.985 1.66679 13.2062 1.66675ZM13.2066 3.67908L5.41671 11.4783V13.3334H7.28692L15.0718 5.54512L13.2066 3.67908ZM2.08337 17.5001C2.08337 17.0398 2.45647 16.6667 2.91671 16.6667H17.9167C18.3769 16.6667 18.75 17.0398 18.75 17.5001C18.75 17.9603 18.3769 18.3334 17.9167 18.3334H2.91671C2.45647 18.3334 2.08337 17.9603 2.08337 17.5001Z"
          fill="#171717"
        />
      </g>
    </Icon>
  );
}
