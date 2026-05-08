import cn from "classnames";
import React, { useCallback, useState } from "react";

export const INPUT_LEVELS = ["sm", "md", "lg", "xl"] as const;
export type TInputLevel = (typeof INPUT_LEVELS)[number];

interface Props {
  onEnter?: () => void;
}

export const Input = React.forwardRef<
  HTMLInputElement,
  Props & React.InputHTMLAttributes<HTMLInputElement>
>(({ className, onEnter, ...props }, ref) => {
  const [isFocusInput, setIsFocusInput] = useState<boolean>(false);

  const handleOnEnter: React.KeyboardEventHandler<HTMLInputElement> = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      onEnter && event.key === "Enter" && onEnter();
    },
    [onEnter]
  );

  return (
    <input
      ref={ref}
      onKeyDown={handleOnEnter}
      className={cn("font-input outline-none text-[#171717]/90", className, {
        "has-value": props.value !== "" || isFocusInput,
      })}
      onFocus={() => setIsFocusInput(true)}
      onBlur={() => setIsFocusInput(false)}
      {...props}
      required={props.required}
    />
  );
});

Input.displayName = "Input";
