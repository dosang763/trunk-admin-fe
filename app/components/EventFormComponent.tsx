import moment from "moment";
import { useRouter } from "next/router";
import React, { useState, useEffect } from "react";
import { useAppDispatch } from "../hooks/common";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import eventAPI from "../features/event/eventAPI";
import RadioButton from "./bases/RadioButton";
import { ALLOWED_IMAGE } from "../utils/validate";
import Image from "next/image";
import FolderIcon from "../../public/svg/folder-icon.svg";
import CamearaIcon from "./icons/CameraIcon";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import cn from "classnames";
import dynamic from "next/dynamic";
import { TOKEN_TYPE } from "../classes/Character";
import { EEventPartnerSite } from "../features/event/eventListSlice";
import { capitalizeFirstLetter } from "../utils/utils";
import { FileService } from "../API/FileService";

const TextEditor = dynamic(() => import("./commons/TextEditor"), { ssr: false });

const limitTypes = [
  { value: "user", label: "User" },
  { value: "gt", label: "FLKZ" },
  { value: "rt", label: "EP" },
];

const partnerSites = [
  { value: EEventPartnerSite.TOOMICS, label: capitalizeFirstLetter(EEventPartnerSite.TOOMICS) },
  { value: EEventPartnerSite.TOOTHREE, label: capitalizeFirstLetter(EEventPartnerSite.TOOTHREE) },
];

const regexURL = new RegExp(
  /https?:\/\/(www\.)?[-a-zA-Z0-9@:%.\+#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%\+.#?&//=]*)/
);

export const base64EncodingUrl = (plainText: string) => {
  if (!plainText) return "";
  let base64 = btoa(plainText);
  let base64url = base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "~");
  return base64url;
};

export const base64DecodingUrl = (base64url: string) => {
  if (!base64url) return "";

  let base64 = base64url.replace(/-/g, "+").replace(/_/g, "/").replace(/~/g, "=");
  let plainText = atob(base64);

  return plainText;
};

const EventFormComponent = ({ type }: { type: string }) => {
  const initialEventData = {
    name: "",
    type: "content",
    startDate: moment().format("YYYY-MM-DD HH:mm"),
    endDate: null,
    paymentMethod: "manual",
    token: TOKEN_TYPE.FLKZ,
    amount: undefined,
    limitType: "user",
    limitAmount: undefined,
    partnerSite: EEventPartnerSite.TOOMICS,
    contentsCode: "",
    missionEpisode: undefined,
    link: "",
    eventDetail: "",
    imageName: "",
    imageUrl: "",
    thumbnailUrl: "",
  };

  const router = useRouter();
  const { query } = router;
  const dispatch = useAppDispatch();

  const [eventData, setEventData] = useState<any>(initialEventData);
  const [errorList, setErrorList] = useState<any>([]);
  const [linkRaw, setLinkRaw] = useState("");
  const [linkEncode, setLinkEncode] = useState("");

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (query.id) {
      eventAPI.getEventById({ id: query.id }).then((res: any) => {
        const eventRespontData = {
          ...res.data,
          startDate: moment(res.data.startDate).format("YYYY-MM-DD HH:mm"),
          endDate: moment(res.data.endDate).format("YYYY-MM-DD HH:mm"),
          amount: res.data.amount ? Number(res.data.amount) : "",
          limitAmount: res.data.limitAmount ? Number(res.data.limitAmount) : "",
          imageName: res.data.imageUrl ? res.data.imageUrl.split("/event/")[1] : "",
        };

        if (res.data.link.includes(process.env.NEXT_PUBLIC_TOOMICS_LOGIN_POPUP_URL)) {
          const linkEncrypted = res.data.link.replace(
            process.env.NEXT_PUBLIC_TOOMICS_LOGIN_POPUP_URL,
            ""
          );
          setLinkEncode(linkEncrypted);
          setLinkRaw(base64DecodingUrl(linkEncrypted));
        }

        setEventData(eventRespontData);
      });
    }
  }, [query.id]);

  useEffect(() => {}, [eventData.limitType]);

  const changeLimitType = (e: any) => {
    setEventData((prevState: any) => ({
      ...prevState,
      limitType: e,
    }));

    if (e === "gt") {
      setEventData((prevState: any) => ({
        ...prevState,
        token: TOKEN_TYPE.FLKZ,
      }));
    }
    if (e === "rt") {
      setEventData((prevState: any) => ({
        ...prevState,
        token: TOKEN_TYPE.EP,
      }));
    }
  };

  const changePaymentType = (tokenType: TOKEN_TYPE) => {
    setEventData((prevState: any) => ({
      ...prevState,
      token: tokenType,
    }));

    if (eventData.limitType !== "user") {
      setEventData((prevState: any) => ({
        ...prevState,
        limitType: tokenType === TOKEN_TYPE.FLKZ ? "gt" : "rt",
      }));
    }
  };

  const handleChooseNewFile = () => {
    document.getElementById("file")?.click();
    setErrorList([]);
  };

  const base64ToFile = (base64: string, filename: string) => {
    const arr = base64.split(",");
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    let u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const validateEvent = (data: any) => {
    let errorList: any[] = [];
    const fields = Object.keys(data);
    fields.forEach((field) => {
      if (!data[field]) {
        errorList.push({
          field: field,
          error: "This field is required",
        });
      }
    });
    if (!errorList.find((item) => item.field === "amount") && data["amount"] < 0) {
      errorList.push({
        field: "amount",
        error: "Amount must be greater than 0",
      });
    }
    if (!errorList.find((item) => item.field === "limitAmount") && data["limitAmount"] < 0) {
      errorList.push({
        field: "limitAmount",
        error: "Limit amount must be greater than 0",
      });
    }

    if (
      type === "register" &&
      !errorList.find((item) => item.field === "startDate") &&
      !errorList.find((item) => item.field === "endDate") &&
      moment(data["startDate"]).unix() < moment(moment().utc().format("YYYY-MM-DD HH:mm")).unix()
    ) {
      errorList.push({
        field: "eventDate",
        error: "Start date must be greater or equal to now",
      });
    }

    if (
      !errorList.find((item) => item.field === "startDate") &&
      !errorList.find((item) => item.field === "endDate") &&
      moment(data["startDate"]).isAfter(moment(data["endDate"]))
    ) {
      errorList.push({
        field: "eventDate",
        error: "End date must be greater or equal to start date",
      });
    }
    if (
      (!errorList.find((item) => item.field === "missionEpisode") && data["missionEpisode"] < 0) ||
      data["missionEpisode"].toString().includes(".")
    ) {
      errorList.push({
        field: "missionEpisode",
        error: "Mission episode must be greater than 0 and integer",
      });
    }

    if (
      !errorList.find((item) => item.field === "limitAmount") &&
      !errorList.find((item) => item.field === "amount") &&
      data["limitType"] !== "user" &&
      data["amount"] > data["limitAmount"]
    ) {
      errorList.push({
        field: "amount",
        error: "Amount must be less than limit amount",
      });
    }

    if (!errorList.find((item) => item.field === "link") && !regexURL.test(data["link"])) {
      errorList.push({
        field: "link",
        error: "Event link is not valid",
      });
    }

    return errorList;
  };

  const handleSubmitForm = async () => {
    setIsSubmitting(true);
    let data = {
      name: eventData.name,
      type: eventData.type,
      startDate: eventData.startDate
        ? moment(eventData.startDate).utc().format("YYYY-MM-DD HH:mm")
        : eventData.startDate,
      endDate: eventData.endDate
        ? moment(eventData.endDate).utc().format("YYYY-MM-DD HH:mm")
        : eventData.endDate,
      paymentMethod: eventData.paymentMethod,
      token: eventData.token,
      amount: eventData.amount ? Number(eventData.amount) : 0,
      limitType: eventData.limitType,
      limitAmount: eventData.limitAmount ? Number(eventData.limitAmount) : 0,
      partnerSite: eventData.partnerSite,
      contentsCode: eventData.contentsCode,
      missionEpisode: eventData.missionEpisode ? Number(eventData.missionEpisode) : 0,
      link: eventData.link,
      eventDetail: eventData.eventDetail,
      imageUrl: eventData.imageUrl,
      thumbnailUrl: eventData.thumbnailUrl,
    };

    if (eventData.imageUrl && !eventData?.imageUrl.includes("/event/")) {
      await FileService.uploadContentImage({
        file: base64ToFile(eventData.imageUrl, eventData.imageName),
      }).then((res: any) => {
        data = {
          ...data,
          imageUrl: res.data.data.publicUrl,
          thumbnailUrl: res.data.data.publicThumbnailUrl,
        };
      });
    }

    const errorList = validateEvent(data);
    if (errorList.length > 0) {
      setErrorList(errorList);
      return;
    } else {
      if (query.id) {
        eventAPI.updateEvent({ id: query.id, ...data } as any).then((res: any) => {
          if (res.status === 200 || res.status === 201) {
            setIsSubmitting(false);
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Edit successfully",
                type: "success",
              })
            );
            setEventData(initialEventData);
            setTimeout(() => {
              router.push("/event");
            }, 1000);
          }
        });
      } else {
        eventAPI.createEvent(data as any).then((res: any) => {
          if (res.status === 200 || res.status === 201) {
            setIsSubmitting(false);
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Add successfully",
                type: "success",
              })
            );
            setEventData(initialEventData);
            setTimeout(() => {
              router.push("/event");
            }, 1000);
          }
        });
      }
    }
  };

  useEffect(() => {
    if (eventData.name && eventData.name.charCodeAt(0) === 32) {
      setEventData((prevState: any) => ({
        ...prevState,
        name: eventData.name.trim(),
      }));
    }
  }, [eventData.name]);

  useEffect(() => {
    if (eventData.contentsCode && eventData.contentsCode.charCodeAt(0) === 32) {
      setEventData((prevState: any) => ({
        ...prevState,
        contentsCode: eventData.contentsCode.trim(),
      }));
    }
  }, [eventData.contentsCode]);

  const previewImage = () => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/preview-image-modal",
        propsState: eventData.imageUrl,
      })
    );
  };

  useEffect(() => {
    if (errorList.length > 0) {
      setIsSubmitting(false);
    }
  }, [errorList]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Event {">"} {type === "edit" ? "Edit" : "Register"} Event
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="font-bold text-[#171717]/90 text-[18px]">
          {type === "edit" ? "Edit" : "Register"} Event
        </div>
        <table className="w-full">
          <tbody className="border w-full">
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Event Name</td>
              <td className="px-4 py-2">
                <div className="flex flex-col">
                  <Input
                    value={eventData?.name}
                    type="text"
                    onChange={(e) =>
                      setEventData((prevState: any) => ({
                        ...prevState,
                        name: e.target.value,
                      }))
                    }
                    onFocus={() => setErrorList([])}
                    placeholder="Event Name"
                    className={cn(
                      "input-md input-border max-w-[300px]",
                      errorList.find((item: any) => item.field === "name") && "input-error"
                    )}
                    disabled={!!(query.id && eventData?.status !== "upcoming")}
                  />
                  {errorList.find((item: any) => item.field === "name") && (
                    <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                      {errorList.find((item: any) => item.field === "name")?.error}
                    </span>
                  )}
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Event Type</td>
              <td className="px-4 py-2">
                <div className="flex gap-2">
                  <RadioButton
                    checked={eventData?.type === "content"}
                    onClick={() =>
                      setEventData((prevState: any) => ({
                        ...prevState,
                        type: "content",
                      }))
                    }
                    disabled={!!(query.id && eventData?.status !== "upcoming")}
                  />
                  <span>Contents Event</span>
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Event Date</td>
              <td className="px-4 py-2">
                <div className="flex flex-col">
                  <div className="flex gap-5 items-start">
                    <div className="flex gap-3 items-start">
                      <span className="leading-[40px]">Start Date</span>
                      <div className="flex flex-col">
                        <Input
                          type="datetime-local"
                          className={cn(
                            "input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]",
                            errorList.find(
                              (item: any) =>
                                item.field === "eventDate" || item.field === "startDate"
                            ) && "input-error"
                          )}
                          value={eventData?.startDate}
                          onChange={(e) =>
                            setEventData((prevState: any) => ({
                              ...prevState,
                              startDate: e.target.value,
                            }))
                          }
                          max={eventData?.endDate}
                          min={moment().format("YYYY-MM-DDTHH:mm")}
                          onFocus={() => setErrorList([])}
                          disabled={!!(query.id && eventData?.status !== "upcoming")}
                        />
                        {errorList.find((item: any) => item.field === "startDate") && (
                          <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                            {errorList.find((item: any) => item.field === "startDate")?.error}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="leading-[40px]">~</span>
                    <div className="flex gap-3 items-start">
                      <span className="leading-[40px]">End Date</span>
                      <div className="flex flex-col">
                        <Input
                          type="datetime-local"
                          className={cn(
                            "input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]",
                            errorList.find(
                              (item: any) => item.field === "eventDate" || item.field === "endDate"
                            ) && "input-error"
                          )}
                          value={eventData?.endDate}
                          onChange={(e) =>
                            setEventData((prevState: any) => ({
                              ...prevState,
                              endDate: e.target.value,
                            }))
                          }
                          min={eventData?.startDate}
                        />
                        {errorList.find((item: any) => item.field === "endDate") && (
                          <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                            {errorList.find((item: any) => item.field === "endDate")?.error}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {errorList.find((item: any) => item.field === "eventDate") && (
                    <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                      {errorList.find((item: any) => item.field === "eventDate")?.error}
                    </span>
                  )}
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Payment Method</td>
              <td className="px-4 py-2">
                <div className="flex gap-5">
                  <div className="flex gap-2">
                    <RadioButton
                      checked={eventData?.paymentMethod === "manual"}
                      onClick={() =>
                        setEventData((prevState: any) => ({
                          ...prevState,
                          paymentMethod: "manual",
                        }))
                      }
                      disabled={!!(query.id && eventData?.status !== "upcoming")}
                    />
                    <span>Manual</span>
                  </div>
                  <div className="flex gap-2">
                    <RadioButton
                      checked={eventData?.paymentMethod === "automatic_join"}
                      onClick={() =>
                        setEventData((prevState: any) => ({
                          ...prevState,
                          paymentMethod: "automatic_join",
                        }))
                      }
                      disabled={!!(query.id && eventData?.status !== "upcoming")}
                    />
                    <span>Automatic (instant pay, join)</span>
                  </div>
                  <div className="flex gap-2">
                    <RadioButton
                      checked={eventData?.paymentMethod === "automatic_end"}
                      onClick={() =>
                        setEventData((prevState: any) => ({
                          ...prevState,
                          paymentMethod: "automatic_end",
                        }))
                      }
                      disabled={!!(query.id && eventData?.status !== "upcoming")}
                    />
                    <span>Automatic (pay after set time)</span>
                  </div>
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Payment Type</td>
              <td className="px-4 py-2">
                <div className="flex gap-10">
                  <div className="flex gap-2">
                    <RadioButton
                      checked={eventData?.token === TOKEN_TYPE.FLKZ}
                      onClick={() => changePaymentType(TOKEN_TYPE.FLKZ)}
                      disabled={!!(query.id && eventData?.status !== "upcoming")}
                    />
                    <span>FLKZ</span>
                  </div>
                  <div className="flex gap-2">
                    <RadioButton
                      checked={eventData?.token === TOKEN_TYPE.EP}
                      onClick={() => changePaymentType(TOKEN_TYPE.EP)}
                      disabled={!!(query.id && eventData?.status !== "upcoming")}
                    />
                    <span>EP</span>
                  </div>
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Amount</td>
              <td className="px-4 py-2">
                <div className="flex flex-col">
                  <Input
                    value={eventData?.amount}
                    type="number"
                    onChange={(e) =>
                      setEventData((prevState: any) => ({
                        ...prevState,
                        amount: e.target.value,
                      }))
                    }
                    onFocus={() => setErrorList([])}
                    placeholder="Amount"
                    className={cn(
                      "input-md input-border max-w-[300px]",
                      errorList.find((item: any) => item.field === "amount") && "input-error"
                    )}
                    disabled={!!(query.id && eventData?.status !== "upcoming")}
                  />
                  {errorList.find((item: any) => item.field === "amount") && (
                    <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                      {errorList.find((item: any) => item.field === "amount")?.error}
                    </span>
                  )}
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Limit</td>
              <td className="px-4 py-2">
                <div className="flex items-start gap-5">
                  <SelectBox
                    value={eventData?.limitType}
                    onChange={(e) => changeLimitType(e)}
                    defaultValue={eventData?.limitType}
                    options={limitTypes}
                    customClassName="max-w-[200px] h-[48px]"
                    disabled={!!(query.id && eventData?.status !== "upcoming")}
                  />
                  <div className="flex flex-col">
                    <Input
                      value={eventData?.limitAmount}
                      type="number"
                      onChange={(e) =>
                        setEventData((prevState: any) => ({
                          ...prevState,
                          limitAmount: e.target.value,
                        }))
                      }
                      onFocus={() => setErrorList([])}
                      placeholder="Limit Amount"
                      className={cn(
                        "input-md input-border max-w-[300px]",
                        errorList.find((item: any) => item.field === "limitAmount") && "input-error"
                      )}
                      disabled={!!(query.id && eventData?.status !== "upcoming")}
                    />
                    {errorList.find((item: any) => item.field === "limitAmount") && (
                      <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                        {errorList.find((item: any) => item.field === "limitAmount")?.error}
                      </span>
                    )}
                  </div>
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Partner Site</td>
              <td className="px-4 py-2">
                <SelectBox
                  value={eventData?.partnerSite}
                  onChange={(e) =>
                    setEventData((prevState: any) => ({
                      ...prevState,
                      partnerSite: e,
                      link: "",
                    }))
                  }
                  defaultValue={eventData?.partnerSite}
                  options={partnerSites}
                  customClassName="max-w-[200px] h-[48px]"
                  disabled={!!(query.id && eventData?.status !== "upcoming")}
                />
              </td>
            </tr>

            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Mission Episode</td>
              <td className="px-4 py-2">
                <div className="flex flex-col">
                  <Input
                    value={eventData?.missionEpisode}
                    type="number"
                    onChange={(e) =>
                      setEventData((prevState: any) => ({
                        ...prevState,
                        missionEpisode: e.target.value,
                      }))
                    }
                    onFocus={() => setErrorList([])}
                    placeholder="Mission Episode"
                    className={cn(
                      "input-md input-border max-w-[200px]",
                      errorList.find((item: any) => item.field === "missionEpisode") &&
                        "input-error"
                    )}
                    disabled={!!(query.id && eventData?.status !== "upcoming")}
                  />
                  {errorList.find((item: any) => item.field === "missionEpisode") && (
                    <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                      {errorList.find((item: any) => item.field === "missionEpisode")?.error}
                    </span>
                  )}
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Contents Code</td>
              <td className="px-4 py-2">
                <div className="flex flex-col">
                  <Input
                    value={eventData?.contentsCode}
                    type="text"
                    onChange={(e) =>
                      setEventData((prevState: any) => ({
                        ...prevState,
                        contentsCode: e.target.value,
                      }))
                    }
                    onFocus={() => setErrorList([])}
                    placeholder="Contents Code"
                    className={cn(
                      "input-md input-border max-w-[200px]",
                      errorList.find((item: any) => item.field === "contentsCode") && "input-error"
                    )}
                    disabled={!!(query.id && eventData?.status !== "upcoming")}
                  />
                  {errorList.find((item: any) => item.field === "contentsCode") && (
                    <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                      {errorList.find((item: any) => item.field === "contentsCode")?.error}
                    </span>
                  )}
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Event Link</td>
              <td className="px-4 py-2">
                {eventData?.partnerSite === EEventPartnerSite.TOOMICS && (
                  <div className="flex flex-row gap-2">
                    <div className="basis-5/12">
                      <Input
                        value={linkRaw}
                        type="text"
                        onChange={(e) => setLinkRaw(e.target.value)}
                        onFocus={() => setErrorList([])}
                        placeholder="Event Link"
                        className="input-md input-border w-full"
                        disabled={!!(query.id && eventData?.status !== "upcoming")}
                      />
                    </div>
                    <div className="basis-1/12 flex justify-center">
                      <Button
                        type="button"
                        onClick={() => setLinkEncode(base64EncodingUrl(linkRaw))}
                        className="mt-1 btn btn-primary btn-md w-full"
                      >
                        Encoding
                      </Button>
                    </div>
                    <div className="basis-5/12">
                      <Input
                        value={linkEncode}
                        type="text"
                        onFocus={() => setErrorList([])}
                        placeholder="Event Link Encoding"
                        className="input-md input-border w-full"
                        disabled
                      />
                    </div>
                    <div className="basis-1/12">
                      <Button
                        type="button"
                        onClick={() => {
                          if (!linkEncode) return;
                          setEventData((prevState: any) => ({
                            ...prevState,
                            link: process.env.NEXT_PUBLIC_TOOMICS_LOGIN_POPUP_URL + linkEncode,
                          }));
                        }}
                        className="mt-1 btn btn-green-primary btn-md w-full"
                      >
                        Apply
                      </Button>
                    </div>
                  </div>
                )}

                <div className="flex flex-col mt-2">
                  <Input
                    value={eventData?.link}
                    type="text"
                    onFocus={() => setErrorList([])}
                    placeholder={
                      eventData?.partnerSite === EEventPartnerSite.TOOMICS
                        ? "Event Link Complete"
                        : "Event Link"
                    }
                    className={cn(
                      "input-md input-border w-full",
                      errorList.find((item: any) => item.field === "link") && "input-error"
                    )}
                    onChange={(e) =>
                      setEventData((prevState: any) => ({
                        ...prevState,
                        link: e.target.value,
                      }))
                    }
                    disabled={eventData?.partnerSite === EEventPartnerSite.TOOMICS}
                  />
                  {errorList.find((item: any) => item.field === "link") && (
                    <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                      {errorList.find((item: any) => item.field === "link")?.error}
                    </span>
                  )}
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Event Detail</td>
              <td className="px-4 py-2">
                <div className="flex flex-col">
                  <TextEditor
                    value={eventData?.eventDetail}
                    onChange={(e) => {
                      setErrorList([]);
                      setEventData((prevState: any) => ({
                        ...prevState,
                        eventDetail: e,
                      }));
                    }}
                  />
                  {errorList.find((item: any) => item.field === "eventDetail") && (
                    <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                      {errorList.find((item: any) => item.field === "eventDetail")?.error}
                    </span>
                  )}
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Image</td>
              <td className="px-4 py-2">
                <input
                  type="file"
                  id="file"
                  accept="image/png, image/jpg, image/jpeg"
                  onChange={(e) => {
                    if (!e.target.files) return;
                    const file = e.target.files[0];

                    if (!file) return;

                    const isMatchImageType = file.name.match(ALLOWED_IMAGE);
                    const size = parseFloat((file.size / (1024 * 1024)).toFixed(2));

                    if (!isMatchImageType || size > 7) {
                      return dispatch(
                        modalSliceActions.addToQueue({
                          type: "popup/announcement",
                          title: "Upload error",
                          content:
                            "Your image could not be uploaded. Images should be less than or equal to 7 MB and saved as PNG, JPG files",
                        })
                      );
                    }
                    const reader = new FileReader();
                    reader.onload = (e) => {
                      setEventData((prevState: any) => ({
                        ...prevState,
                        imageName: file.name,
                        imageUrl: e.target?.result,
                      }));
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="hidden"
                />
                {eventData.imageName ? (
                  <div className="w-[68px] h-[68px] relative">
                    <Image
                      src={eventData.imageUrl}
                      alt="Event image"
                      height={68}
                      width={68}
                      className="object-cover"
                      onClick={() => previewImage()}
                    />
                    <div className="absolute bottom-0 -right-2 w-[20px] h-[20px]">
                      <span
                        className="cursor-pointer"
                        onClick={() => document.getElementById("file")?.click()}
                      >
                        <CamearaIcon />
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <div
                      className="flex items-center gap-2 cursor-pointer"
                      onClick={() => handleChooseNewFile()}
                    >
                      <Image src={FolderIcon} alt="plus-icon" />
                      <span>Choose file</span>
                    </div>
                    {errorList.find((item: any) => item.field === "imageUrl") && (
                      <span className="text-[13px] leading-[18px] text-[#E36761] pt-1">
                        {errorList.find((item: any) => item.field === "imageUrl")?.error}
                      </span>
                    )}
                  </div>
                )}
              </td>
            </tr>
          </tbody>
        </table>
        <div className="w-full pb-5 flex items-center justify-center gap-3">
          <Button className="btn btn-primary btn-md" onClick={() => router.push("/event")}>
            Cancel
          </Button>
          <Button
            className="btn btn-green-primary btn-md"
            onClick={() => handleSubmitForm()}
            disabled={isSubmitting}
          >
            Confirm
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EventFormComponent;
