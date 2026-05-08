import React, { useRef, useState } from "react";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";

interface AddChapterProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (title: string, chapter: number) => void;
}

const AddChapterModal: React.FC<AddChapterProps> = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState("");
  const [chapter, setChapter] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const chapRef = useRef<HTMLTextAreaElement>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setChapter("");
    setTitle("");
    onClose();
  };
  const handleResizeTextarea = (textareaRef: React.RefObject<HTMLTextAreaElement>) => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTitle(e.target.value);
    handleResizeTextarea(inputRef);
  };

  const handleChapNumberChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setChapter(value);
    }
    handleResizeTextarea(chapRef);
  };

  return (
    <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[679px] h-[389px]">
      <div className="flex justify-center flex-col items-center">
        <div className="flex items-center gap-[10px] mt-[50px]">
          <label className="w-[125px] flex justify-end">Chapter Number:</label>

          <textarea
            rows={1}
            ref={chapRef}
            value={chapter}
            className="w-[332px] border rounded-lg px-4 py-2 mb-2 outline-none overflow-hidden"
            placeholder="Write Chapter Number"
            onChange={handleChapNumberChange}
          />
        </div>

        <div className="flex items-center gap-[10px] mt-[10px]">
          <label className=" w-[125px] flex justify-end">Chapter Name:</label>

          <textarea
            rows={1}
            ref={inputRef}
            value={title}
            className="w-[332px] border rounded-lg px-4 py-2 mb-2 outline-none overflow-hidden"
            placeholder="Write Chapter Name"
            onChange={handleInputChange}
          />
        </div>

        <div className="flex mt-[70px] gap-[20px]">
          <Button
            className="btn btn-primary btn-md w-[124px]"
            onClick={() => {
              onSave(title, Number(chapter));
              setTitle("");
              setChapter("");
            }}
            disabled={!title || !chapter}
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

export default AddChapterModal;
