import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import ModalUI from "@/app/components/bases/ModalUI";
import React, { useEffect } from "react";
interface AddSampleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (value: string) => void;
  isLoading: boolean;
}

const AddSampleModal: React.FC<AddSampleModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
}) => {
  const [samplePrompt, setSamplePrompt] = React.useState<string>("");
  useEffect(() => {
    if (isOpen) {
      setSamplePrompt("");
    }
  }, [isOpen]);
  return (
    <ModalUI isOpen={isOpen} onClose={onClose} className="w-[393px]" title="Add prompt">
      <div className="w-full flex flex-col mb-6">
        <label className="text-[14px] mb-2" htmlFor="input-sample-prompt">
          Sample prompt
        </label>
        <Input
          type="text"
          name="input-sample-prompt"
          value={samplePrompt}
          className="w-full border rounded-lg px-4 py-2"
          placeholder="Input sample prompt"
          onChange={(e) => setSamplePrompt(e.target.value)}
        />
      </div>
      <div className="flex justify-center gap-4">
        <Button
          className="btn btn-primary btn-md w-[124px]"
          onClick={() => onConfirm(samplePrompt)}
          disabled={!samplePrompt.trim() || isLoading}
        >
          Add Prompt
        </Button>
        <Button className="btn btn-primary btn-md w-[124px]" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </ModalUI>
  );
};

export default AddSampleModal;
