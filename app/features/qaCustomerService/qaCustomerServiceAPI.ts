import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { TStatusQA } from "../customerService/question-answer/questionAndAnswerSlice";

export interface IResponseQA {
  id: number;
  adminId: number;
  questionId: number;
  response: string;
  completedDate: string;
  createdAt: string;
  updatedAt: string;
  admin: { username: string };
  responseCompletedTime: string;
  status: TStatusQA;
}

export type TQaByUserIdData = {
  id: number;
  userId: number;
  createdAt: string;
  description: string;
  title: string;
  files: string;
  user: { email: string };
  res: IResponseQA[];
};

export type TQaByUserIdReturn = {
  data: {
    totalRow: number;
    totalPage: number;
    page: number;
    size: number;
    data: TQaByUserIdData[];
  };
};

export type TQaByUserIdRequest = {
  id: number;
  page: number;
  limit: number;
};

const _getQAByUserId: TRequest<TQaByUserIdReturn, TQaByUserIdRequest> = requestCreator<
  TQaByUserIdReturn,
  TQaByUserIdRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axios.get(`${process.env.NEXT_PUBLIC_API_URL}/qa/user/${options.id}`, {
        params: { ...options },
      })
    );
  });
});

const getQAByUserId = attachAbortController<TQaByUserIdReturn, TQaByUserIdRequest>(_getQAByUserId);

const qaCustomerServiceAPI = { getQAByUserId };

export default qaCustomerServiceAPI;
