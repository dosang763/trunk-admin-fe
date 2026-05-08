import React, { useRef, useState } from "react";
import { Character3 } from "../../API/AIChapterService3.type";
import { Character } from "../../API/CharacterService.type";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../hooks/common";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";
import SelectBox, { TOption } from "../bases/SelectBox";
import ModalChooseCharacterInCut from "./ModalChooseCharacterInCut";

interface AddCharacterInCutProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (characterName: string, gender: string, selectedCharacter: Character) => void;
  characterFlux: Character[];
  listCharacter: Character3[];
}

const listGender: TOption[] = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const AddCharacterInCutModal: React.FC<AddCharacterInCutProps> = ({
  isOpen,
  onClose,
  onSave,
  characterFlux,
  listCharacter,
}) => {
  const dispatch = useAppDispatch();

  const [characterName, setCharacterName] = useState("");
  const [gender, setGender] = useState("");
  const characterNameRef = useRef<HTMLTextAreaElement>(null);
  const [isChooseCharacterModalOpen, setIsChooseCharacterModalOpen] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!selectedCharacter) return;

    // Check if character ID already exists
    const isCharacterAlreadyChosen =
      selectedCharacter &&
      listCharacter.some((char) => Number(char.characterId) === selectedCharacter.id);
    if (isCharacterAlreadyChosen) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Character is already chosen.",
          type: "danger",
        })
      );
      return;
    }

    // Check if character name already exists
    const isNameExists = listCharacter.some(
      (char) => char.character.toLowerCase() === characterName.toLowerCase()
    );
    if (isNameExists) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Character Name already exists.",
          type: "danger",
        })
      );
      return;
    }

    onSave(characterName, gender, selectedCharacter);
    setCharacterName("");
    setGender("");
    setSelectedCharacter(null);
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

  const handleChooseCharacter = () => {
    if (!gender) {
      return;
    }

    setIsChooseCharacterModalOpen(true);
  };

  const handleCharacterSelect = (character: Character) => {
    setSelectedCharacter(character);
    setIsChooseCharacterModalOpen(false);
  };

  return (
    <>
      <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[679px] h-[435px]">
        <div className="flex flex-col items-center ">
          <div className="flex justify-between items-start w-[498px]">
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

              <p className="block text-[16px] font-bold mb-2 mt-[25px]">Gender</p>
              <SelectBox
                options={listGender}
                defaultValue={gender}
                onChange={handleGenderChange}
                customClassName="w-[240px] !border-[1px]"
                placeholder="Select Gender"
              />

              <Button
                className="btn btn-primary px-3 py-[10px] rounded-lg btn-md mt-[25px]"
                onClick={handleChooseCharacter}
                disabled={!gender}
              >
                Choose Character
              </Button>
            </div>
            {/* Show selected character avatar if exists */}
            {selectedCharacter && (
              <div>
                <img
                  src={selectedCharacter.avatar}
                  alt={selectedCharacter.name}
                  className="w-[90px] h-[90px] rounded-full"
                />
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mt-[25px]">
            <Button
              className="btn btn-primary px-4 py-2 rounded-lg w-[124px]"
              onClick={handleSave}
              disabled={!characterName || !gender || !selectedCharacter}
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

      {isChooseCharacterModalOpen && (
        <ModalChooseCharacterInCut
          isOpen={isChooseCharacterModalOpen}
          onClose={() => setIsChooseCharacterModalOpen(false)}
          onSelect={handleCharacterSelect}
          characters={characterFlux.filter((char) => char.gender === gender)}
          chapterId={0}
          indexCharacter={0}
          defaultSelectedCharacter={selectedCharacter || undefined}
        />
      )}
    </>
  );
};

export default AddCharacterInCutModal;
