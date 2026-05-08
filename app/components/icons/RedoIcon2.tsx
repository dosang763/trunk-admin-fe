import React from "react";
import Icon from "../bases/Icon";

type Props = {
  className?: string;
} & Partial<React.SVGProps<SVGSVGElement>>;

export default function RedoIcon2({ className, ...props }: Props): React.ReactElement {
  return (
    <Icon className={className} viewBoxWidth={33} viewBoxHeight={21} {...props}>
      <rect width="33" height="21" rx="4" transform="matrix(-1 0 0 1 33 0)" fill="black" />
      <path
        d="M16 4C17.0508 3.99888 18.0914 4.20527 19.0622 4.60735C20.0329 5.00942 20.9148 5.59926 21.657 6.343L24 4V10H18L20.243 7.757C19.6746 7.18888 18.9979 6.74073 18.2529 6.43916C17.508 6.13759 16.7101 5.98874 15.9066 6.00144C15.103 6.01415 14.3102 6.18814 13.5752 6.51311C12.8402 6.83808 12.1779 7.3074 11.6278 7.8932C11.0776 8.47901 10.6508 9.16937 10.3725 9.92331C10.0943 10.6773 9.97031 11.4794 10.008 12.2822C10.0457 13.0849 10.2443 13.8719 10.592 14.5965C10.9397 15.321 11.4294 15.9683 12.032 16.5L10.709 18C9.4903 16.9252 8.62779 15.5048 8.23624 13.9277C7.84468 12.3507 7.94265 10.6918 8.5171 9.17181C9.09155 7.65181 10.1152 6.34278 11.452 5.4189C12.7887 4.49503 14.3751 4.00011 16 4Z"
        fill="white"
      />
    </Icon>
  );
}
