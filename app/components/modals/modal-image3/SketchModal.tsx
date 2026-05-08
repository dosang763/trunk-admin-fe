import { EAiFrameImageSizeType } from "@/app/constants/enumBE";
import classNames from "classnames";
import React, { useState } from "react";
import { Character3, SketchImage } from "../../../API/AIChapterService3.type";
import { Button } from "../../bases/Button";
import ModalUI from "../../bases/ModalUI";
import EditImageSketch from "./tab-skectch/EditImageSketch";
import ListSketch from "./tab-skectch/ListSketch";
import ModifySketch from "./tab-skectch/ModifySketch";
import NewSketch from "./tab-skectch/NewSketch";

interface SketchModalProps {
  isOpen: boolean;
  onClose: () => void;
  cutId: number;
  listSketchImage: SketchImage[];
  controlNetCannyIndex: number | null;
  listCharacter: Character3[];
  fetchListFrame: () => Promise<void>;
  sketchModalType: EAiFrameImageSizeType.CONTROLNET_CANNY | EAiFrameImageSizeType.CONTROLNET_DEPTH;
  setWidthHeight?: (width: number, height: number) => void;
}

const SketchModal: React.FC<SketchModalProps> = ({
  isOpen,
  onClose,
  cutId,
  listSketchImage,
  controlNetCannyIndex,
  listCharacter,
  fetchListFrame,
  sketchModalType,
  setWidthHeight,
}) => {
  const [activeTab, setActiveTab] = useState<"list" | "new" | "modify" | "edit">("list");

  if (!isOpen) return null;

  return (
    <ModalUI isOpen={isOpen} onClose={onClose} className="w-[1600px] max-h-[90vh] overflow-y-auto">
      {sketchModalType === EAiFrameImageSizeType.CONTROLNET_CANNY && (
        <div className="flex border-b">
          <Button
            className={classNames("px-4 py-2 font-normal", {
              "border-b-2 border-black font-bold": activeTab === "list",
            })}
            onClick={() => setActiveTab("list")}
          >
            List
          </Button>
          <Button
            className={classNames("px-4 py-2 font-normal", {
              "border-b-2 border-black font-bold": activeTab === "new",
            })}
            onClick={() => setActiveTab("new")}
          >
            New
          </Button>
          <Button
            className={classNames("px-4 py-2 font-normal", {
              "border-b-2 border-black font-bold": activeTab === "modify",
            })}
            onClick={() => setActiveTab("modify")}
          >
            Modify
          </Button>
          <Button
            className={classNames("px-4 py-2 font-normal", {
              "border-b-2 border-black font-bold": activeTab === "edit",
            })}
            onClick={() => setActiveTab("edit")}
          >
            Edit
          </Button>
        </div>
      )}

      <div className="mt-[20px] gap-[20px]">
        {activeTab === "list" && (
          <ListSketch
            onClose={onClose}
            listSketchImage={listSketchImage}
            cutId={cutId}
            controlNetCannyIndex={controlNetCannyIndex}
            fetchListFrame={fetchListFrame}
            sketchModalType={sketchModalType}
            setWidthHeight={setWidthHeight}
          />
        )}
        {activeTab === "new" && (
          <NewSketch
            onClose={onClose}
            cutId={cutId}
            listSketchImage={listSketchImage}
            sketchModalType={sketchModalType}
          />
        )}
        {activeTab === "modify" && (
          <ModifySketch
            isOpen={isOpen}
            onClose={onClose}
            cutId={cutId}
            listCharacter={listCharacter}
            fetchListFrame={fetchListFrame}
            listSketchImage={listSketchImage}
            sketchModalType={sketchModalType}
          />
        )}
        {activeTab === "edit" && (
          <EditImageSketch
            onClose={onClose}
            cutId={cutId}
            listSketchImage={listSketchImage}
            sketchModalType={sketchModalType}
          />
        )}
      </div>
    </ModalUI>
  );
};

export default SketchModal;
