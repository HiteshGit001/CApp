import { createSlice } from '@reduxjs/toolkit';

const chatsSlice = createSlice({
  name: 'chats',
  initialState: {
    history: [],
  },
  reducers: {
    addMessage: (state, action) => {
      state.history.push(action.payload);
    },
    updateAssistantMessage: (state, action) => {
      const message = state.history.find(msg => msg.id === action.payload.id);
      if (message) {
        message.text += action.payload.textChunk;
      }
    },
    clearChats: (state) => {
      state.history = [];
    },
  },
});

export const { addMessage, updateAssistantMessage, clearChats } = chatsSlice.actions;
export default chatsSlice.reducer;
