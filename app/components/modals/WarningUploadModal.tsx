import React, { useCallback } from "react";
import Modal from "../bases/Modal";

export interface IWarningUploadModalProps {
  container: HTMLElement;
  propsState: {
    setIsDirty: (isDirty: boolean) => void;
  };
}

function WarningUploadModal({ container, propsState: { setIsDirty } }: IWarningUploadModalProps) {
  const handleCloseHandle = useCallback(() => {
    setIsDirty(false);
  }, [setIsDirty]);

  return (
    <Modal container={container} onCloseHandler={handleCloseHandle} className="w-[435px] !p-14">
      <div className="w-full">
        <div className="text-[25px] font-semibold dark:text-white text-center">Upload Error</div>
        <div className="mt-9 text-base w-full">
          Your image could not be uploaded. Images should be less than or equal to 10 MB and saved
          as PNG, JPG files
        </div>
      </div>
    </Modal>
  );
}

export default WarningUploadModal;
