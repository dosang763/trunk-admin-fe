import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { DataSactionItem, GenreContentRequest, GenreInfo } from "./genreType";
import { TError } from "../../../classes/API";
import genreApi from "./genreApi";

type GenreState = {
  genres: GenreInfo[];
  sections: DataSactionItem[];
  isLoading: boolean;
};

const initialState: GenreState = {
  genres: [],
  sections: [],
  isLoading: true,
};

const _setGenres: CaseReducer<GenreState, PayloadAction<GenreInfo[]>> = (state, action) => {
  state.genres = action.payload;
};

export const getGenres = createAsyncThunk(
  "content/getGenres",
  (params: { type?: string } = {}, { rejectWithValue }) => {
    const res = genreApi
      .getGenres(params)
      .then((response) => {
        return response.data.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

export const getGenreContent = createAsyncThunk(
  "content/getGenreContent",
  (params: GenreContentRequest, { rejectWithValue }) => {
    const res = genreApi
      .getGenreContent(params)
      .then((response) => {
        return response.data.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const genreSlice = createSlice({
  name: "genre",
  initialState,
  reducers: {
    setGenres: _setGenres,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getGenres.fulfilled, (state, action) => {
        state.genres = action.payload;
      })
      .addCase(getGenres.rejected, (state) => {
        state.genres = [];
      });
    builder
      .addCase(getGenreContent.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getGenreContent.fulfilled, (state, action) => {
        state.sections = action.payload;
        state.isLoading = false;
      })
      .addCase(getGenreContent.rejected, (state) => {
        state.sections = [];
        state.isLoading = false;
      });
  },
});

export const genreActions = genreSlice.actions;
export const genreAsyncActions = {
  getGenres,
};

export default genreSlice.reducer;
