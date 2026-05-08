import React, { useRef, useState } from "react";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";
import SelectBox, { TOption } from "../bases/SelectBox";

interface AddCharacterProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (characterName: string, gender: string) => void;
}

const listGender: TOption[] = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const AddCharacterModal: React.FC<AddCharacterProps> = ({ isOpen, onClose, onSave }) => {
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

  const handleResizeHeight = () => {
    if (characterNameRef.current) {
      characterNameRef.current.style.height = "auto";
      characterNameRef.current.style.height = `${characterNameRef.current.scrollHeight}px`;
    }
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCharacterName(e.target.value);
    handleResizeHeight();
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

export default AddCharacterModal;
