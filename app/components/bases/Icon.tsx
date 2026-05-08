import React from "react";
import cn from "classnames";

export type IconProps = {
  children?: React.ReactNode;
  className?: string;
  viewBoxWidth?: number;
  viewBoxHeight?: number;
} & Partial<React.SVGProps<SVGSVGElement>>;

export default function Icon({
  children,
  className = "",
  viewBoxWidth = 24,
  viewBoxHeight = 24,
  ...props
}: IconProps): React.ReactElement {
  const hasWidth = /\bw-/.test(className);
  const hasHeight = /\bh-/.test(className);

  return (
    <svg
      className={cn(
        className,
        !hasWidth && "w-full",
        !hasHeight && "h-full",
        "select-none cursor-pointer"
      )}
      xmlns="http://www.w3.org/2000/svg"
      width={viewBoxWidth}
      height={viewBoxHeight}
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      {...props}
    >
      {children}
    </svg>
  );
}
