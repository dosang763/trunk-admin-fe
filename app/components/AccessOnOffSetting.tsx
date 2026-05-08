import { useCallback, useEffect, useMemo, useState } from "react";
import {
  accessOnOffSettingActions,
  accessOnOffSettingAsyncActions,
} from "../features/configuration/accessOnOffSettingSlice";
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
import { STATUS } from "../utils/enum";

const remindImages = "Images are only used when Access page is off";

const AccessOnOffSetting = () => {
  const dispatch = useAppDispatch();
  const { accessOnOffSetting, imageAccessPage, fileImageLocal } = useAppSelector(
    (state) => state.accessOnOffSetting
  );

  const { uploadImage } = FileService;
  const [updating, setUpdating] = useState<boolean>(false);
  const imageSrc = useMemo(() => {
    if (imageAccessPage?.value)
      return `${process.env.NEXT_PUBLIC_API_URL}/${imageAccessPage.value}`;
  }, [imageAccessPage?.value]);

  const handleUpdateAccessPage = useCallback(async () => {
    await dispatch(
      accessOnOffSettingAsyncActions.updateAdminSetting({
        settings: [
          {
            key: accessOnOffSetting?.key,
            status: accessOnOffSetting?.status as STATUS,
          },
        ],
      })
    ).unwrap();
  }, [dispatch, accessOnOffSetting, fileImageLocal, uploadImage]);

  const handleUpdateImage = useCallback(async () => {
    if (fileImageLocal === null) return true;
    const formData = new FormData();
    formData.append("group", imageAccessPage.key);
    formData.append("file", fileImageLocal);
    await dispatch(accessOnOffSettingAsyncActions.updateImageAccessPage(formData)).unwrap();
  }, [dispatch, accessOnOffSetting, fileImageLocal, uploadImage]);

  const handleConfirmUpdate = useCallback(async () => {
    try {
      setUpdating(true);
      await Promise.all([handleUpdateAccessPage(), handleUpdateImage()]);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Changes saved",
          description: "All your changes have been saved.",
          type: "success",
        })
      );
    } catch (err) {
      console.log(err);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Something went wrong",
          type: "danger",
        })
      );
    } finally {
      setUpdating(false);
    }
  }, [dispatch, accessOnOffSetting, fileImageLocal, uploadImage]);

  // const handleConfirmUpdate = useCallback(() => {
  //   setUpdating(true);
  //   if (fileImageLocal) {
  //     FileService.uploadImage({
  //       file: fileImageLocal,
  //       folder: "setting",
  //     })
  //       .then((res) => {
  //         const imagePath = `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${res.data.path}`;
  //         dispatch(
  //           otherStatAsyncActions.updateOtherStat({
  //             accessPage: accessOnOffSetting.accessPage,
  //             imageAccessPageOff: imagePath,
  //           })
  //         );
  //         dispatch(accessOnOffSettingActions.setFileImageLocal(null));
  //         return;
  //       })
  //       .then((_res) => {
  //         // dispatch(
  //         //     toastMessageActions.addToastMessage({
  //         //         title: "Changes saved",
  //         //         description: "All your changes have been saved.",
  //         //         type: "success",
  //         //     })
  //         // );
  //         setUpdating(false);
  //       })
  //       .catch((err) => {
  //         setUpdating(false);
  //         throw new Error(err);
  //       });
  //   } else {
  //     dispatch(
  //       otherStatAsyncActions.updateOtherStat({
  //         accessPage: accessOnOffSetting.accessPage,
  //         imageAccessPageOff: accessOnOffSetting.imageAccessPageOff,
  //       })
  //     );
  //     // dispatch(
  //     //     toastMessageActions.addToastMessage({
  //     //         title: "Changes saved",
  //     //         description: "All your changes have been saved.",
  //     //         type: "success",
  //     //     })
  //     // );
  //     setUpdating(false);
  //   }
  // }, [dispatch, accessOnOffSetting, fileImageLocal, uploadImage]);

  const handleConfirmDeleteImage = useCallback(() => {
    dispatch(accessOnOffSettingAsyncActions.deleteImageAccessPage());
    dispatch(
      toastMessageActions.addToastMessage({
        title: "Deleted successfully",
        description: "The image has been deleted successfully",
        type: "success",
      })
    );
  }, [dispatch]);

  const handleOnUpdateBtnClicked = useCallback(async () => {
    if (!fileImageLocal)
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/announcement",
          content: "There is no image. Please check again.",
        })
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
        })
      );
  }, [dispatch, fileImageLocal, handleConfirmUpdate, accessOnOffSetting]);

  const handleChangeStats = useCallback(
    (value: string | number | null | undefined) => {
      dispatch(
        accessOnOffSettingActions.setAccessOnOfSetting({
          ...accessOnOffSetting,
          status: value as STATUS,
        })
      );
    },
    [dispatch, accessOnOffSetting]
  );

  const handleClickDeleteBtn = useCallback(() => {
    if (!imageAccessPage?.value && !fileImageLocal) return;
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: "Would you like to delete it?",
        onActionHandler: () => handleConfirmDeleteImage(),
        confirmText: "Yes",
        cancelText: "No",
        customClassnameContent: "font-bold text-[#171717]",
      })
    );
  }, [dispatch, accessOnOffSetting, fileImageLocal, handleConfirmDeleteImage]);

  useEffect(() => {
    dispatch(accessOnOffSettingAsyncActions.fetchAdminSettingByGroup());
    dispatch(accessOnOffSettingAsyncActions.fetchImageAccessPage());
  }, [dispatch]);

  return (
    <ConfigurationSection
      title="Access On/Off Setting"
      onUpdateBtnClickedHandler={handleOnUpdateBtnClicked}
      isButtonUpdate={true}
      isUpdating={updating}
      expand
    >
      <div className="overflow-hidden flex flex-col gap-8">
        <div className="w-full grid grid-cols-[1fr_8fr] self-center">
          <div className="text-left">Access page</div>
          <div className="flex flex-row items-center gap-6">
            <RadioButton
              checked={accessOnOffSetting?.status === STATUS.ACTIVE}
              data-value={STATUS.ACTIVE}
              onClick={(e) => handleChangeStats(e.currentTarget.getAttribute("data-value") || "")}
            >
              ON
            </RadioButton>
            <RadioButton
              checked={accessOnOffSetting?.status !== STATUS.ACTIVE}
              data-value={STATUS.INACTIVE}
              onClick={(e) => handleChangeStats(e.currentTarget.getAttribute("data-value") || "")}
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
              <ImageAccessOnOffSetting src={imageSrc} file={fileImageLocal} />
            </div>
            {(imageAccessPage?.value || fileImageLocal) && (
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
