import { SceneConstant } from "@/app/constants/scene";
import { useAppSelector } from "@/app/hooks/common";
import { useEffect, useRef, useState } from "react";
import { TEditType } from "../modals/modal-edit-bubble/ModalEditBubble";
import EditArea, { IEditAreaRef, IImageState } from "../modals/modal-edit-bubble3/EditArea";

const DownloadSceneEdited3: React.FC = () => {
  const { cut } = useAppSelector((state) => state.preview3);
  const [editState, setEditState] = useState<IImageState>();
  const editAreaRef = useRef<IEditAreaRef>();
  const [selectedEditType] = useState<TEditType>("resize");
  const [undoStack, setUndoStack] = useState<IImageState[]>([]);
  const [redoStack, setRedoStack] = useState<IImageState[]>([]);

  useEffect(() => {
    if (!cut) return;
    const dataInit = cut?.images[cut?.imageIndex];

    setEditState({
      left: dataInit?.editConfig?.left || 0,
      top: dataInit?.editConfig?.top || 0,
      // width: dataInit?.imageWidth || SceneConstant.originalWidth,
      // height: dataInit?.imageHeight || SceneConstant.originalHeight,
      width: dataInit?.editConfig?.width || dataInit?.imageWidth || SceneConstant.originalWidth,
      height: dataInit?.editConfig?.height || dataInit?.imageHeight || SceneConstant.originalHeight,
      angle: dataInit?.editConfig?.angle || 0,
      originalImage: cut.images[cut.imageIndex]?.image,
      cropX: dataInit?.editConfig?.cropX || 0,
      cropY: dataInit?.editConfig?.cropY || 0,
      cropWidth:
        dataInit?.editConfig?.cropWidth || dataInit?.imageWidth || SceneConstant.originalWidth,
      cropHeight:
        dataInit?.editConfig?.cropHeight || dataInit?.imageHeight || SceneConstant.originalHeight,

      finishImage: cut.images[cut.imageIndex]?.image,
      frameWidth: dataInit?.editConfig?.frameWidth || dataInit?.imageWidth,
      frameHeight: dataInit?.editConfig?.frameHeight || dataInit?.imageHeight,
      scaleX: dataInit?.editConfig?.scaleX || 1,
      scaleY: dataInit?.editConfig?.scaleY || 1,
      imageEditUrl: dataInit?.editConfig?.image || dataInit?.image,
      image: dataInit?.editConfig?.image,
      isEdited: false,

      newConfig: {
        ...editState?.newConfig,
        cropX: 0,
        cropY: 0,
        cropWidth: dataInit?.editConfig?.cropWidth || dataInit?.imageWidth,
        cropHeight: dataInit?.editConfig?.cropHeight || dataInit?.imageHeight,
        scaleX: 1,
        scaleY: 1,
        topLeft: null,
        bottomRight: null,
      },
    });
  }, []);

  return (
    <div className="grid mb-20 mt-16 p-0 fixed top-0 left-[3000px] z-30 bg-white preview-scene-edited">
      {cut && editState && (
        <EditArea
          forwardedRef={editAreaRef}
          item={cut}
          undoStack={undoStack}
          redoStack={redoStack}
          selectedEditType={selectedEditType}
          editState={editState}
          setUndoStack={setUndoStack}
          setRedoStack={setRedoStack}
          setEditState={setEditState}
        />
      )}
    </div>
  );
};

export default DownloadSceneEdited3;
