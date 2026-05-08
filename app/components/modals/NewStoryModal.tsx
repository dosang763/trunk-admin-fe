import React, { useRef, useState } from "react";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";

interface NewStoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (title: string) => void;
}

const NewStoryModal: React.FC<NewStoryModalProps> = ({ isOpen, onClose, onSave }) => {
    const [title, setTitle] = useState("");
    const titleRef = useRef<HTMLTextAreaElement>(null);

    if (!isOpen) return null;

    const handleClose = () => {
        setTitle("");
        onClose();
    };
    const handleResizeHeight = () => {
        if (titleRef.current) {
            titleRef.current.style.height = "auto";
            titleRef.current.style.height = `${titleRef.current.scrollHeight}px`;
        }
    };
    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setTitle(e.target.value);
        handleResizeHeight();
    };
    return (
        <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[679px] h-[389px]">
            <div className="flex justify-center flex-col items-center">
                <div className="flex items-center gap-[10px] mt-[50px]">
                    <label className="block">Title:</label>

                    <textarea
                        rows={1}
                        ref={titleRef}
                        value={title}
                        className="w-[332px] border rounded-lg px-4 py-2 mb-2 outline-none overflow-hidden"
                        placeholder="Write a title"
                        onChange={handleInputChange}
                    />
                </div>

                <div className="flex mt-[70px] gap-[20px]">
                    <Button
                        className="btn btn-primary btn-md w-[124px]"
                        onClick={() => {
                            onSave(title);
                            setTitle("");
                        }}
                        disabled={!title}
                    >
                        Save
                    </Button>
                    <Button onClick={handleClose} className="btn btn-primary btn-md w-[124px]">
                        Cancel
                    </Button>
                </div>
            </div>
        </ModalUI>
    );
};

export default NewStoryModal;
