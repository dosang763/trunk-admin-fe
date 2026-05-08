import { Tooltip, TooltipProps } from "flowbite-react";
import React, { PropsWithChildren, useEffect, useRef, useState } from "react";

interface TextWithTooltipProps extends Omit<TooltipProps, "content"> {
  text: React.ReactNode;
  tooltip?: React.ReactNode;
  tooltipPlacement?: TooltipProps["placement"];
  className?: string;
  maxLines?: number;
  classNameTooltip?: string;
}

const AppTextWithTooltip = ({
  text,
  tooltip,
  tooltipPlacement = "top",
  className = "",
  maxLines = 1,
  classNameTooltip,
  children,
  ...rest
}: PropsWithChildren<TextWithTooltipProps>) => {
  const [isOverflowed, setIsOverflowed] = useState(false);
  const textRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const checkOverflow = () => {
      if (textRef.current) {
        setIsOverflowed(textRef.current.scrollHeight > textRef.current.clientHeight);
      }
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [text]);

  return (
    <div className={`max-w-full ${className}`}>
      <Tooltip
        content={tooltip || text}
        placement={tooltipPlacement}
        style="dark"
        trigger={isOverflowed ? "hover" : "click"}
        className={`flex whitespace-pre-line wrap-anywhere max-w-60 px-3 py-2 text-sm font-semibold text-white text-left ${classNameTooltip}`}
        {...rest}
      >
        <div
          ref={textRef}
          className="overflow-hidden text-ellipsis"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: maxLines,
            WebkitBoxOrient: "vertical",
            textOverflow: "ellipsis",
            overflow: "hidden",
            overflowWrap: "anywhere",
            wordBreak: "break-all",
          }}
        >
          {children || text}
        </div>
      </Tooltip>
    </div>
  );
};

export default AppTextWithTooltip;
