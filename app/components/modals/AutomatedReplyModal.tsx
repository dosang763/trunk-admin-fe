import classNames from "classnames";
import { BaseHTMLAttributes, useCallback, useEffect } from "react";
import {
  // otherStatActions,
  otherStatAsyncActions,
} from "../../features/configuration/otherStatSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
// import { deFormatCommaNumber } from "../../utils/number";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";

export interface IAutomatedReplyModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
}

const AutomatedReplyModal = ({ container }: IAutomatedReplyModalProps) => {
  const dispatch = useAppDispatch();
  const { otherStat, originOtherStat } = useAppSelector((state) => state.otherStat);

  const handleChangeAutoReplyContent = useCallback(
    (content: string) => {
      // dispatch(otherStatActions.setOtherStat({ ...otherStat, qaAutoReplyContent: content }));
    },
    [dispatch, otherStat]
  );

  const handleClickCancel = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const handleClickConfirm = useCallback(async () => {
    // await dispatch(
    //   otherStatAsyncActions.updateOtherStat({
    //     defaultReadTime: parseInt(deFormatCommaNumber(otherStat.defaultReadTime)),
    //     reduceTimePerFocus: parseFloat(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
    //     // reduceTimePerFocus: parseInt(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
    //     refillStaminCost: parseFloat(deFormatCommaNumber(otherStat.refillStaminCost)),
    //     increasePerTime: parseInt(deFormatCommaNumber(otherStat.increasePerTime)),
    //     intervalMinutes: parseInt(deFormatCommaNumber(otherStat.intervalMinutes)),
    //     refillHpCost: parseFloat(deFormatCommaNumber(otherStat.refillHpCost)),
    //     tokenRefillHp: otherStat.tokenRefillHp,
    //     fromNumberNft: parseInt(deFormatCommaNumber(otherStat.fromNumberNft)),
    //     rateDecayHp1: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp1)),
    //     rateDecayHp2: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp2)),
    //     rateDecayHp3: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp3)),
    //     enduranceEffect: parseFloat(deFormatCommaNumber(otherStat.enduranceEffect)),
    //     defaultLuckRate: parseFloat(deFormatCommaNumber(otherStat.defaultLuckRate)),
    //     pointOfLuck: parseFloat(deFormatCommaNumber(otherStat.pointOfLuck)),
    //     qaAutoReplyContent: otherStat.qaAutoReplyContent,
    //     qaAutoReplyStatus: "active",
    //   })
    // );
    await dispatch(otherStatAsyncActions.fetchOtherStat());
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, otherStat]);

  useEffect(() => {
    dispatch(otherStatAsyncActions.fetchOtherStat());
  }, [dispatch]);

  return (
    <Modal container={container} className="min-w-[800px]">
      <div
        className={classNames(
          "mt-5 mb-8 text-[21px] leading-[22px] text-center font-semibold w-full flex items-center justify-start"
        )}
      >
        Automated Reply Script
      </div>
      <textarea
        className="px-3 py-5 border border-solid border-[#1717171a] w-full"
        onChange={(e) => handleChangeAutoReplyContent(e.target.value)}
        rows={8}
        defaultValue={originOtherStat.qaAutoReplyContent || ""}
      />
      <div className="w-full flex items-center justify-center gap-3">
        <Button
          className="btn btn-primary font-input px-3 py-[10px] rounded-lg"
          onClick={handleClickConfirm}
          // disabled={!otherStat.qaAutoReplyContent ? true : false}
        >
          Confirm
        </Button>
        <Button
          className="btn btn-secondary font-input px-3 py-[10px] rounded-lg"
          onClick={handleClickCancel}
        >
          Cancel
        </Button>
      </div>
    </Modal>
  );
};

export default AutomatedReplyModal;
