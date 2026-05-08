import { createSlice, createAsyncThunk, CaseReducer } from "@reduxjs/toolkit";
import { TActionStage } from "../../classes/API";
// import EpisodeConfiguration from "../../components/EpisodeConfiguration";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import episodeAPI, { TEpisodeReturn } from "./episodeAPI";
import { TOAST_MESSAGE } from "../../constants/constant";

type TRarity = {
  rarity: string;
  amount: number;
};

export type EpisodeConfiguration = {
  episodeLimit: TRarity[];
  episodesRefillTime: number;
};

type EpisodeState = {
  episode?: EpisodeConfiguration;
  bUpdating?: TActionStage;
};

const initialState: EpisodeState = {};

const _resetUpdating: CaseReducer<EpisodeState> = (state) => {
  state.bUpdating = undefined;
};

const fetchEpisode = createAsyncThunk("fetch/episodes", async () => {
  const res: TEpisodeReturn = await episodeAPI.fetchEpisode({});

  return res.data;
});

const updateEpisode = createAsyncThunk(
  "update/episodes",
  async (options: EpisodeConfiguration, { dispatch }) => {
    const res: TEpisodeReturn = await episodeAPI.updateEpisode(options);
    if (res.status.toString().startsWith("20")) {
      dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
      await dispatch(episodeAsyncActions.fetchEpisode());
    }
    return res.data;
  },
);

const EpisodeSlice = createSlice({
  name: "episodeSlice",
  initialState,
  reducers: {
    resetUpdating: _resetUpdating,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchEpisode.fulfilled, (state, action) => {
      const { episodesRefillTime, ...otherProperty } = action.payload;
      state.episode = {
        ...otherProperty,
        episodesRefillTime: parseFloat(episodesRefillTime.toString()),
      };
    });
    builder.addCase(fetchEpisode.rejected, (state) => {
      state.episode = undefined;
    });
    builder.addCase(updateEpisode.pending, (state) => {
      state.bUpdating = "pending";
    });
    builder.addCase(updateEpisode.fulfilled, () => {
      return;
    });
    builder.addCase(updateEpisode.rejected, (state) => {
      state.bUpdating = "rejected";
    });
  },
});

export const episodeActions = EpisodeSlice.actions;
export const episodeAsyncActions = {
  fetchEpisode,
  updateEpisode,
};
export default EpisodeSlice.reducer;
