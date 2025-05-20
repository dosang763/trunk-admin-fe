import { BannerDisplay } from "./BannerDisplay";
import { GenreDisplay } from "./GenreDisplay";
import { PopularDisplay } from "./PopularDisplay";
import { ToomicsPartnerDisplay } from "./ToomicsPartnerDisplay";

const DisplayManagementComponent = () => {
  return (
    <>
      <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
          Admin {">"} Contents {">"} Display Managements
        </div>
        <div className="relative pt-5 flex flex-col border-t gap-5">
          <BannerDisplay />
          <GenreDisplay />
          <PopularDisplay />
          <ToomicsPartnerDisplay />
        </div>
      </div>
    </>
  );
};

export default DisplayManagementComponent;
