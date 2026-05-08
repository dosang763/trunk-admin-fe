import { Cut } from "@/app/API/AIChapterService3.type";
import { useState } from "react";
import { CutInfoBox } from "./CutInfoBox";
import InformationCircleIcon from "./icons/InformationCircleIcon";

interface PreviewItemProps {
  item: Cut;
  bgColor: string;
  onToggleHeaderFooter: () => void;
  handleSaveOneCut: (cut: Cut) => Promise<void>;
}

export const PreviewItem = ({
  item,
  bgColor,
  onToggleHeaderFooter,
  handleSaveOneCut,
}: PreviewItemProps) => {
  const [visibleInfoBox, setVisibleInfoBox] = useState(false);
  const [editedInfo, setEditedInfo] = useState(item.info);

  const onSaveCut = (textInfo: string) => {
    handleSaveOneCut({ ...item, info: textInfo });
  };

  if (!item.isPreview || !item.id || !item.images[item.imageIndex]?.image) return null;

  const imageUrl =
    item.images[item.imageIndex]?.finishedImage || item.images[item.imageIndex]?.image;

  return (
    <li
      key={item.id.toString()}
      style={{
        backgroundColor: bgColor,
        borderRadius: "4px",
        margin: "auto",
      }}
      onClick={onToggleHeaderFooter}
      className="w-full text-center px-1"
    >
      <div className="flex flex-col gap-2">
        <div className="ml-auto relative flex">
          <button onClick={() => setVisibleInfoBox(true)}>
            <InformationCircleIcon className="w-6 h-6 text-gray-500 hover:text-blue-500 cursor-pointer" />
          </button>

          {visibleInfoBox && (
            <CutInfoBox
              cutId={item.id}
              info={editedInfo}
              onClose={() => setVisibleInfoBox(false)}
              onSave={(info) => {
                onSaveCut(info);
                setEditedInfo(info);
                setVisibleInfoBox(false);
              }}
            />
          )}
        </div>

        <div>
          <img
            src={imageUrl}
            alt=""
            style={{
              maxWidth: "100%",
              userSelect: "none",
            }}
          />
        </div>
      </div>
    </li>
  );
};
