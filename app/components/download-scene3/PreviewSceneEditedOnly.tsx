import { useAppSelector } from "@/app/hooks/common";
import classNames from "classnames";
import { useRef, useState } from "react";
import EditArea, { IEditAreaRef, IImageState } from "../modals/modal-edit-bubble3/EditArea";
import { TEditType } from "../modals/modal-edit-bubble3/ModalEditBubble";
import { SceneConstant } from "@/app/constants/scene";

interface PreviewSceneEditedOnlyProps {
  color: string;
}

const PreviewSceneEditedOnly: React.FC<PreviewSceneEditedOnlyProps> = ({ color = "#FFFFFF" }) => {
  const { listCut } = useAppSelector((state) => state.preview3);
  const editAreaRef = useRef<IEditAreaRef>();
  const [selectedEditType] = useState<TEditType>("resize");
  const [undoStack, setUndoStack] = useState<IImageState[]>([]);
  const [redoStack, setRedoStack] = useState<IImageState[]>([]);

  return (
    <>
      <div
        className="grid mb-20 mt-16 p-0 fixed top-[0] left-[4000px] -z-30 bg-white"
        id="preview-scene-edited-only"
      >
        <ul
          style={{
            listStyle: "none",
          }}
          className={classNames(
            "flex flex-col gap-48 py-48",
            color.toUpperCase() === "#FFFFFF" ? "bg-[#FFFFFF]" : "bg-[#000000]"
          )}
        >
          {listCut.map((cut) => {
            // const originalIndex = images.length - 1 - sortedIndex;
            // const isSelected = originalIndex === currentIndex;

            if (!cut.isPreview || !cut.id) return null;

            const dataInit = cut?.images[cut?.imageIndex];

            const editState: IImageState = {
              left: dataInit?.editConfig?.left || 0,
              top: dataInit?.editConfig?.top || 0,
              // width: dataInit?.imageWidth || SceneConstant.originalWidth,
              // height: dataInit?.imageHeight || SceneConstant.originalHeight,
              width:
                dataInit?.editConfig?.width || dataInit?.imageWidth || SceneConstant.originalWidth,
              height:
                dataInit?.editConfig?.height ||
                dataInit?.imageHeight ||
                SceneConstant.originalHeight,
              angle: dataInit?.editConfig?.angle || 0,
              originalImage: cut.images[cut.imageIndex]?.image,
              cropX: dataInit?.editConfig?.cropX || 0,
              cropY: dataInit?.editConfig?.cropY || 0,
              cropWidth:
                dataInit?.editConfig?.cropWidth ||
                dataInit?.imageWidth ||
                SceneConstant.originalWidth,
              cropHeight:
                dataInit?.editConfig?.cropHeight ||
                dataInit?.imageHeight ||
                SceneConstant.originalHeight,

              finishImage: cut.images[cut.imageIndex]?.image,
              frameWidth: dataInit?.editConfig?.frameWidth || dataInit?.imageWidth,
              frameHeight: dataInit?.editConfig?.frameHeight || dataInit?.imageHeight,
              scaleX: dataInit?.editConfig?.scaleX || 1,
              scaleY: dataInit?.editConfig?.scaleY || 1,
              imageEditUrl: dataInit?.editConfig?.image || dataInit?.image,
              image: dataInit?.editConfig?.image,
              isEdited: false,

              newConfig: {
                cropX: 0,
                cropY: 0,
                cropWidth: dataInit?.editConfig?.cropWidth || dataInit?.imageWidth,
                cropHeight: dataInit?.editConfig?.cropHeight || dataInit?.imageHeight,
                scaleX: 1,
                scaleY: 1,
                topLeft: null,
                bottomRight: null,
              },
            };

            return (
              <li
                key={cut.id}
                style={{
                  backgroundColor: color,
                  borderRadius: "4px",
                  cursor: "grab",
                }}
              >
                <div
                  className="flex bg-white"
                  style={{
                    width: "688px",
                    height: cut.images[cut.imageIndex]?.imageHeight,
                  }}
                >
                  <EditArea
                    forwardedRef={editAreaRef}
                    item={cut}
                    undoStack={undoStack}
                    redoStack={redoStack}
                    selectedEditType={selectedEditType}
                    editState={editState}
                    setUndoStack={setUndoStack}
                    setRedoStack={setRedoStack}
                    setEditState={() => {
                      console.log();
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
};

export default PreviewSceneEditedOnly;
