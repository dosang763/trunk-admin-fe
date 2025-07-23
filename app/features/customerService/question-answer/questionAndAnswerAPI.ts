import axios from "axios";
import {
  TDataListQuestion,
  TListQuestion,
  TStatisticsQA,
  TStatusQA,
  TStatusQAFilter,
} from "./questionAndAnswerSlice";
import { requestCreator, TRequest } from "@/app/classes/API";
import { attachAbortController } from "@/app/classes/AbortSignal";

export type TQuestionAndAnswerReturn = {
  data: TListQuestion;
};

export type TQuestionAndAnswerDetailReturn = {
  data: TDataListQuestion;
};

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
  take: number;
  isRead: string;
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
        axios.get(`${process.env.NEXT_PUBLIC_API_URL}/qa`, {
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
      resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/qa/${id}`));
    });
  }
);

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
      resolve(axios.put(`${process.env.NEXT_PUBLIC_API_URL}/qa/update-answer/${id}`, body));
    });
  }
);

const _fetchStatisticsAnalyse: TRequest<TQuestionAndAnswerStatisticsReturn> = requestCreator<
  TQuestionAndAnswerStatisticsReturn,
  unknown
>(() => {
  return new Promise((resolve) => {
    resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/qa/analyse/statistics`));
  });
});

const _addNewResponse: TRequest<TAddOrUpdateReplyReturn, TQuestionAndAnswerOptionsDetails> =
  requestCreator<TAddOrUpdateReplyReturn, TQuestionAndAnswerOptionsDetails>(
    ({ id, response, status, files }: TQuestionAndAnswerOptionsDetails) => {
      const body = {
        response,
        status,
        files,
      };
      return new Promise((resolve) => {
        resolve(axios.post(`${process.env.NEXT_PUBLIC_API_URL}/qa/answer/${id}`, body));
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
  fetchStatisticsAnalyse,
  addNewResponse,
};
export default questionAndAnswerAPI;
