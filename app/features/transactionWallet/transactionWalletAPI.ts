import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { RARITY } from "../../classes/Character";
import { IFromOrToUser } from "../user/userAPI";
import { ITransactionWallet } from "./transactionWalletSlice";

export type TTransactionWalletReturn = {
  data: {
    page: number;
    size: number;
    total: number;
    totalPage: number;
    data: ITransactionWallet[];
  };
};

export type TTransactionWalletRequest = {
  page: number;
  take: number;
  walletType?: "all" | "Metamask Wallet" | "TOO3 Wallet";
  typeDateFilter?: "all" | "wallet_register_date" | "signup_date";
  searchBy: "user_id" | "wallet_address";
  search?: string;
  fromTime?: string;
  toTime?: string;
};

const _getTransactionWalletList: TRequest<TTransactionWalletReturn, TTransactionWalletRequest> =
  requestCreator<TTransactionWalletReturn, TTransactionWalletRequest>((options) => {
    return new Promise((resolve) => {
      resolve(
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/wallet-histories`, {
          params: { ...options },
        }),
      );
    });
  });

const getTransactionWalletList = attachAbortController<
  TTransactionWalletReturn,
  TTransactionWalletRequest
>(_getTransactionWalletList);

const transactionWalletAPI = { getTransactionWalletList };

export default transactionWalletAPI;
