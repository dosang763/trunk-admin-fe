import { NOTIFICATION_TYPE } from "../../../../constants/constant";
import { TCurrentType } from "../notificationsSlice";
import SystemHeader from "../../../../components/commons/PageHeader";
import useNotifications from "../useNotifications";
import NotificationsSystemTable from "./NotificationsSystemTable";
import { tabOptions } from "../helper";
import NotificationsUserTable from "./NotificationsUserTable";

const NotificationsComponent = () => {
  const { currentType, onChangeHeaderTab } = useNotifications();
  return (
    <div className="h-full pb-7">
      <div className="grid grid-cols-none grid-rows-[80px_35px_1fr] h-full pb-7 px-9 mt-3">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3">
          Admin {">"} Customer Service {">"} Notifications
        </div>
        <SystemHeader
          tab={currentType}
          onSetTab={(type) => onChangeHeaderTab(type as TCurrentType)}
          tabOptions={tabOptions}
          removePageTitle={true}
          pageTitle=""
          additionalClass="!mt-0"
        />
        <div>
          <div className="flex flex-row items-center justify-between mb-4">
            <h3 className="font-bold text-[#171717]/90 w-full text-[18px] underline mt-[20px]">
              Notification List
            </h3>
          </div>
          {currentType === NOTIFICATION_TYPE.ALL && <NotificationsSystemTable />}
          {currentType === NOTIFICATION_TYPE.INDIVIDUAL && <NotificationsUserTable />}
        </div>
      </div>
    </div>
  );
};

export default NotificationsComponent;
