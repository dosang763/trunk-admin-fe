import React from "react";

type Props = {
  title: string;
};

const DefaultHeader: React.FC<Props> = ({ title }) => {
  return (
    <div className="py-[28px] pl-8 border-b border-black/10 text-[28px] font-bold whitespace-nowrap">
      {title}
    </div>
  );
};

export default DefaultHeader;
