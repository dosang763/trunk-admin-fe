import React, { useRef } from "react";
import { Button } from "../../bases/Button";
import ModalUI from "../../bases/ModalUI";

interface AddSceneDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sceneName: string) => void;
}

const AddSceneDetailModal: React.FC<AddSceneDetailModalProps> = ({ isOpen, onClose, onSave }) => {
  const [sceneName, setSceneName] = React.useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  if (!isOpen) return null;

  const handleResizeTextarea = (textareaRef: React.RefObject<HTMLTextAreaElement>) => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleSave = () => {
    onSave(sceneName);
    setSceneName("");
    onClose();
  };

  const handleClose = () => {
    setSceneName("");
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSceneName(e.target.value);
    handleResizeTextarea(inputRef);
  };

  return (
    <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[679px] h-[389px]">
      <div className="flex justify-center flex-col items-center">
        <div className="flex items-center gap-[10px] mt-[50px]">
          <label>Scene Name:</label>
          <textarea
            rows={1}
            ref={inputRef}
            value={sceneName}
            className="w-[332px] border rounded-lg px-4 py-2 mb-2 outline-none overflow-hidden"
            placeholder="Write Scene Name"
            onChange={handleInputChange}
          />
        </div>

        <div className="flex mt-[70px] gap-[20px]">
          <Button
            className="btn btn-primary px-4 py-2 rounded-lg w-[124px]"
            onClick={() => {
              handleSave();
              setSceneName("");
            }}
            disabled={!sceneName}
          >
            Save
          </Button>
          <Button className="btn btn-secondary px-4 py-2 rounded-lg w-[124px]" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default AddSceneDetailModal;
