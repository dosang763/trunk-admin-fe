import { NextPage } from "next";
import Head from "next/head";
import { Input } from "../app/components/bases/Input";
import WalletIcon from "../app/components/icons/WalletIcon";

const Draft: NextPage = () => {
  return (
    <div className="p-8">
      <Head>
        <title>Draft</title>
      </Head>
      <div className="mb-4 last:mb-0">
        <Input placeholder="input sm" className="input-sm" />
      </div>
      <div className="mb-4 last:mb-0">
        <Input className="input-md" />
      </div>
      <div className="mb-4 last:mb-0">
        <Input className="input-lg" />
      </div>
      <div className="mb-4 last:mb-0">
        <Input className="input-xl input-border" />
      </div>
      <div className="mb-4 last:mb-0">
        <div className="flex flex-row">
          <Input
            type="text"
            className="input-xl input-border rounded-r-none border-r-0"
            placeholder="Wallet Address"
          />
          <div className="cursor-pointer btn input-xl rounded-l-none border-l-0 input-border flex justify-center items-center">
            <div className="w-icon-lg h-iconw-icon-lg grow-0 shrink-0">
              <WalletIcon className="fill-icon-dark" />
            </div>
          </div>
        </div>
      </div>
      <div className="mb-4 last:mb-0">
        <div className="flex flex-row">
          <Input
            type="text"
            className="input-xl input-border rounded-r-none"
            placeholder="Wallet Address"
          />
          <div className="btn btn-primary input-xl rounded-l-none border-l-0 input-border">
            <div className="w-icon-lg h-iconw-icon-lg grow-0 shrink-0">
              <WalletIcon className="fill-icon-dark" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Draft;
