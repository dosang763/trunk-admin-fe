import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { characterLevelAsyncActions } from "../../features/configuration/characterLevelConfigurationSlice";
import { itemConfigurationAsyncActions } from "../../features/configuration/itemConfigurationSlice";
import { TDistributeNftOptions } from "../../features/distributeNft/distributeNftAPI";
import {
  distributeNftActions,
  distributeNftAsyncActions,
  IDistributeNftStats,
  IListNft,
} from "../../features/distributeNft/distributeNftSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { capitalizeFirstLetter } from "../../utils/utils";
import { Button } from "../bases/Button";
import CheckBox from "../bases/CheckBox";
import { Input } from "../bases/Input";
import Modal from "../bases/Modal";
import RadioButton from "../bases/RadioButton";
import Table, { IColumn } from "../commons/Table";
import LoadingIcon from "../icons/LoadingIcon";
import ImageDistributeNft from "../ImageDistributeNft";
import { FileService } from "../../API/FileService";

export interface IDistributeNftModalProps {
  container: HTMLElement;
  userId?: number;
}

const DistributeNftModal = ({ container, userId }: IDistributeNftModalProps) => {
  const {
    totalNft,
    totalBadgeDailyEarning,
    totalBadgeEpisodes,
    totalEquipmentClothes,
    totalEquipmentGlass,
    totalEquipmentHat,
    totalEquipmentRing,
    listNft,
    distributeStats,
    fileImageLocal,
    bSuccess,
  } = useAppSelector((state) => state.distributeNft);
  const dispatch = useAppDispatch();
  const { maxLevel } = useAppSelector((state) => state.characterLevelConfiguration);
  const { list } = useAppSelector((state) => state.itemConfiguration);

  const [listActiveCheckbox, setListActiveCheckbox] = useState<boolean[]>([]);
  const [updating, setUpdating] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [disableApply, setDisableApply] = useState<boolean>(true);

  const columnCheckbox: IColumn<IListNft>[] = [
    {
      title: "List",
      render: (_text, _item, index) => {
        if (index === undefined) return;
        return (
          <CheckBox
            onClick={() => handleClickCheckbox(index)}
            checked={listActiveCheckbox[index]}
          />
        );
      },
    },
  ];

  const columnData: IColumn<IListNft>[] = [
    {
      title: "Image",
      dataIndex: "imageUrl",
      render: (text) => {
        if (!text) return;
        return <Image src={String(text)} alt={String(text)} height={42} width={42} />;
      },
    },
    {
      title: "Type of NFT",
      dataIndex: "typeOfNft",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "NFT ID",
      dataIndex: "id",
      render: (text) => {
        if (!text) return "-";
        return <>#{text}</>;
      },
    },
    {
      title: "Level",
      dataIndex: "level",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
  ];

  const handleChangeStats = useCallback(
    async (value: string | number | null | undefined, keyToChange: keyof IDistributeNftStats) => {
      dispatch(distributeNftActions.setFilter({ ...distributeStats, [keyToChange]: value }));
    },
    [dispatch, distributeStats]
  );

  const handleClickCancel = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const handleClickApply = useCallback(async () => {
    if (!userId) return;
    setUpdating(true);
    setLoading(true);
    let params: TDistributeNftOptions = {
      userId,
      collection: distributeStats.collection,
      differentiation: distributeStats.differentiation,
    };
    switch (distributeStats.collection) {
      case "characters":
        if (distributeStats.differentiation === "payment") {
          if (distributeStats.level) {
            params = {
              ...params,
              rarity: distributeStats.rarity,
              level: Number(distributeStats.level),
            };
          } else {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Request failed",
                description: "Please fill character's level to payment",
                type: "danger",
              })
            );
            setUpdating(false);
            setLoading(false);
            return;
          }
        } else {
          if (distributeStats.deductList?.length) {
            params = { ...params, deductList: distributeStats.deductList };
          } else {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Request failed",
                description: "Please select items to deduct",
                type: "danger",
              })
            );
            setUpdating(false);
            setLoading(false);
            return;
          }
        }
        await dispatch(distributeNftAsyncActions.distributeNft(params));
        break;
      case "equipment":
        if (distributeStats.differentiation === "payment") {
          if (distributeStats.level) {
            params = {
              ...params,
              slot: distributeStats.slot,
              level: Number(distributeStats.level),
            };
          } else {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Request failed",
                description: "Please fill equipment's level to payment",
                type: "danger",
              })
            );
            setUpdating(false);
            setLoading(false);
            return;
          }
        } else {
          if (distributeStats.deductList?.length)
            params = { ...params, deductList: distributeStats.deductList };
          else {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Request failed",
                description: "Please select items to deduct",
                type: "danger",
              })
            );
            setUpdating(false);
            setLoading(false);
            return;
          }
        }
        await dispatch(distributeNftAsyncActions.distributeNft(params));
        break;
      case "badge":
        if (distributeStats.differentiation === "payment") {
          if (!fileImageLocal) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Request failed",
                description: "There is no image upload",
                type: "danger",
              })
            );
            setUpdating(false);
            setLoading(false);
            return;
          }
          if (!distributeStats.bonus) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Request failed",
                description: "Please fill bonus to payment",
                type: "danger",
              })
            );
            setUpdating(false);
            setLoading(false);
            return;
          }
          params = await FileService.uploadContentImage({
            file: fileImageLocal,
          })
            .then((res) => {
              const imageUrl = res.data.data.publicUrl;
              const thumbnailUrl = res.data.data.publicUrl;
              const response = {
                ...params,
                benefitType: distributeStats.benefitType,
                imageUrl,
                thumbnailUrl,
                badgeName: distributeStats.badgeName,
                bonus: Number(distributeStats.bonus),
              };
              return response;
            })
            .catch((err) => {
              dispatch(
                toastMessageActions.addToastMessage({
                  title: "Request failed",
                  description: err,
                  type: "danger",
                })
              );
              throw new Error(err);
            });
        } else {
          if (distributeStats.deductList?.length)
            params = { ...params, deductList: distributeStats.deductList };
          else {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Request failed",
                description: "Please select items to deduct",
                type: "danger",
              })
            );
            setUpdating(false);
            setLoading(false);
            return;
          }
        }
        await dispatch(distributeNftAsyncActions.distributeNft(params));
        break;
      default:
        break;
    }
    setUpdating(false);
    setLoading(false);

    if (distributeStats.differentiation === "deduct") {
      await dispatch(
        distributeNftAsyncActions.fetchNftByUser({
          userId,
          collection: distributeStats.collection,
        })
      );
    } else {
      dispatch(modalSliceActions.shiftFromQueue());
    }
  }, [userId, distributeStats, dispatch, fileImageLocal]);

  const handleClickCheckbox = useCallback(
    (index: number) => {
      const cloneArr = [...listActiveCheckbox];
      cloneArr[index] = !cloneArr[index];
      setListActiveCheckbox(cloneArr);
    },
    [listActiveCheckbox]
  );

  useEffect(() => {
    if (listNft.length > 0) {
      setListActiveCheckbox(Array(listNft.length).fill(false));
    }
  }, [listNft.length]);

  useEffect(() => {
    (async () => {
      dispatch(distributeNftActions.resetStateDistributeStats());
      setListActiveCheckbox([]);
      if (!userId) return;
      setLoading(true);
      if (distributeStats.differentiation === "deduct") {
        await dispatch(
          distributeNftAsyncActions.fetchNftByUser({
            userId,
            collection: distributeStats.collection,
          })
        );
      }
      setLoading(false);
    })();
  }, [userId, distributeStats.collection, distributeStats.differentiation]);

  useEffect(() => {
    const listDeductId: number[] = [];
    if (listActiveCheckbox.length === 0) return;
    listActiveCheckbox.map((item, index) => {
      if (item) listDeductId.push(Number(listNft[index].id));
      return;
    });
    dispatch(distributeNftActions.setFilter({ ...distributeStats, deductList: listDeductId }));
  }, [listActiveCheckbox]);

  useEffect(() => {
    if (distributeStats.collection === "characters")
      dispatch(characterLevelAsyncActions.fetchCharacterLevel());
    if (distributeStats.collection === "equipment")
      dispatch(itemConfigurationAsyncActions.fetchItemConfiguration(distributeStats.slot));
  }, [dispatch, distributeStats.slot, distributeStats.collection]);

  useEffect(() => {
    switch (distributeStats.collection) {
      case "characters":
        if (Number(distributeStats.level) > maxLevel) {
          setMessage(`Max level: ${maxLevel}`);
        } else setMessage("");
        break;
      case "equipment":
        if (Number(distributeStats.level) > list.length) {
          setMessage(`Max level: ${list.length}`);
        } else setMessage("");
        break;
      case "badge":
        if (Number(distributeStats.bonus) > 100) {
          setMessage("Max bonus: 100");
        } else setMessage("");
        break;
      default:
        break;
    }
  }, [
    distributeStats.level,
    maxLevel,
    list,
    distributeStats.bonus,
    distributeStats.collection,
    distributeStats.slot,
  ]);

  useEffect(() => {
    if (bSuccess === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Request success",
          description: `${capitalizeFirstLetter(distributeStats.differentiation)} ${
            distributeStats.collection
          } successfully`,
          type: "success",
        })
      );
      dispatch(distributeNftActions.resetBSuccess());
    } else if (bSuccess === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Request failed",
          description: `${capitalizeFirstLetter(distributeStats.differentiation)} ${
            distributeStats.collection
          } unsuccessfully`,
          type: "danger",
        })
      );
      dispatch(distributeNftActions.resetBSuccess());
    }
  }, [bSuccess]);

  useEffect(() => {
    if (
      (distributeStats.differentiation === "payment" &&
        (((distributeStats.collection === "characters" ||
          distributeStats.collection === "equipment") &&
          distributeStats.level === "") ||
          (distributeStats.collection === "badge" &&
            (distributeStats.badgeName === "" ||
              distributeStats.bonus === "" ||
              !fileImageLocal)))) ||
      (distributeStats.differentiation === "deduct" && distributeStats.deductList?.length === 0) ||
      updating ||
      message !== ""
    )
      setDisableApply(true);
    else setDisableApply(false);
  }, [distributeStats, fileImageLocal, updating, message]);

  return (
    <Modal container={container} className="h-[690px] w-[840px]">
      <div className="sticky top-0 flex flex-col w-full max-w-full bg-white z-[2]">
        <div className="flex flex-row items-start w-modal mb-3 text-[24px] text-[#171717] leading-[40px] font-bold">
          <div className="h-[21px] w-[5px] bg-[#DC413A] mt-[10px]" />
          <div className="pl-6">NFT Management</div>
        </div>
        <div className="mt-6 text-base w-full flex flex-col ">
          <div className="grid grid-cols-[1fr_3fr]">
            <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-t-4 border-r-2 border-b-2 border-l-4 p-2">
              Type of NFT
            </div>
            <div className="flex flex-row items-center justify-left gap-9 pl-6 border-t-4 border-r-4 border-b-2 p-2">
              <RadioButton
                checked={distributeStats.collection === "characters"}
                data-value="characters"
                onClick={(e) =>
                  handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "collection")
                }
              >
                Characters
              </RadioButton>
              <RadioButton
                checked={distributeStats.collection === "equipment"}
                data-value="equipment"
                onClick={(e) =>
                  handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "collection")
                }
              >
                Equipment
              </RadioButton>
              <RadioButton
                checked={distributeStats.collection === "badge"}
                data-value="badge"
                onClick={(e) =>
                  handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "collection")
                }
              >
                Badges
              </RadioButton>
            </div>
          </div>
          <div className="grid grid-cols-[1fr_3fr]">
            <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-2 border-l-4 p-2">
              Differentiation
            </div>
            <div className="flex flex-row items-center justify-left gap-9 pl-6 border-r-4 border-b-2 p-2">
              <RadioButton
                checked={distributeStats.differentiation === "payment"}
                data-value="payment"
                onClick={(e) =>
                  handleChangeStats(
                    e.currentTarget.getAttribute("data-value") || "",
                    "differentiation"
                  )
                }
              >
                Payment
              </RadioButton>
              <RadioButton
                checked={distributeStats.differentiation === "deduct"}
                data-value="deduct"
                onClick={(e) =>
                  handleChangeStats(
                    e.currentTarget.getAttribute("data-value") || "",
                    "differentiation"
                  )
                }
              >
                Deduct
              </RadioButton>
            </div>
          </div>
          {distributeStats.collection === "characters" ? (
            distributeStats.differentiation === "payment" ? (
              <>
                <div className="grid grid-cols-[1fr_3fr]">
                  <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-2 border-l-4 p-2">
                    Rarity Type
                  </div>
                  <div className="flex flex-row items-center justify-left gap-8 pl-6 border-r-4 border-b-2 p-2">
                    <RadioButton
                      checked={distributeStats.rarity === "0"}
                      data-value="0"
                      onClick={(e) =>
                        handleChangeStats(
                          e.currentTarget.getAttribute("data-value") || "",
                          "rarity"
                        )
                      }
                    >
                      Common
                    </RadioButton>
                    <RadioButton
                      checked={distributeStats.rarity === "1"}
                      data-value="1"
                      onClick={(e) =>
                        handleChangeStats(
                          e.currentTarget.getAttribute("data-value") || "",
                          "rarity"
                        )
                      }
                    >
                      Rare
                    </RadioButton>
                    <RadioButton
                      checked={distributeStats.rarity === "2"}
                      data-value="2"
                      onClick={(e) =>
                        handleChangeStats(
                          e.currentTarget.getAttribute("data-value") || "",
                          "rarity"
                        )
                      }
                    >
                      Unique
                    </RadioButton>
                    <RadioButton
                      checked={distributeStats.rarity === "3"}
                      data-value="3"
                      onClick={(e) =>
                        handleChangeStats(
                          e.currentTarget.getAttribute("data-value") || "",
                          "rarity"
                        )
                      }
                    >
                      Heroic
                    </RadioButton>
                    <RadioButton
                      checked={distributeStats.rarity === "4"}
                      data-value="4"
                      onClick={(e) =>
                        handleChangeStats(
                          e.currentTarget.getAttribute("data-value") || "",
                          "rarity"
                        )
                      }
                    >
                      Legendary
                    </RadioButton>
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_3fr]">
                  <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-4 border-l-4 p-2">
                    Level
                  </div>
                  <div className="flex flex-row items-center justify-left pl-6 border-r-4 border-b-4">
                    <Input
                      className="input-border h-[33px] rounded-[12px] py-[12px] text-[16px] w-24 text-center"
                      value={distributeStats.level}
                      onChange={(e) => handleChangeStats(e.target.value, "level")}
                      onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                      placeholder="level"
                    />
                    <div className="ml-3 font-semibold text-[#dc2626] text-[13px]">{message}</div>
                  </div>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-[1fr_3fr]">
                <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-2 border-l-4 p-2">
                  No. of NFT&apos;s
                </div>
                <div className="flex flex-row items-center justify-left gap-6 pl-6 border-r-4 border-b-2 p-2">
                  {totalNft}
                </div>
              </div>
            )
          ) : distributeStats.collection === "equipment" ? (
            distributeStats.differentiation === "payment" ? (
              <>
                <div className="grid grid-cols-[1fr_3fr]">
                  <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-2 border-l-4 p-2">
                    Equipment Type
                  </div>
                  <div className="flex flex-row items-center justify-left gap-12 pl-6 border-r-4 border-b-2 p-2">
                    <RadioButton
                      checked={distributeStats.slot === "0"}
                      data-value="0"
                      onClick={(e) =>
                        handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "slot")
                      }
                    >
                      Hat
                    </RadioButton>
                    <RadioButton
                      checked={distributeStats.slot === "3"}
                      data-value="3"
                      onClick={(e) =>
                        handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "slot")
                      }
                    >
                      Ring
                    </RadioButton>
                    <RadioButton
                      checked={distributeStats.slot === "2"}
                      data-value="2"
                      onClick={(e) =>
                        handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "slot")
                      }
                    >
                      Medicine
                    </RadioButton>
                    <RadioButton
                      checked={distributeStats.slot === "1"}
                      data-value="1"
                      onClick={(e) =>
                        handleChangeStats(e.currentTarget.getAttribute("data-value") || "", "slot")
                      }
                    >
                      Glasses
                    </RadioButton>
                  </div>
                </div>
                <div className="grid grid-cols-[1fr_3fr]">
                  <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-4 border-l-4 p-2">
                    Level
                  </div>
                  <div className="flex flex-row items-center justify-left pl-6 border-r-4 border-b-4">
                    <Input
                      className="input-border h-[33px] rounded-[12px] py-[12px] text-[16px] w-24 text-center"
                      value={distributeStats.level}
                      onChange={(e) => handleChangeStats(e.target.value, "level")}
                      onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                      placeholder="level"
                    />
                    <div className="ml-3 font-semibold text-[#dc2626] text-[13px]">{message}</div>
                  </div>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-[1fr_3fr]">
                <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-2 border-l-4 p-2">
                  No. of NFT&apos;s
                </div>
                <div className="flex flex-row items-center justify-left gap-6 pl-6 border-r-4 border-b-2 p-2">
                  Equipment (Hat: {totalEquipmentHat} / Ring: {totalEquipmentRing} / Medicine:{" "}
                  {totalEquipmentClothes} / Glasses: {totalEquipmentGlass})
                </div>
              </div>
            )
          ) : distributeStats.differentiation === "payment" ? (
            <>
              <div className="grid grid-cols-[1fr_3fr]">
                <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-2 border-l-4 p-2">
                  Type of Payment
                </div>
                <div className="flex flex-row items-center justify-left gap-12 pl-6 border-r-4 border-b-2 p-2">
                  <RadioButton
                    checked={distributeStats.benefitType === "r2e_episode"}
                    data-value="r2e_episode"
                    onClick={(e) =>
                      handleChangeStats(
                        e.currentTarget.getAttribute("data-value") || "",
                        "benefitType"
                      )
                    }
                  >
                    Episodes limit
                  </RadioButton>
                  <RadioButton
                    checked={distributeStats.benefitType === "daily_earning"}
                    data-value="daily_earning"
                    onClick={(e) =>
                      handleChangeStats(
                        e.currentTarget.getAttribute("data-value") || "",
                        "benefitType"
                      )
                    }
                  >
                    Daily earning
                  </RadioButton>
                </div>
              </div>
              <div className="grid grid-cols-[1fr_3fr]">
                <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-2 border-l-4 p-2">
                  Select Image
                </div>
                <div className="flex flex-row items-center justify-left pl-6 border-r-4 border-b-2">
                  <ImageDistributeNft />
                </div>
              </div>
              <div className="grid grid-cols-[1fr_3fr]">
                <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-2 border-l-4 p-2">
                  Badge Name
                </div>
                <div className="flex flex-row items-center justify-left pl-6 border-r-4 border-b-2">
                  <Input
                    className="input-border h-[33px] rounded-[12px] py-[12px] text-[16px] w-[240px] text-center"
                    value={distributeStats.badgeName}
                    onChange={(e) => handleChangeStats(e.target.value, "badgeName")}
                    placeholder="Badge Name"
                  />
                </div>
              </div>
              <div className="grid grid-cols-[1fr_3fr]">
                <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-4 border-l-4 p-2">
                  Bonus
                </div>
                <div className="flex flex-row items-center justify-left pl-6 border-r-4 border-b-4">
                  <Input
                    className="input-border h-[33px] rounded-[12px] py-[12px] text-[16px] w-24 text-center"
                    value={distributeStats.bonus}
                    onChange={(e) => handleChangeStats(e.target.value, "bonus")}
                    onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                    placeholder="bonus"
                  />
                  <div className="ml-3 font-semibold text-[#dc2626] text-[13px]">{message}</div>
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-[1fr_3fr]">
              <div className="self-center text-left text-[#171717]/50 font-semibold px-4 border-r-2 border-b-2 border-l-4 p-2">
                No. of NFT&apos;s
              </div>
              <div className="flex flex-row items-center justify-left gap-6 pl-6 border-r-4 border-b-2 p-2">
                Badges (Episodes limit: {totalBadgeEpisodes} / Daily earning:{" "}
                {totalBadgeDailyEarning})
              </div>
            </div>
          )}
        </div>
      </div>
      {distributeStats.differentiation === "deduct" && (
        <div className="w-full grid grid-cols-[1fr_3fr]">
          <div className="self-center text-left text-[#171717]/50 font-semibold border-r-2 border-b-4 border-l-4">
            <Table
              columns={columnCheckbox}
              data={listNft}
              displayIndexNumber={false}
              customClassForWrapper="border-none rounded-none"
              isNeedMargin={false}
              isDisplayWhenNoData={false}
              customDisplayData="flex flex-row items-center justify-center py-[11px]"
              showPagination={false}
              isPaddingBodyRow={false}
              loading={loading}
            />
          </div>
          <div className="flex flex-row items-center justify-left border-r-4 border-b-4">
            <Table
              columns={columnData}
              data={listNft}
              displayIndexNumber={false}
              customClassForWrapper="border-none rounded-none w-full"
              isNeedMargin={false}
              isDisplayWhenNoData={false}
              isDisplayHeaderCenter={true}
              customDisplayData="flex flex-row items-center justify-center"
              customBodyTable="text-[15px] text-center"
              showPagination={false}
              isPaddingBodyRow={false}
              loading={loading}
            />
          </div>
        </div>
      )}
      <div className="w-full flex flex-row justify-end gap-4 mt-3 pr-3 sticky bottom-0 bg-white z-[2]">
        <Button className="btn btn-primary btn-md px-3" onClick={handleClickCancel}>
          Cancel
        </Button>
        <Button
          className="btn btn-primary btn-md bg-[#20c94d] hover:bg-[#1ee854] px-3"
          onClick={handleClickApply}
          disabled={disableApply}
        >
          {updating ? (
            <>
              <LoadingIcon className="!w-[20px] !h-[20px] fill-icon-dark animate-spin" /> &ensp;
              Applying
            </>
          ) : (
            <>Apply</>
          )}
        </Button>
      </div>
    </Modal>
  );
};

export default DistributeNftModal;
