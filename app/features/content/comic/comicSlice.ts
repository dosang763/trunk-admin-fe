import { STATUS } from "@/app/utils/enum";
import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { TError } from "../../../classes/API";
import comicApi from "./comicApi";
import {
  ComicItem,
  ComicParams,
  ContentSettingType,
  EpisodeInfo,
  EpisodeParams,
  TClassificationItem,
} from "./comicType";

export enum EWebtoonComicsClassificationFilter {
  ALL = "all",
  DAILY = "daily",
  NEW = "new",
  POPULAR = "popular",
  COMPLETED = "completed",
}
export enum EWebtoonComicsDayFilter {
  ALL = "all",
  MON = "mon",
  TUE = "tue",
  WED = "wed",
  THU = "thu",
  FRI = "fri",
  SAT = "sat",
  SUN = "sun",
}
export enum EWebtoonComicsPaymentFormatFilter {
  ALL = "all",
  NONE = "none",
  RS = "rs",
  MG = "mg",
  RS_MG = "rs_mg",
}

export enum EWebtoonComicsStatusFilter {
  ALL = "all",
  SHOW = "show",
  HIDDEN = "hidden",
}

export enum EWebtoonLandingSiteFilter {
  ALL = "all",
  TOOTHREE = "toothree",
  TOOMICS = "toomics",
}

export enum DateFieldFilter {
  CREATED_AT = "createdAt",
  EXPECTED_RELEASE_DATE = "expectedReleaseDate",
}

export type ComicFilter = {
  page: number;
  limit: number;

  language?: string;
  status?: "" | STATUS;
  genre?: number;
  classification?: number;
  authorPaymentFormat?: string;
  searchByDate?: "" | DateFieldFilter;
  author?: string;
  title?: string;
  dateId?: number;
  fromTime?: string;
  toTime?: string;

  searchBy?: "author" | "title";
  search?: string;
  isSearchAbsolute?: boolean;
  isComicRelease?: boolean;
  isAdult?: number | undefined | boolean;
  isMainBanner?: boolean;
  maxItem?: number | undefined;
  adultImageType?: string;
};

export type EpisodeFilter = {
  page: number;
  limit: number;
};

type ComicState = {
  searchFilter: ComicFilter;
  comics: ComicItem[];
  comic: ComicItem | undefined;
  comicTotal: number;
  episodeFilter: EpisodeFilter;
  episodes: EpisodeInfo[];
  firstEpisodeId: number;
  episode: EpisodeInfo | undefined;
  episodeTotal: number;
  nextEpisode: number | undefined;
  isUploadingImagePC: boolean;
  isUploadingImageMobile: boolean;
  classifications: TClassificationItem[];
};

export const initialStateComic: ComicState = {
  searchFilter: {
    page: 1,
    limit: 10,
    language: "",
    // landingSite: EWebtoonLandingSiteFilter.ALL,
    status: "",
    genre: undefined,
    classification: undefined,
    dateId: undefined,
    authorPaymentFormat: "",
    searchByDate: DateFieldFilter.CREATED_AT,
    fromTime: "",
    toTime: "",
    searchBy: "title",
    search: "",
    isSearchAbsolute: false,
    adultImageType: "",
  },
  comics: [],
  comic: undefined,
  comicTotal: 0,
  episodeFilter: {
    page: 1,
    limit: 10,
  },
  episodes: [],
  firstEpisodeId: 0,
  episode: undefined,
  episodeTotal: 0,
  nextEpisode: undefined,
  isUploadingImagePC: false,
  isUploadingImageMobile: false,
  classifications: [],
};

const _resetState: CaseReducer<ComicState> = (state) => {
  state.searchFilter = initialStateComic.searchFilter;
  state.comics = initialStateComic.comics;
  state.comic = initialStateComic.comic;
  state.comicTotal = initialStateComic.comicTotal;
  state.episodeFilter = initialStateComic.episodeFilter;
  state.episodes = initialStateComic.episodes;
  state.firstEpisodeId = initialStateComic.firstEpisodeId;
  state.episode = initialStateComic.episode;
  state.episodeTotal = initialStateComic.episodeTotal;
  state.nextEpisode = initialStateComic.nextEpisode;
};

const _setSearchFilter: CaseReducer<ComicState, PayloadAction<ComicFilter>> = (state, action) => {
  state.searchFilter = action.payload;
};

const _setIsUploadingImagePC: CaseReducer<ComicState, PayloadAction<boolean>> = (state, action) => {
  state.isUploadingImagePC = action.payload;
};
const _setIsUploadingImageMobile: CaseReducer<ComicState, PayloadAction<boolean>> = (
  state,
  action,
) => {
  state.isUploadingImageMobile = action.payload;
};

const _setEpisodeFilter: CaseReducer<ComicState, PayloadAction<EpisodeFilter>> = (
  state,
  action,
) => {
  state.episodeFilter = action.payload;
};

const _clearComic: CaseReducer<ComicState> = (state) => {
  state.comic = undefined;
};

const _clearEpisodes: CaseReducer<ComicState> = (state) => {
  state.episodes = [];
  state.firstEpisodeId = 0;
};

const _clearEpisode: CaseReducer<ComicState> = (state) => {
  state.episode = undefined;
};

const _clearNextEpisode: CaseReducer<ComicState> = (state) => {
  state.nextEpisode = undefined;
};

export const getComics = createAsyncThunk(
  "content/getComics",
  (params: ComicParams, { rejectWithValue }) => {
    const res = comicApi
      .getComics(params)
      .then((response) => {
        return response.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

export const getComicDetail = createAsyncThunk(
  "content/getComicDetail",
  (comicId: number, { rejectWithValue }) => {
    const res = comicApi
      .getComicDetail(comicId)
      .then((response) => {
        return response.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

export const getEpisodes = createAsyncThunk(
  "content/getEpisodes",
  (params: EpisodeParams, { rejectWithValue }) => {
    const res = comicApi
      .getEpisodes(params)
      .then((response) => {
        return response.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

export const getEpisodeDetail = createAsyncThunk(
  "content/getEpisodeDetail",
  (episodeId: number, { rejectWithValue }) => {
    const res = comicApi
      .getEpisodeDetail(episodeId)
      .then((response) => {
        return response.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

export const getNextEpisode = createAsyncThunk(
  "content/getNextEpisode",
  (comicId: number, { rejectWithValue }) => {
    const res = comicApi
      .getNextEpisode(comicId)
      .then((response) => {
        return response.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

export const getClassificationList = createAsyncThunk(
  "content/getClassificationList",
  (_, { rejectWithValue }) => {
    const res = comicApi
      .getClassificationList({})
      .then((response) => {
        return response.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

export const bulkUpdateAdultImageType = createAsyncThunk(
  "content/bulkUpdateAdultImageType",
  (params: { adultImageType: string }, { rejectWithValue }) => {
    const res = comicApi
      .bulkUpdateAdultImageType(params)
      .then((response) => {
        return response.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const comicSlice = createSlice({
  name: "comic",
  initialState: initialStateComic,
  reducers: {
    setSearchFilter: _setSearchFilter,
    setIsUploadingImagePC: _setIsUploadingImagePC,
    setIsUploadingImageMobile: _setIsUploadingImageMobile,
    setEpisodeFilter: _setEpisodeFilter,
    clearComic: _clearComic,
    clearEpisodes: _clearEpisodes,
    clearEpisode: _clearEpisode,
    clearNextEpisode: _clearNextEpisode,
    resetState: _resetState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getComics.fulfilled, (state, action) => {
        state.comics = action.payload.data.contents;
        state.comicTotal = action.payload.data.total;
      })
      .addCase(getComics.rejected, (state) => {
        state.comics = [];
        state.comicTotal = 0;
      })
      .addCase(getComicDetail.fulfilled, (state, action) => {
        const { contentSettings, settingLanguage } = action.payload.data;
        state.comic = action.payload.data;
        state.comic.settingLanguage = settingLanguage;
        state.comic.settingClassification = contentSettings.filter(
          (item) => item.type === ContentSettingType.CLASSIFICATION,
        );
        state.comic.settingDate = contentSettings.filter(
          (item) => item.type === ContentSettingType.DATE,
        );
      })
      .addCase(getComicDetail.rejected, (state) => {
        state.comic = undefined;
      })
      .addCase(getEpisodes.fulfilled, (state, action) => {
        state.episodes = action.payload.data.episodes;
        state.episodeTotal = action.payload.data.total;
        // state.firstEpisodeId = action.payload.firstEpisodeId;
      })
      .addCase(getEpisodes.rejected, (state) => {
        state.episodes = [];
        state.episodeTotal = 0;
        state.firstEpisodeId = 0;
      })
      .addCase(getEpisodeDetail.fulfilled, (state, action) => {
        state.episode = action.payload.data;
      })
      .addCase(getEpisodeDetail.rejected, (state) => {
        state.episode = undefined;
      })
      .addCase(getNextEpisode.fulfilled, (state, action) => {
        state.nextEpisode = action.payload.data.nextEpisodeNumber;
      })
      .addCase(getNextEpisode.rejected, (state) => {
        state.nextEpisode = undefined;
      })
      .addCase(getClassificationList.fulfilled, (state, action) => {
        state.classifications = action.payload.data;
      })
      .addCase(getClassificationList.rejected, (state) => {
        state.classifications = [];
      });
  },
});

export const comicActions = comicSlice.actions;
export const comicAsyncActions = {
  getComics,
  getComicDetail,
  getEpisodes,
  getEpisodeDetail,
  getNextEpisode,
  getClassificationList,
  bulkUpdateAdultImageType,
};

export default comicSlice.reducer;
