import { Button } from "@/app/components/bases/Button";
import ModalUI from "@/app/components/bases/ModalUI";
import { resizeTextareaByContent } from "@/app/utils/utils";
import React, { useRef, useState } from "react";

interface NewCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (characterName: string) => void;
}

const ModalNewStorySyntheticData: React.FC<NewCharacterModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [storyName, setStoryName] = useState("");
  const storyNameRef = useRef<HTMLTextAreaElement>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(storyName);
    setStoryName("");
  };

  const handleClose = () => {
    setStoryName("");
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setStoryName(e.target.value);
    if (storyNameRef.current) {
      resizeTextareaByContent(storyNameRef.current);
    }
  };

  return (
    <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[550px]">
      <div className="flex flex-col justify-center items-center m-auto">
        <div className="w-[322px]">
          <label htmlFor="storyName" className="block text-[16px] font-bold  mb-2">
            Story Name:
          </label>
          <textarea
            id="storyName"
            rows={1}
            ref={storyNameRef}
            value={storyName}
            onChange={handleInputChange}
            placeholder="Name"
            className="w-[322px] border rounded-lg px-4 py-2 outline-none overflow-hidden"
          />
        </div>

        <div className="flex gap-4 mt-4">
          <Button
            className="btn btn-primary px-4 py-2 rounded-lg w-[124px]"
            onClick={handleSave}
            disabled={!storyName}
          >
            Save
          </Button>
          <Button
            className="btn btn-secondary px-4 py-2 rounded-lg w-[124px]"
            onClick={handleClose}
          >
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default ModalNewStorySyntheticData;
