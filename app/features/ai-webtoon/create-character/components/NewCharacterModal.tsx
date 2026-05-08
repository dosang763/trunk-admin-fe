import { Button } from "@/app/components/bases/Button";
import ModalUI from "@/app/components/bases/ModalUI";
import SelectBox, { TOption } from "@/app/components/bases/SelectBox";
import { resizeTextareaByContent } from "@/app/utils/utils";
import React, { useRef, useState } from "react";

interface NewCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (characterName: string, gender: string) => void;
}

const listGender: TOption[] = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const NewCharacterModal: React.FC<NewCharacterModalProps> = ({ isOpen, onClose, onSave }) => {
  const [characterName, setCharacterName] = useState("");
  const [gender, setGender] = useState("");
  const characterNameRef = useRef<HTMLTextAreaElement>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(characterName, gender);
    setCharacterName("");
    setGender("");
  };

  const handleClose = () => {
    setCharacterName("");
    setGender("");
    onClose();
  };

  const handleGenderChange = (value: string | number) => {
    setGender(value as string);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCharacterName(e.target.value);
    if (characterNameRef.current) {
      resizeTextareaByContent(characterNameRef.current);
    }
  };

  return (
    <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[679px] h-[389px]">
      <div className="flex flex-col justify-center items-center m-auto">
        {/* Character Name Input */}
        <div className="w-[322px]">
          <label className="block text-[16px] font-bold  mb-2">Character Name</label>
          <textarea
            rows={1}
            ref={characterNameRef}
            value={characterName}
            onChange={handleInputChange}
            placeholder="Name"
            className="w-[322px] border rounded-lg px-4 py-2 outline-none overflow-hidden"
          />
        </div>

        {/* Gender Dropdown */}
        <div className="w-[322px] mt-[25px] mb-[52px]">
          <label className="block text-[16px] font-bold mb-2">Gender</label>
          <SelectBox
            options={listGender}
            defaultValue={gender}
            onChange={handleGenderChange} // Correct usage
            customClassName="w-[240px] !border-[1px]"
            placeholder="Select Gender"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button
            className="btn btn-primary px-4 py-2 rounded-lg w-[124px]"
            onClick={handleSave}
            disabled={!characterName || !gender}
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

export default NewCharacterModal;
