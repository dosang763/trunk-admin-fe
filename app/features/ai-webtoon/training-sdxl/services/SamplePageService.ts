import axios, { AxiosRequestConfig } from "axios";
import { AiWebtoonModel, IResAiWebtoonModel } from "../types/SampleTypes";

export const SamplePageService = {
  getDetailSampleById: (id: number, config?: AxiosRequestConfig) => {
    return axios.get<IResAiWebtoonModel<AiWebtoonModel>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-character/list-log-model-training-by-character/${id}`,
      {
        ...config,
      }
    );
  },
  applySample: (aiWebtoonTrainingLogModelId: number, config?: AxiosRequestConfig) => {
    return axios.put<AiWebtoonModel[]>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-character/apply-model-training/${aiWebtoonTrainingLogModelId}`,
      {
        ...config,
      }
    );
  },
};
