import { IEffect3, IText3 } from "@/app/API/AIChapterService3.type";
import { SceneConstant } from "@/app/constants/scene";
import classNames from "classnames";
import * as fabric from "fabric";
import React, { HTMLAttributes, useImperativeHandle, useRef, memo } from "react";
import isEqual from "lodash/isEqual";
import Bubbles, { BubbleDetail } from "./Bubbles3";
import { IImageState } from "./EditArea";
import { useBubbleManagement } from "./forms/hooks/useBubbleManagement";
import { useFabricCanvas } from "./forms/hooks/useFabricCanvas";
import { useTextItemManagement } from "./forms/hooks/useTextItemManagement";
import { TypeTabEditModal } from "./ModalEditBubble";

export interface SceneRef {
  listBubble: BubbleDetail[];
  fabricCanvasRef: React.MutableRefObject<fabric.Canvas | null>;
  stopEditing?: () => void;
  completedEditing?: () => void;
  updateParent: () => void;
  deleteText: (idx: number) => void;
  exportBubbleAsImage: () => Promise<string | undefined>;
}

interface SceneProps extends HTMLAttributes<HTMLDivElement> {
  forwardedRef?: React.RefObject<SceneRef | undefined>;
  isOpen: boolean;
  imageUrl: string;
  bubbles: BubbleDetail[];
  listItem: (IEffect3 | IText3)[];
  scale?: number;
  classScene?: string;
  selectedItemIndex?: number;
  selectedTab: TypeTabEditModal;
  setSelectedIndex?: React.Dispatch<React.SetStateAction<number | undefined>>;
  handleDeleteItem?: (idx: number) => void;
  handleChangeItem?: (b: Partial<IText3>) => void;
  setSelectedItemIndex?: React.Dispatch<React.SetStateAction<number | undefined>>;
  setSelectedTab?: React.Dispatch<React.SetStateAction<TypeTabEditModal>>;
  editState: IImageState;
  setEditState: React.Dispatch<React.SetStateAction<IImageState | undefined>>;
  setPositionListForm: React.Dispatch<
    React.SetStateAction<
      {
        x: number;
        y: number;
        zIndex: number;
      }[]
    >
  >;

  width?: number;
  height?: number;
  imageHeight?: number;
  imageWidth?: number;
  isExporting: boolean;
}

const EditableScene = ({
  forwardedRef,
  isOpen,
  bubbles,
  listItem,
  scale = 1,
  width = SceneConstant.originalWidth,
  height = SceneConstant.originalHeight,
  classScene,
  selectedItemIndex,
  selectedTab,
  setSelectedIndex,
  handleDeleteItem,
  handleChangeItem,
  setSelectedItemIndex,
  setSelectedTab,
  imageHeight,
  editState,
  imageWidth,
  setPositionListForm,
}: SceneProps) => {
  const scaleWidth = width * scale;
  const scaleHeight = height * scale;
  const widthScene = (imageWidth ?? SceneConstant.originalWidth) * scale;
  const heightScene = (imageHeight ?? SceneConstant.originalHeight) * scale;

  const parentRef = useRef<HTMLDivElement>(null);

  const { layerImageRef, fabricCanvasRef } = useFabricCanvas(scaleWidth, scaleHeight);
  const { bubblesRef, updateParent, exportBubbleAsImage } = useBubbleManagement(bubbles, parentRef);
  const { stopEditing, deleteText } = useTextItemManagement(
    fabricCanvasRef,
    listItem,
    editState,
    scale,
    scaleWidth,
    setPositionListForm,
    selectedItemIndex,
    selectedTab,
    handleDeleteItem,
    handleChangeItem,
    setSelectedItemIndex,
    setSelectedTab
  );

  // Expose methods via ref
  useImperativeHandle(forwardedRef, () => ({
    listBubble: bubblesRef.current,
    updateParent,
    stopEditing,
    fabricCanvasRef,
    deleteText,
    exportBubbleAsImage,
  }));

  return (
    <div className="overflow-hidden">
      <div
        id="panel"
        className={classNames(classScene, "relative select-none")}
        ref={parentRef}
        style={{ width: scaleWidth, height: heightScene }}
      >
        <div
          className={classNames("absolute left-0 right-0 z-10 select-none")}
          style={
            {
              width: scaleWidth,
              height: heightScene,
              WebkitUserDrag: "none",
            } as React.CSSProperties
          }
        >
          <canvas
            ref={layerImageRef}
            style={
              {
                width: `${widthScene}px`,
                height: `${heightScene}px`,
                WebkitUserDrag: "none",
              } as React.CSSProperties
            }
          />
        </div>
        <Bubbles
          isOpen={isOpen}
          parentRef={parentRef}
          bubblesForm={bubbles}
          isEditing={true}
          scale={scale}
          width={scaleWidth}
          height={heightScene}
          bubblesRef={bubblesRef}
          setSelectedIndex={setSelectedIndex}
          fabricCanvasRef={fabricCanvasRef}
          selectedTab={selectedTab}
        />
      </div>
    </div>
  );
};

EditableScene.displayName = "EditableScene";

// Memoize component
const areEqual = (prevProps: SceneProps, nextProps: SceneProps) => {
  if (!isEqual(prevProps.listItem, nextProps.listItem)) return false;
  if (!isEqual(prevProps.bubbles, nextProps.bubbles)) return false;

  return (
    prevProps.isOpen === nextProps.isOpen &&
    prevProps.scale === nextProps.scale &&
    prevProps.width === nextProps.width &&
    prevProps.height === nextProps.height &&
    prevProps.classScene === nextProps.classScene &&
    prevProps.selectedItemIndex === nextProps.selectedItemIndex &&
    prevProps.selectedTab === nextProps.selectedTab &&
    prevProps.imageHeight === nextProps.imageHeight &&
    prevProps.imageWidth === nextProps.imageWidth &&
    prevProps.isExporting === nextProps.isExporting
  );
};

export default memo(EditableScene, areEqual);
