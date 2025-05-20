import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";

const ResendPassword = () => {
  const router = useRouter();

  const handleOnRetrievePasswordBtnClicked = () => {
    router.push("/forgot-password");
  };

  return (
    <div className="flex flex-col items-center justify-center w-screen h-screen p-5">
      <Head>
        <title>Forgot password</title>
      </Head>
      <div className="max-w-[240px] w-[225px] h-[62px] mb-10 relative">
        <Image
          src={`${process.env.NEXT_PUBLIC_IMAGE_SERVER}/public/images/toothree-logo.png`}
          layout="fill"
          alt="logo"
        />
      </div>
      <div className="w-[767px] max-w-[100%] rounded-[20px] bg-white drop-shadow-[0_4px_40px_rgba(0,0,0,0.1)] py-[42px] px-[76px] mb-[2%]">
        <p className="text-[28px] leading-10 font-bold text-black text-center">
          We have sent an email to you to reset password.
        </p>
        <p className="text-[28px] leading-10 font-bold text-black text-center">Please check it!</p>
        <p className="text-[16px] leading-[22px] text-[#171717]/70 mt-3 text-center">
          This mail may be classified as spam mail inbox.
        </p>
        <p className="text-[16px] leading-[22px] text-[#171717]/70 text-center">
          Haven&apos;t received the email?{" "}
          <span
            className="text-[#5796EA] underline decoration-[#5796EA] cursor-pointer"
            onClick={handleOnRetrievePasswordBtnClicked}
          >
            Resend link
          </span>
        </p>
      </div>
    </div>
  );
};

export default ResendPassword;
