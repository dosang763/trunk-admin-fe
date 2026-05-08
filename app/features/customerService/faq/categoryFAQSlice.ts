import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { TError } from "../../../classes/API";
import faqAPI from "./faqAPI";
import { ICategory } from "./faq.type";

type CategoryState = {
  categories: ICategory[];
};

const initialState: CategoryState = {
  categories: [],
};

const _setCategories: CaseReducer<CategoryState, PayloadAction<ICategory[]>> = (state, action) => {
  state.categories = action.payload;
};

export const getCategories = createAsyncThunk("content/getCategories", (_, { rejectWithValue }) => {
  const res = faqAPI
    .getCategoryList({ page: 1, limit: 100 })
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
});

const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    setCategories: _setCategories,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCategories.fulfilled, (state, action) => {
        state.categories = action.payload.data.data;
      })
      .addCase(getCategories.rejected, (state) => {
        state.categories = [];
      });
  },
});

export const categoryActions = categorySlice.actions;
export const categoryAsyncActions = {
  getCategories,
};

export default categorySlice.reducer;
