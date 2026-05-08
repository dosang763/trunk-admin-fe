import { AxiosRequestConfig } from "axios";
import { AiWebtoonModel, IResAiWebtoonModel } from "../types/SampleTypes";
import axiosInstance from "@/app/features/configuration/AxiosSetup";

export const SamplePageService = {
  getDetailSampleById: (id: number, config?: AxiosRequestConfig) => {
    return axiosInstance.get<IResAiWebtoonModel<AiWebtoonModel>>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-character/list-log-model-training-by-character/${id}`,
      {
        ...config,
      }
    );
  },
  applySample: (aiWebtoonTrainingLogModelId: number, config?: AxiosRequestConfig) => {
    return axiosInstance.put<AiWebtoonModel[]>(
      `${process.env.NEXT_PUBLIC_API_URL}/ai-webtoon-character/apply-model-training/${aiWebtoonTrainingLogModelId}`,
      {
        ...config,
      }
    );
  },
};
