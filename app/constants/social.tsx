import { TIconSocial } from "../features/user/userSlice";
import AppleLoginIcon from "../components/icons/AppleLoginIcon";
import FacebookLoginIcon from "../components/icons/FacebookLoginIcon";
import GoogleIcon from "../components/icons/GoogleIcon";
import LineIcon from "../components/icons/LineIcon";
import TwitterLoginIcon from "../components/icons/TwitterLoginIcon";
import YahooIcon from "../components/icons/YahooIcon";
import { EUserLoginWithSocial } from "../utils/enum";
import AppleLoginEmail from "../components/icons/AppleLoginEmail";

export const listLoginSNS: TIconSocial[] = [
  {
    type: EUserLoginWithSocial.GOOGLE,
    icon: <GoogleIcon className="w-[18px] h-[15px]" />,
    class:
      "bg-white border-[1px] border-[#0000001A] w-[27px] h-[27px] flex justify-center items-center rounded-[50%] {classNames}",
  },
  {
    type: EUserLoginWithSocial.FACEBOOK,
    icon: <FacebookLoginIcon className="fill-white w-[18px] h-[15px]" />,
    class:
      "bg-[#1877F2] border-[1px] border-[#0000001A] w-[27px] h-[27px] flex justify-center items-center rounded-[50%]",
  },
  {
    type: EUserLoginWithSocial.TWITTER,
    icon: <TwitterLoginIcon className="fill-white w-[16px] h-[13px]" />,
    class:
      "bg-black border-[1px] border-[#0000001A] w-[27px] h-[27px] flex justify-center items-center rounded-[50%]",
  },
  {
    type: EUserLoginWithSocial.LINE,
    icon: <LineIcon className="w-[18px] h-[15px]" />,
    class:
      "bg-[#06C755] border-[1px] border-[#0000001A] w-[27px] h-[27px] flex justify-center items-center rounded-[50%]",
  },
  {
    type: EUserLoginWithSocial.YAHOO,
    icon: <YahooIcon className="fill-white w-[15px] h-[12px]" />,
    class:
      "bg-[#5F01D1] border-[1px] border-[#0000001A] w-[27px] h-[27px] flex justify-center items-center rounded-[50%]",
  },
  {
    type: EUserLoginWithSocial.APPLE,
    icon: <AppleLoginIcon className="fill-white w-[18px] h-[14px]" />,
    class:
      "bg-black border-[1px] border-[#FFFFFF26] w-[27px] h-[27px] flex justify-center items-center rounded-[50%]",
  },
  {
    type: EUserLoginWithSocial.NORMAL,
    icon: <AppleLoginEmail className="w-[20px] h-[20px]" />,
    class:
      "bg-white border-[1px] border-[#0000001A] w-[27px] h-[27px] flex justify-center items-center rounded-[50%]",
  },
];
