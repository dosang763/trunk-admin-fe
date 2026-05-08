import { Button } from "@/app/components/bases/Button";
import RedoIcon2 from "@/app/components/icons/RedoIcon2";
import UndoIcon2 from "@/app/components/icons/UndoIcon2";
import { roundToNearestEightAndValidate } from "@/app/utils/format";
import classNames from "classnames";
import React from "react";

interface FormFrameProps {
  width: number;
  height: number;
  onApply: (newHeight: number) => void;
  className?: string;
}

const FormFrame: React.FC<FormFrameProps> = ({ width, height, onApply, className }) => {
  const [frameHeight, setFrameHeight] = React.useState<string>(height.toString());
  const [undoStack, setUndoStack] = React.useState<number[]>([]);
  const [redoStack, setRedoStack] = React.useState<number[]>([]);
  const currentHeightRef = React.useRef(height);

// Function to push value into undo stack
  const pushToUndoStack = (value: number) => {
    setUndoStack((prev) => [...prev, value]);
  };

// Handler for changing height
  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "") {
      setFrameHeight("");
      return;
    }
    if (!/^\d+$/.test(value)) {
      return;
    }
    setFrameHeight(value);
  };

// Handler when height input is blurred
  const handleHeightBlur = () => {
    if (frameHeight === "") {
      setFrameHeight(currentHeightRef.current.toString());
      return;
    }

    const numValue = parseInt(frameHeight, 10);
    const roundedValue = roundToNearestEightAndValidate(numValue, 5000, 200); // Updated max to 5000
    const finalValue = roundedValue < 200 ? 200 : roundedValue;

// If the value differs from the current value
    if (finalValue !== currentHeightRef.current) {
pushToUndoStack(currentHeightRef.current); // Save old value into undo stack
currentHeightRef.current = finalValue; // Update current value
setRedoStack([]); // Clear redo stack when new changes occur
    }

    setFrameHeight(finalValue.toString());
  };

// Apply handler
  const handleApply = () => {
    if (frameHeight === "") return;

    const numValue = parseInt(frameHeight, 10);
    const roundedValue = roundToNearestEightAndValidate(numValue, 5000, 200); // Updated max to 5000
    const finalValue = roundedValue < 200 ? 200 : roundedValue;

    if (finalValue !== currentHeightRef.current) {
      pushToUndoStack(currentHeightRef.current);
      currentHeightRef.current = finalValue;
      setRedoStack([]);
    }

    onApply(finalValue);
  };

// Undo function
  const undo = () => {
    if (undoStack.length === 0) return;

    const lastValue = undoStack[undoStack.length - 1];
    const newUndoStack = undoStack.slice(0, -1);

// Push current value into redo stack
    setRedoStack((prev) => [...prev, currentHeightRef.current]);

// Update current value
    currentHeightRef.current = lastValue;
    setFrameHeight(lastValue.toString());
    setUndoStack(newUndoStack);

// Call onApply callback with the new value
    onApply(lastValue);
  };

// Redo function
  const redo = () => {
    if (redoStack.length === 0) return;

    const lastValue = redoStack[redoStack.length - 1];
    const newRedoStack = redoStack.slice(0, -1);

// Push current value into undo stack
    pushToUndoStack(currentHeightRef.current);

// Update current value
    currentHeightRef.current = lastValue;
    setFrameHeight(lastValue.toString());
    setRedoStack(newRedoStack);

// Call onApply callback with the new value
    onApply(lastValue);
  };

  return (
    <div className={classNames("flex flex-col gap-4", className)}>
      <div className="flex flex-warp gap-4 items-center">
        <label className="text-sm text-gray-600">Frame Size:</label>
        <div className="flex items-center gap-2">
          <span className="text-sm">
            W:
            <input
              type="text"
              value={width}
              disabled
              className={classNames(
                "ml-2 input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90 disabled:bg-gray-100"
              )}
            />
          </span>
          <span className="text-sm">
            H:
            <input
              type="text"
              value={frameHeight}
              onChange={handleHeightChange}
              onBlur={handleHeightBlur}
              className={classNames(
                "ml-2 input-md input-border w-[80px] !border-[1px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
              )}
            />
          </span>
        </div>
        <Button className="btn btn-primary px-2 py-[9px] text-sm rounded-lg" onClick={handleApply}>
          Apply
        </Button>
      </div>
      <div className="flex gap-1">
        <Button disabled={undoStack.length === 0} className="cursor-pointer" onClick={undo}>
          <UndoIcon2 />
        </Button>
        <Button disabled={redoStack.length === 0} className="cursor-pointer" onClick={redo}>
          <RedoIcon2 />
        </Button>
      </div>
    </div>
  );
};

export default FormFrame;
