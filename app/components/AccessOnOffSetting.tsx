import { useCallback, useEffect, useState } from "react";
import {
  accessOnOffSettingActions,
  TAccessOnOffSettingConfiguration,
} from "../features/configuration/accessOnOffSettingSlice";
import { otherStatAsyncActions } from "../features/configuration/otherStatSlice";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import RadioButton from "./bases/RadioButton";
import Tooltip from "./bases/Tooltip";
import ConfigurationSection from "./commons/ConfigurationSection";
import DeleteIcon from "./icons/DeleteIcon";
import ReminderIcon from "./icons/RemiderIcon";
import ImageAccessOnOffSetting from "./ImageAccessOnOffSetting";
import { FileService } from "../API/FileService";

const remindImages = "Images are only used when Access page is off";

const AccessOnOffSetting = () => {
  const dispatch = useAppDispatch();
  const { accessOnOffSetting, fileImageLocal } = useAppSelector(
    (state) => state.accessOnOffSetting,
  );

  const { uploadImage } = FileService;
  const [updating, setUpdating] = useState<boolean>(false);

  const handleConfirmUpdate = useCallback(() => {
    setUpdating(true);
    if (fileImageLocal) {
      FileService.uploadImage({
        file: fileImageLocal,
        folder: "setting",
      })
        .then((res) => {
          const imagePath = `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${res.data.path}`;
          dispatch(
            otherStatAsyncActions.updateOtherStat({
              accessPage: accessOnOffSetting.accessPage,
              imageAccessPageOff: imagePath,
            }),
          );
          dispatch(accessOnOffSettingActions.setFileImageLocal(null));
          return;
        })
        .then((_res) => {
          // dispatch(
          //     toastMessageActions.addToastMessage({
          //         title: "Changes saved",
          //         description: "All your changes have been saved.",
          //         type: "success",
          //     })
          // );
          setUpdating(false);
        })
        .catch((err) => {
          setUpdating(false);
          throw new Error(err);
        });
    } else {
      dispatch(
        otherStatAsyncActions.updateOtherStat({
          accessPage: accessOnOffSetting.accessPage,
          imageAccessPageOff: accessOnOffSetting.imageAccessPageOff,
        }),
      );
      // dispatch(
      //     toastMessageActions.addToastMessage({
      //         title: "Changes saved",
      //         description: "All your changes have been saved.",
      //         type: "success",
      //     })
      // );
      setUpdating(false);
    }
  }, [dispatch, accessOnOffSetting, fileImageLocal, uploadImage]);

  const handleConfirmDeleteImage = useCallback(() => {
    dispatch(
      otherStatAsyncActions.updateOtherStat({
        accessPage: 1,
        imageAccessPageOff: null,
      }),
    );
    dispatch(accessOnOffSettingActions.setFileImageLocal(null));
    dispatch(
      toastMessageActions.addToastMessage({
        title: "Deleted successfully",
        description: "The image has been deleted successfully",
        type: "success",
      }),
    );
  }, [dispatch]);

  const handleOnUpdateBtnClicked = useCallback(async () => {
    if (
      !fileImageLocal &&
      !accessOnOffSetting.imageAccessPageOff &&
      accessOnOffSetting.accessPage === 0
    )
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/announcement",
          content: "There is no image. Please check again.",
        }),
      );
    else
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Would you like to confirm the modifications?",
          onActionHandler: () => handleConfirmUpdate(),
          confirmText: "Yes",
          cancelText: "No",
          customClassnameContent: "font-bold text-[#171717]",
        }),
      );
  }, [dispatch, fileImageLocal, handleConfirmUpdate, accessOnOffSetting]);

  const handleChangeStats = useCallback(
    (
      value: string | number | null | undefined,
      keyToChange: keyof TAccessOnOffSettingConfiguration,
    ) => {
      dispatch(
        accessOnOffSettingActions.setAccessOnOfSetting({
          ...accessOnOffSetting,
          [keyToChange]: Number(value),
        }),
      );
    },
    [dispatch, accessOnOffSetting],
  );

  const handleClickDeleteBtn = useCallback(() => {
    if (!accessOnOffSetting.imageAccessPageOff && !fileImageLocal) return;
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: "Would you like to delete it?",
        onActionHandler: () => handleConfirmDeleteImage(),
        confirmText: "Yes",
        cancelText: "No",
        customClassnameContent: "font-bold text-[#171717]",
      }),
    );
  }, [dispatch, accessOnOffSetting, fileImageLocal, handleConfirmDeleteImage]);

  useEffect(() => {
    dispatch(otherStatAsyncActions.fetchOtherStat());
  }, [dispatch]);

  return (
    <ConfigurationSection
      title="Access On/Off Setting"
      onUpdateBtnClickedHandler={handleOnUpdateBtnClicked}
      isButtonUpdate={true}
      isUpdating={updating}
    >
      <div className="overflow-hidden flex flex-col gap-8">
        <div className="w-full grid grid-cols-[1fr_8fr] self-center">
          <div className="text-left">Access page</div>
          <div className="flex flex-row items-center gap-6">
            <RadioButton
              checked={accessOnOffSetting.accessPage === 1}
              data-value={1}
              onClick={(e) =>
                handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "accessPage")
              }
            >
              ON
            </RadioButton>
            <RadioButton
              checked={accessOnOffSetting.accessPage === 0}
              data-value={0}
              onClick={(e) =>
                handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "accessPage")
              }
            >
              OFF
            </RadioButton>
          </div>
        </div>
        <div className="w-full grid grid-cols-[1fr_8fr] self-center">
          <div className="flex flex-row items-center justify-start gap-3">
            <div className="flex items-center text-left">Image</div>
            <Tooltip
              className="text-[12px] w-[270px] text-start"
              message={remindImages as string}
              position="left"
            >
              <ReminderIcon className="w-[24px] h-[24px] fill-none pt-3" />
            </Tooltip>
          </div>
          <div className="flex flex-row items-center w-full">
            <div className="flex items-center justify-center w-[68px] h-[78px]">
              <ImageAccessOnOffSetting
                src={
                  accessOnOffSetting.imageAccessPageOff ? accessOnOffSetting.imageAccessPageOff : ""
                }
                file={fileImageLocal}
              />
            </div>
            {(accessOnOffSetting.imageAccessPageOff || fileImageLocal) && (
              <button
                type="button"
                onClick={() => handleClickDeleteBtn()}
                className="w-5 h-5 ml-3 opacity-30"
              >
                <DeleteIcon className="icon-fill-dard" />
              </button>
            )}
          </div>
        </div>
      </div>
    </ConfigurationSection>
  );
};

export default AccessOnOffSetting;
