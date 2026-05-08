import FolderIcon from "../icons/FolderIcon";

export const NoData = () => {
  return (
    <div className="flex flex-col justify-center items-center min-h-[30vh]">
      <FolderIcon className="w-[129px]" />
      <div className="mt-3 text-[#171717]/30 text-sm font-normal">{"No Data"}</div>
    </div>
  );
};
