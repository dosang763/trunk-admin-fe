import moment from "moment";
import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import eventAPI from "../features/event/eventAPI";
import { EEventPartnerSite } from "../features/event/eventListSlice";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { Button } from "./bases/Button";

const limitTypes = [
  { value: "user", label: "User" },
  { value: "gt", label: "FLKZ" },
  { value: "rt", label: "EP" },
];

const paymentMethods = [
  { value: "manual", label: "Manual" },
  { value: "automatic_end", label: "Automatic (pay after set time)" },
  { value: "automatic_join", label: "Automatic (instant pay, join)" },
];

const EventDetailComponent = () => {
  const initialEventData = {
    name: "",
    type: "content",
    startDate: moment().format("YYYY-MM-DD HH:mm"),
    endDate: moment().format("YYYY-MM-DD HH:mm"),
    paymentMethod: "manual",
    token: "1",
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
        setEventData(eventRespontData);
      });
    }
  }, [query.id]);

  const previewImage = () => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/preview-image-modal",
        propsState: eventData.imageUrl,
      })
    );
  };

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Event {">"} Detail
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <table className="w-full">
          <tbody className="border w-full">
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Event Status</td>
              <td className="p-4">
                <div className="flex flex-col capitalize">{eventData?.status}</div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Event Name</td>
              <td className="p-4">
                <div className="flex flex-col">{eventData?.name}</div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Event Type</td>
              <td className="p-4">
                <div className="flex flex-col">Contents Event</div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Event Date</td>
              <td className="p-4">
                <div className="flex flex-col">
                  <div className="flex gap-5 items-center">
                    <div className="flex gap-3 items-center">
                      <span>Start Date</span>
                      <div className="flex flex-col">
                        {moment(eventData?.startDate).format("YYYY-MM-DD HH:mm")}
                      </div>
                    </div>
                    <span>~</span>
                    <div className="flex gap-3 items-center">
                      <span>End Date</span>
                      <div className="flex flex-col">
                        {moment(eventData?.endDate).format("YYYY-MM-DD HH:mm")}
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Payment Method</td>
              <td className="p-4">
                <div className="flex flex-col">
                  {
                    paymentMethods.find((method) => method.value === eventData?.paymentMethod)
                      ?.label
                  }
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Payment Type</td>
              <td className="p-4">
                <div className="flex flex-col">{eventData?.token === "1" ? "FLKZ" : "EP"}</div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Amount</td>
              <td className="p-4">
                <div className="flex flex-col">
                  {shortenString(formatIntBalance(eventData?.amount as string), 10, true)}
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Limit</td>
              <td className="p-4">
                <div className="flex flex-col capitalize">
                  {limitTypes.find((limit) => limit.value === eventData?.limitType)?.label}(
                  {shortenString(formatIntBalance(eventData?.limitAmount as string), 10, true)})
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Partner Site</td>
              <td className="p-4">
                <div className="flex flex-col capitalize">{eventData?.partnerSite}</div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Mission Episode</td>
              <td className="p-4">
                <div className="flex flex-col">{eventData?.missionEpisode}</div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Contents Code</td>
              <td className="p-4">
                <div className="flex flex-col">{eventData?.contentsCode}</div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Event Link</td>
              <td className="p-4">
                <div className="flex flex-col">{eventData?.link}</div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center p-4 border-r w-[200px]">Event Detail</td>
              <td className="p-4">
                <div
                  dangerouslySetInnerHTML={{ __html: eventData?.eventDetail }}
                  className="ck-content"
                ></div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="text-center px-4 py-2 border-r w-[200px]">Image</td>
              <td className="px-4 py-2">
                <div className="w-[68px] h-[68px] relative">
                  <Image
                    src={eventData.imageUrl}
                    alt={eventData.imageName || "Event image"}
                    height={68}
                    width={68}
                    className="object-cover"
                    onClick={() => previewImage()}
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div className="w-full pb-5 flex items-center justify-center gap-3">
          <Button className="btn btn-primary btn-md" onClick={() => router.push("/event")}>
            Cancel
          </Button>
          <Button
            className="btn btn-secondary btn-md"
            onClick={() => router.push(`/event/edit?id=${query.id}`)}
            disabled={eventData?.status === "ended"}
          >
            Edit
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EventDetailComponent;
