import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  createPostOpen: boolean;
  editProfileOpen: boolean;
  likedByModalPostId: string | null;
}

const initialState: UiState = {
  createPostOpen: false,
  editProfileOpen: false,
  likedByModalPostId: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setCreatePostOpen: (state, action: PayloadAction<boolean>) => {
      state.createPostOpen = action.payload;
    },
    setEditProfileOpen: (state, action: PayloadAction<boolean>) => {
      state.editProfileOpen = action.payload;
    },
    setLikedByModalPostId: (state, action: PayloadAction<string | null>) => {
      state.likedByModalPostId = action.payload;
    },
  },
});

export const { setCreatePostOpen, setEditProfileOpen, setLikedByModalPostId } =
  uiSlice.actions;
export default uiSlice.reducer;
