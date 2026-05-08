import { requestCreator, TRequest } from "@/app/classes/API";
import { attachAbortController } from "@/app/classes/AbortSignal";
import { IResponseData } from "@/app/shared/types/type";
import axiosInstance from "../../configuration/AxiosSetup";
import {
  TDataListQuestion,
  TListQuestion,
  TStatisticsQA,
  TStatusQA,
  TStatusQAFilter,
} from "./questionAndAnswerSlice";

export type TQuestionAndAnswerReturn = IResponseData<TListQuestion>;

export type TQuestionAndAnswerDetailReturn = IResponseData<TDataListQuestion>;

export type TQuestionAndAnswerDetailByUserParams = {
  userId: number;
  page: number;
  limit: number;
};

export type TQuestionAndAnswerDetailByUserReturn = IResponseData<TListQuestion>;
export type TAddOrUpdateReplyReturn = {
  data: boolean;
};

export type TQuestionAndAnswerParams = {
  dateType: string;
  fromTime: string;
  toTime: string;
  status: TStatusQAFilter;
  searchType: string;
  keyword: string;
  page: number;
  limit: number;
  isRead: string;
  email?: string;
};

export type TQuestionAndAnswerDetailsParams = {
  id: number;
};

export type TQuestionAndAnswerOptionsDetails = {
  id: number;
  response: string;
  status: TStatusQA;
  files?: string[];
};

export type TQuestionAndAnswerStatisticsReturn = {
  data: TStatisticsQA;
};

const _fetchQuestionAndAnswer: TRequest<
  TQuestionAndAnswerReturn,
  Partial<TQuestionAndAnswerParams>
> = requestCreator<TQuestionAndAnswerReturn, Partial<TQuestionAndAnswerParams>>(
  (params: Partial<TQuestionAndAnswerParams>) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/qa`, {
          params,
        })
      );
    });
  }
);

const _fetchQuestionAndAnswerDetails: TRequest<
  TQuestionAndAnswerDetailReturn,
  TQuestionAndAnswerDetailsParams
> = requestCreator<TQuestionAndAnswerDetailReturn, TQuestionAndAnswerDetailsParams>(
  ({ id }: TQuestionAndAnswerDetailsParams) => {
    return new Promise((resolve) => {
      resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/qa/${id}`));
    });
  }
);

const _fetchQuestionAndAnswerDetailById: TRequest<
  TQuestionAndAnswerDetailByUserReturn,
  TQuestionAndAnswerDetailByUserParams
> = requestCreator<TQuestionAndAnswerDetailByUserReturn, TQuestionAndAnswerDetailByUserParams>(
  ({ userId, page, limit }: TQuestionAndAnswerDetailByUserParams) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/qa/user/${userId}`, {
          params: { page, limit },
        })
      );
    });
  }
);

const _fetchStatisticsAnalyse: TRequest<TQuestionAndAnswerStatisticsReturn> = requestCreator<
  TQuestionAndAnswerStatisticsReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/qa/analyse/statistics`));
  });
});

const _updateQuestionAndAnswerDetails: TRequest<
  TAddOrUpdateReplyReturn,
  TQuestionAndAnswerOptionsDetails
> = requestCreator<TAddOrUpdateReplyReturn, TQuestionAndAnswerOptionsDetails>(
  ({ id, response, status, files }: TQuestionAndAnswerOptionsDetails) => {
    const body = {
      response,
      status,
      files,
    };
    return new Promise((resolve) => {
      resolve(
        axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/admin/qa/update-answer/${id}`, body)
      );
    });
  }
);
const _addNewResponse: TRequest<TAddOrUpdateReplyReturn, TQuestionAndAnswerOptionsDetails> =
  requestCreator<TAddOrUpdateReplyReturn, TQuestionAndAnswerOptionsDetails>(
    ({ id, response, status, files }: TQuestionAndAnswerOptionsDetails) => {
      const body = {
        response,
        status,
        files,
      };
      return new Promise((resolve) => {
        resolve(
          axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/qa/answer/${id}`, body)
        );
      });
    }
  );

const fetchQuestionAndAnswer = attachAbortController<
  TQuestionAndAnswerReturn,
  Partial<TQuestionAndAnswerParams>
>(_fetchQuestionAndAnswer);

const fetchQuestionAndAnswerDetails = attachAbortController<
  TQuestionAndAnswerDetailReturn,
  TQuestionAndAnswerDetailsParams
>(_fetchQuestionAndAnswerDetails);

const fetchQuestionAndAnswerDetailById = attachAbortController<
  TQuestionAndAnswerDetailByUserReturn,
  TQuestionAndAnswerDetailByUserParams
>(_fetchQuestionAndAnswerDetailById);

const fetchStatisticsAnalyse =
  attachAbortController<TQuestionAndAnswerStatisticsReturn>(_fetchStatisticsAnalyse);

const updateQuestionAndAnswerDetails = attachAbortController<
  TAddOrUpdateReplyReturn,
  TQuestionAndAnswerOptionsDetails
>(_updateQuestionAndAnswerDetails);

const addNewResponse = attachAbortController<
  TAddOrUpdateReplyReturn,
  TQuestionAndAnswerOptionsDetails
>(_addNewResponse);

const questionAndAnswerAPI = {
  fetchQuestionAndAnswer,
  fetchQuestionAndAnswerDetails,
  updateQuestionAndAnswerDetails,
  fetchQuestionAndAnswerDetailById,
  fetchStatisticsAnalyse,
  addNewResponse,
};
export default questionAndAnswerAPI;
