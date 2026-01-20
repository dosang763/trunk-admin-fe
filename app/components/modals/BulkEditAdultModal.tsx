import { useState } from "react";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import RadioButton from "../bases/RadioButton";

export interface IBulkEditAdultModalProps {
  container: HTMLElement;
  onActionHandler?: (data?: any) => void;
  propsState?: {
    totalAdultComics?: number;
  };
}

const BulkEditAdultModal = ({
  container,
  onActionHandler,
  propsState,
}: IBulkEditAdultModalProps) => {
  const dispatch = useAppDispatch();
  const [adultType, setAdultType] = useState<string>("19+");

  const handleUpdate = () => {
    dispatch(
      modalSliceActions.addToFirstIndexOfQueue({
        type: "popup/confirm-adult-image",
        propsState: {
          typeConfirm: "updateAdult",
          adultType: adultType,
          totalAdultComics: propsState?.totalAdultComics,
        },
      }),
    );
  };

  return (
    <Modal container={container} className="w-[400px]">
      <div className="relative mt-9">
        <p className="text-[20px] text-[#171717] whitespace-pre-line text-center font-semibold">
          Bulk Edit Adult Images
        </p>
      </div>
      <div className="flex items-center justify-center gap-10 mt-8">
        <RadioButton checked={adultType === "19+"} onClick={() => setAdultType("19+")}>
          <span className="text-[18px] text-[#171717]">Adult(19+)</span>
        </RadioButton>
        <RadioButton checked={adultType === "17.5+"} onClick={() => setAdultType("17.5+")}>
          <span className="text-[18px] text-[#171717]">Adult(17.5+)</span>
        </RadioButton>
      </div>
      <div className="w-full flex items-center justify-center gap-3 mt-10 mb-4">
        <Button className="btn btn-primary btn-md" onClick={handleUpdate}>
          Update
        </Button>
      </div>
    </Modal>
  );
};

export default BulkEditAdultModal;
