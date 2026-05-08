import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import categoriesAPI, {
  TAddNewCategories,
  TDeleteItemListCategories,
  TUpdateStatusCategories,
} from "./categoriesAPI";
import { TActionStage, TError } from "../../classes/API";
import { ICategories, ICategoriesData } from "./categories.type";

export type TCategoriesState = {
  categoriesList: ICategories[];
  // categoriesArray: ICategoriesData[];
  bAdding?: TActionStage;
  bUpdating?: TActionStage;
  bDeleting?: TActionStage;
  loading: boolean;
};

const initialState: TCategoriesState = {
  categoriesList: [],
  // categoriesArray: [],
  loading: true,
};

const fetchCategoriesList = createAsyncThunk("fetch/CategoriesList", async () => {
  const res = await categoriesAPI.getListCategories({
    page: 1,
    limit: 100,
  });
  return res.data.data;
});

const addCategories = createAsyncThunk("add/Categories", async (options: TAddNewCategories) => {
  const res: any = await categoriesAPI.addCategories(options as TAddNewCategories);
  return res.data;
});

const updateCategoriesStatus = createAsyncThunk(
  "update/CategoriesStatus",
  async (body: TUpdateStatusCategories, { rejectWithValue }) => {
    const res = await categoriesAPI
      .updateCategories(body)
      .then((res) => res)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const deleteCategories = createAsyncThunk(
  "delete/Categories",
  async (options: TDeleteItemListCategories) => {
    const res = await categoriesAPI.deleteCategories(options as TDeleteItemListCategories);
    return res;
  }
);

const _resetState: CaseReducer<TCategoriesState> = (state) => {
  // state.categoriesList = initialState.categoriesList;
  // state.categoriesArray = initialState.categoriesArray;
  // state.loading = true;
};

const _resetAdding: CaseReducer<TCategoriesState> = (state) => {
  state.bAdding = undefined;
};

const _resetUpdating: CaseReducer<TCategoriesState> = (state) => {
  state.bUpdating = undefined;
};

const _resetDeleting: CaseReducer<TCategoriesState> = (state) => {
  state.bDeleting = undefined;
};

const _setLoading: CaseReducer<TCategoriesState, PayloadAction<boolean>> = (state, action) => {
  state.loading = action.payload;
};

const _addNewCategories: CaseReducer<TCategoriesState, PayloadAction<ICategoriesData>> = (
  state,
  action
) => {
  // state.categoriesList.push(action.payload);
};

const _newCategories: CaseReducer<TCategoriesState, PayloadAction<ICategoriesData>> = (
  state,
  action
) => {
  // state.categoriesArray.push(action.payload);
};

const _updateCategories: CaseReducer<TCategoriesState, PayloadAction<ICategoriesData>> = (
  state,
  action
) => {
  // state.categoriesArray.map((item) => {
  //   if (item.id === action.payload.id) {
  //     item.title = action.payload.title;
  //   }
  // });
};

const _removeCategories: CaseReducer<TCategoriesState, PayloadAction<ICategoriesData>> = (
  state,
  action
) => {
  // state.categoriesArray = state.categoriesArray.filter((arrow) => arrow.id !== action.payload.id);
};

const categoriesSlice = createSlice({
  name: "categoriesSlice",
  initialState,
  reducers: {
    resetState: _resetState,
    addNewCategories: _addNewCategories,
    newCategories: _newCategories,
    updateCategories: _updateCategories,
    removeCategories: _removeCategories,
    resetAdding: _resetAdding,
    resetUpdating: _resetUpdating,
    resetDeleting: _resetDeleting,
    setLoading: _setLoading,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategoriesList.fulfilled, (state, action) => {
        state.categoriesList = action.payload.data;
        state.loading = false;
      })
      .addCase(fetchCategoriesList.rejected, (state) => {
        state.categoriesList = initialState.categoriesList;
        state.loading = initialState.loading;
      });
    builder
      .addCase(addCategories.fulfilled, (state) => {
        state.bAdding = "fulfilled";
      })
      .addCase(addCategories.rejected, (state) => {
        state.bAdding = "rejected";
      });
    builder
      .addCase(updateCategoriesStatus.fulfilled, (state) => {
        state.bUpdating = "fulfilled";
      })
      .addCase(updateCategoriesStatus.rejected, (state) => {
        state.bUpdating = "rejected";
      });
    builder
      .addCase(deleteCategories.fulfilled, (state) => {
        state.bDeleting = "fulfilled";
      })
      .addCase(deleteCategories.rejected, (state) => {
        state.bDeleting = "rejected";
      });
  },
});

export const categoriesActions = categoriesSlice.actions;
export const categoriesAsyncActions = {
  fetchCategoriesList,
  addCategories,
  updateCategoriesStatus,
  deleteCategories,
};
export default categoriesSlice.reducer;
