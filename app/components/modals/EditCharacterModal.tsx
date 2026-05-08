import React, { useEffect, useRef, useState } from "react";
import ModalUI from "../bases/ModalUI";
import { Button } from "../bases/Button";
import SelectBox from "../bases/SelectBox";

interface EditCharacterModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (name: string, gender: string) => void;
    characterName: string;
    characterGender: string;
}

const EditCharacterModal: React.FC<EditCharacterModalProps> = ({
    isOpen,
    onClose,
    onSave,
    characterName,
    characterGender,
}) => {
    const [name, setName] = useState(characterName);
    const [gender, setGender] = useState(characterGender);
    const [isGenderChanged, setIsGenderChanged] = useState(false);
    const nameCharacterRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (isOpen) {
            setName(characterName);
            setGender(characterGender);
            setIsGenderChanged(false);
        }
    }, [isOpen, characterName, characterGender]);

    const handleResizeHeight = (ref: React.RefObject<HTMLTextAreaElement>) => {
        if (ref.current) {
            ref.current.style.height = "auto";
            ref.current.style.height = `${ref.current.scrollHeight}px`;
        }
    };

    const handleSave = () => {
        onSave(name, isGenderChanged ? gender : characterGender);
        onClose();
    };

    const handleClose = () => {
        setName(characterName);
        setGender(characterGender);
        setIsGenderChanged(false);
        onClose();
    };

    return (
        <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[679px] h-[389px]">
            <div>
                <div>
                    <p className="font-bold">Character Name</p>
                    <textarea
                        ref={nameCharacterRef}
                        rows={1}
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            handleResizeHeight(nameCharacterRef);
                        }}
                        className="w-[322px] border rounded-lg px-4 py-2 outline-none overflow-hidden"
                    />
                </div>
                <div>
                    <p className="font-bold">Gender</p>
                    <SelectBox
                        defaultValue={gender}
                        onChange={(value: string | number) => {
                            const newGender = String(value);
                            setGender(newGender);
                            setIsGenderChanged(newGender !== characterGender);
                        }}
                        options={[
                            { value: "male", label: "Male" },
                            { value: "female", label: "Female" },
                        ]}
                        customClassName="!w-[240px] !border-[1px]"
                    ></SelectBox>
                </div>
                <div className="flex justify-center gap-[10px] mt-4">
                    <Button
                        className="btn btn-primary px-4 py-2 rounded-lg w-[124px]"
                        onClick={handleSave}
                        disabled={name === characterName && !isGenderChanged}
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

export default EditCharacterModal;
