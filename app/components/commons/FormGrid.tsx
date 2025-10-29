import cn from "classnames";
import React from "react";

interface ColumnProps {
  title: string | React.ReactNode;
  item: React.ReactNode;
  itemClassName?: string;
}

const GridColumn: React.FC<ColumnProps> = ({ title, item, itemClassName }) => {
  return (
    <>
      <div className="flex-1 flex justify-center items-center border-r border-[#171717]/30 p-4 text-center">
        <div>{title}</div>
      </div>
      <div className={cn("flex-[3] p-4", itemClassName)}>{item}</div>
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
      {rows.map((row, index) => (
        <div
          className={cn(
            "flex w-full border-b border-[#171717]/30",
            index === rows.length - 1 && "!border-b-0"
          )}
          key={index}
        >
          {row}
        </div>
      ))}
    </div>
  );
};

FormGrid.Column = GridColumn;

export default FormGrid;
