import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { GenreInfo } from "./genreType";
import { TError } from "../../../classes/API";
import genreApi from "./genreApi";

type GenreState = {
  genres: GenreInfo[];
};

const initialState: GenreState = {
  genres: [],
};

const _setGenres: CaseReducer<GenreState, PayloadAction<GenreInfo[]>> = (state, action) => {
  state.genres = action.payload;
};

export const getGenres = createAsyncThunk("content/getGenres", (_, { rejectWithValue }) => {
  const res = genreApi
    .getGenres({})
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
});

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
  },
});

export const genreActions = genreSlice.actions;
export const genreAsyncActions = {
  getGenres,
};

export default genreSlice.reducer;
