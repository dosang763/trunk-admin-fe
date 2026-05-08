import React from "react";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";

interface CancelTrainingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const CancelTrainingModal: React.FC<CancelTrainingModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  return (
    <ModalUI isOpen={isOpen} onClose={onClose} className="w-[393px] h-[200px]">
      <div className="flex justify-center flex-col items-center">
        <p className="text-center mb-[30px]">Do you want to cancel Training Waiting?</p>
        <div className="flex justify-center gap-4">
          <Button className="btn btn-primary btn-md w-[124px]" onClick={onConfirm}>
            Confirm
          </Button>
          <Button className="btn btn-primary btn-md w-[124px]" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default CancelTrainingModal;
