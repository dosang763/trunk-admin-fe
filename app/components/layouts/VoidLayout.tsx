import React from "react";
import cn from "classnames";

type Props = React.BaseHTMLAttributes<HTMLDivElement> & {
  headerNode?: React.ReactNode;
  footerNode?: React.ReactNode;
};

export function VoidLayout({ children }: Props): React.ReactElement {
  return (
    <div
      className={cn(
        "relative mx-auto w-full min-h-screen",
        "flex flex-col justify-start items-stretch",
        "font-primary text-slate-700",
        "bg-gradient-to-br from-slate-700 to-slate-900",
      )}
    >
      <main
        className={cn(
          "relative grow py-0 pb-4 w-full",
          "flex flex-col flex-nowrap justify-start items-stretch",
        )}
      >
        {children}
      </main>
    </div>
  );
}
