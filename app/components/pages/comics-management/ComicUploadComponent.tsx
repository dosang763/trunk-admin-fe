import React from "react";
import ComicUpload from "./ComicsUpload";

const ComicUploadComponent = () => {
  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Comics Managements {">"} Upload
      </div>
      <ComicUpload />
    </div>
  );
};

export default ComicUploadComponent;
