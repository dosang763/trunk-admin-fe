import React, { useEffect, useState } from "react";
import { Character } from "../../API/CharacterService.type";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";
import SelectBox from "../bases/SelectBox";
import CheckedSumIcon from "../icons/CheckedSumICon";
import RandomIcon from "../icons/RandomIcon";

interface ModalChooseCharacter3Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (character: Character, index: number) => void;
  characters: Character[];
  chapterId: number;
  defaultSelectedCharacter?: Character;
  indexCharacter: number;
  modelFilter: string;
}

const MODEL_OPTIONS = [
  { label: "All", value: "All" },
  { label: "SDXL", value: "sdxl" },
  { label: "Flux", value: "flux" },
] as const;

const ModalChooseCharacter3: React.FC<ModalChooseCharacter3Props> = ({
  isOpen,
  onClose,
  onSelect,
  characters,
  defaultSelectedCharacter,
  indexCharacter,
  modelFilter,
}) => {
  const [localSelectedCharacter, setLocalSelectedCharacter] = useState<Character | null>(null);
  const [isRandomSelected, setIsRandomSelected] = useState(false);
  const [modelFilterState, setModelFilterState] = useState<string>(modelFilter);
  const [selectedGender, setSelectedGender] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (defaultSelectedCharacter) {
        setLocalSelectedCharacter(defaultSelectedCharacter);
        setIsRandomSelected(false);
        setSelectedGender(defaultSelectedCharacter.gender || null);
      } else {
        setLocalSelectedCharacter(null);
        setIsRandomSelected(true);
        setSelectedGender(null);
      }
      setModelFilterState(modelFilter); // Set modelFilterState when modal opens
    }
  }, [isOpen, defaultSelectedCharacter, modelFilter]);

  const handleSelect = (char: Character | null) => {
    setLocalSelectedCharacter(char);
    setIsRandomSelected(char === null);
  };
  const handleDone = () => {
    let selectedCharacter: Character;

    if (isRandomSelected) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      selectedCharacter = characters[randomIndex];
    } else if (localSelectedCharacter) {
      selectedCharacter = localSelectedCharacter;
    } else {
      return;
    }

    onSelect(selectedCharacter, indexCharacter);
    onClose();
  };

  const handleFilterChange = (value: string | number) => {
    setModelFilterState(value as string);
  };

  const filteredCharacters = characters.filter((char) => {
    const matchesModel = modelFilterState === "All" || char.type === modelFilterState;
    const matchesGender = !selectedGender || char.gender === selectedGender;
    return matchesModel && matchesGender;
  });

  return (
    <ModalUI isOpen={isOpen} onClose={onClose} className="w-[1220px] max-h-[90vh]">
      <div>
        <h2 className="text-2xl font-bold mb-4">Choose Characters</h2>

        <SelectBox
          options={MODEL_OPTIONS.map((opt) => ({
            label: opt.label,
            value: opt.value,
          }))}
          defaultValue={modelFilterState}
          onChange={handleFilterChange}
          customClassName="text-[14px] !w-[150px] !border-[1px] mb-4"
        />

        <div className="flex flex-wrap gap-x-[40px] gap-y-[20px] mb-6 max-h-[432px] overflow-y-auto">
          <div className="text-center cursor-pointer w-[190px]" onClick={() => handleSelect(null)}>
            <div>
              <RandomIcon />
            </div>
            <div className="flex justify-center gap-[6px] mt-[10px]">
              <p>Random</p>
              {isRandomSelected && <CheckedSumIcon />}
            </div>
          </div>
          {filteredCharacters.map((char) => (
            <div
              key={char.id}
              className="text-center cursor-pointer w-[190px]"
              onClick={() => handleSelect(char)}
            >
              {char.avatar === "" ? (
                <div className="flex justify-center items-center w-[164px] h-[172px] rounded-full mx-auto">
                  <RandomIcon />
                </div>
              ) : (
                <img
                  src={char.avatar}
                  alt={char.name}
                  className={`rounded-full mb-2 mx-auto w-[164px] h-[172px] ${
                    localSelectedCharacter?.id === char.id
                      ? "border-4 border-black rounded-full"
                      : ""
                  }`}
                />
              )}
              <div className="flex justify-center gap-[6px] mt-[10px]">
                <p>{char.name}</p>
                {localSelectedCharacter?.id === char.id && (
                  <div className="flex items-center gap-[6px]">
                    <CheckedSumIcon />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-center">
          <Button
            className="btn btn-primary px-3 py-[10px] rounded-lg h-[40px]"
            onClick={handleDone}
          >
            Done
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default ModalChooseCharacter3;
