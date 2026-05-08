import cn from "classnames";
import React from "react";

interface ColumnProps {
  title: string | React.ReactNode;
  titleLeft?: string | React.ReactNode;
  item: React.ReactNode;
  itemClassName?: string;
}

const GridColumn: React.FC<ColumnProps> = ({ title, titleLeft, item, itemClassName }) => {
  return (
    <>
      <div
        className={cn(
          "flex-1 flex items-center border-r border-[#171717]/30 text-center",
          titleLeft ? "px-4" : "justify-center p-4"
        )}
      >
        {titleLeft && (
          <div className="flex justify-center items-center border-r border-[#171717]/30 h-full p-4 pl-0 w-[100px]">
            {titleLeft}
          </div>
        )}
        <div className={cn(titleLeft ? "flex h-full p-4 w-full items-center justify-center" : "")}>
          {title}
        </div>
      </div>
      <div className={cn(titleLeft ? "flex-[3] p-4 flex" : "flex-[3] p-4 flex", itemClassName)}>
        {item}
      </div>
    </>
  );
};

interface FormGridProps {
  rows: React.ReactNode[];
  wrapperClassName?: string;
}

const FormGrid: React.FC<FormGridProps> & { Column: typeof GridColumn } = ({
  rows,
  wrapperClassName,
}) => {
  return (
    <div className={cn("border border-[#171717]/30", wrapperClassName)}>
      {rows.map((row, index) =>
        row ? (
          <div
            className={cn(
              "flex w-full border-b border-[#171717]/30",
              index === rows.length - 1 && "!border-b-0"
            )}
            key={index}
          >
            {row}
          </div>
        ) : null
      )}
    </div>
  );
};

FormGrid.Column = GridColumn;

export default FormGrid;
