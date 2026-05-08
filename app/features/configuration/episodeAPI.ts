import { AxiosResponse } from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "./AxiosSetup";
import { EpisodeConfiguration } from "./episodeSlice";

export type TEpisodeReturn = AxiosResponse<EpisodeConfiguration>;

const _fetchEpisode: TRequest<TEpisodeReturn> = requestCreator<TEpisodeReturn, unknown>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/system-config/episodes`));
  });
});

const _updateEpisode: TRequest<TEpisodeReturn, EpisodeConfiguration> = requestCreator<
  TEpisodeReturn,
  EpisodeConfiguration
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/system-config/episodes`, options)
    );
  });
});

const fetchEpisode = attachAbortController<TEpisodeReturn>(_fetchEpisode);
const updateEpisode = attachAbortController<TEpisodeReturn, EpisodeConfiguration>(_updateEpisode);

const episodeAPI = { fetchEpisode, updateEpisode };

export default episodeAPI;
