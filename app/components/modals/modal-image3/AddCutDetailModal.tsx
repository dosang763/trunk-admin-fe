import { EAiCutChapter3Type } from "@/app/API/AIChapterService3.type";
import React from "react";
import ModalUI from "../../bases/ModalUI";
import { Button } from "../../bases/Button";

interface AddCutDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  handleAddCut: (type: EAiCutChapter3Type, order: number) => void;
  sceneId: number;
  fetchListFrame: () => void;
  order: number;
  scrollRef: React.RefObject<HTMLDivElement>;
}

const AddCutDetailModal: React.FC<AddCutDetailModalProps> = ({
  isOpen,
  onClose,
  handleAddCut,
  order,
}) => {
  const [cutType, setCutType] = React.useState<EAiCutChapter3Type>(EAiCutChapter3Type.NORMAL);

  const handleConfirm = async () => {
    // Add the new cut with the specified type and order
    await handleAddCut(cutType, order + 1);

    onClose();
  };

  if (!isOpen) return null;

  const handleClose = () => {
    onClose();
  };
  return (
    <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[679px] h-[389px]">
      <div className="flex justify-center flex-col items-center">
        <div className="flex items-center gap-10 mt-[50px]">
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="normal"
              name="export_option"
              checked={cutType === EAiCutChapter3Type.NORMAL}
              onChange={() => setCutType(EAiCutChapter3Type.NORMAL)}
              className="w-4 h-4"
            />
            <label htmlFor="normal" className="font-bold">
              {"Normal"}
            </label>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="inpaint"
              name="export_option"
              checked={cutType === EAiCutChapter3Type.INPAINT}
              onChange={() => setCutType(EAiCutChapter3Type.INPAINT)}
              className="w-4 h-4"
            />
            <label htmlFor="inpaint" className="font-bold">
              {"Inpaint"}
            </label>
          </div>
        </div>
        <p className="text-center font-semibold mt-[30px]">Please select type of Cut.</p>
        <div className="flex mt-[39px] gap-[20px]">
          <Button
            className="btn btn-primary px-4 py-2 rounded-lg w-[124px]"
            onClick={handleConfirm}
            disabled={!cutType}
          >
            Save
          </Button>
          <Button className="btn btn-secondary px-4 py-2 rounded-lg w-[124px]" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default AddCutDetailModal;
