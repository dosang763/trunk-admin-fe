import React, { useEffect } from "react";
import ModalUI from "../../bases/ModalUI";
import { Button } from "../../bases/Button";
import { EGpuType } from "@/app/API/AIGenImage3.type";

interface GenGPUModalProps {
  isOpen: boolean;
  selectedGpu?: string;
  onClose: () => void;
  onConfirm: (option: string) => void;
}

const GenGPUModal: React.FC<GenGPUModalProps> = ({ isOpen, selectedGpu, onClose, onConfirm }) => {
  const [option, setOption] = React.useState<string>(EGpuType.RTX_4090);

  useEffect(() => {
    if (selectedGpu) {
      setOption(selectedGpu);
    }
  }, [selectedGpu]);

  if (!isOpen) return null;

  return (
    <ModalUI
      title="GPU Select"
      isOpen={isOpen}
      onClose={onClose}
      className="w-[549px] h-[270px]"
      titleClass="text-center w-full"
    >
      <div className="bg-white p-4 rounded overflow-auto pt-10">
        {/* Content */}
        <div className="mb-10 flex  justify-center gap-4">
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="gpu_4090"
              name="export_option"
              checked={option === EGpuType.RTX_4090}
              onChange={() => setOption(EGpuType.RTX_4090)}
              className="w-4 h-4"
            />
            <label htmlFor="gpu_4090" className="font-bold">
              {"Gen 4090"}
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="gpu_5060_1x"
              name="export_option"
              checked={option === EGpuType.RTX_5060_1X}
              onChange={() => setOption(EGpuType.RTX_5060_1X)}
              className="w-4 h-4"
            />
            <label htmlFor="gpu_5060_1x" className="font-bold">
              {"Gen 5060 1X"}
            </label>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="gpu_5060_2x"
              name="export_option"
              checked={option === EGpuType.RTX_5060_2X}
              onChange={() => setOption(EGpuType.RTX_5060_2X)}
              className="w-4 h-4"
            />
            <label htmlFor="gpu_5060_2x" className="font-bold">
              {"Gen 5060 2X"}
            </label>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <Button
            className="btn btn-primary btn-md w-[124px]"
            onClick={() => {
              onConfirm(option);
              onClose();
            }}
          >
            Confirm
          </Button>
          <Button className="btn btn-secondary btn-md w-[124px]" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default GenGPUModal;
