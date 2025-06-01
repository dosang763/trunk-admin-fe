import AccessOnOffSetting from "@/app/components/AccessOnOffSetting";
import DefaultHeader from "@/app/components/commons/DefaultHeader";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import MenuDisplaySetting from "@/app/components/MenuDisplaySetting";

const MenuSetting = () => {
  return (
    <DefaultLayout title="Menu Setting" description="TOO3 Admin Home Page">
      <DefaultHeader title="Admin > System Configuration > Menu Setting" />
      <div className="h-full pb-7">
        <div className="px-9">
          <AccessOnOffSetting />
          <MenuDisplaySetting />
        </div>
      </div>
    </DefaultLayout>
  );
};

export default MenuSetting;
