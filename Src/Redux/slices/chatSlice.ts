import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import ApiHelper from '../../Services/ApiHelper';
import { TrackingService } from '../../Services/TrackingService';

interface Friend {
  user_id: number;
  first_name: string;
  last_name: string;
  source_name?: string;
  destination_name?: string;
  at_source?: boolean;
}

interface ChatState {
  friends: Friend[];
  stationFriends: Friend[];
  unreadCounts: Record<number, number>;
  activeChatId: number | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: ChatState = {
  friends: [],
  stationFriends: [],
  unreadCounts: {},
  activeChatId: null,
  status: 'idle',
};

// Async thunk to load friends
export const fetchChatFriends = createAsyncThunk(
  'chat/fetchChatFriends',
  async () => {
    const response = await ApiHelper.post('/get_all_friends');
    if (response.data && response.data.status) {
        return (response.data.friends || []).filter((f: any) => f !== null);
    }
    return [];
  }
);

export const fetchStationFriends = createAsyncThunk(
  'chat/fetchStationFriends',
  async () => {
    const data = await TrackingService.getFriendsAtStation();
    if (data && data.status && data.friends) {
        return data.friends.filter((f: any) => f !== null);
    }
    return [];
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setFriends: (state, action: PayloadAction<Friend[]>) => {
      state.friends = action.payload;
    },
    addFriendToChatList: (state, action: PayloadAction<Friend>) => {
      if (!state.friends.find(f => f.user_id === action.payload.user_id)) {
        state.friends.push(action.payload);
      }
    },
    incrementUnread: (state, action: PayloadAction<number>) => {
      const friendId = action.payload;
      // Do not increment if we are currently chatting with this person
      if (state.activeChatId === friendId) return;
      
      if (!state.unreadCounts[friendId]) {
        state.unreadCounts[friendId] = 0;
      }
      state.unreadCounts[friendId] += 1;
    },
    clearUnread: (state, action: PayloadAction<number>) => {
      state.unreadCounts[action.payload] = 0;
    },
    setActiveChat: (state, action: PayloadAction<number | null>) => {
      state.activeChatId = action.payload;
      if (action.payload !== null) {
        state.unreadCounts[action.payload] = 0; // Clear immediately when opened
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChatFriends.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchChatFriends.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.friends = action.payload as Friend[];
      })
      .addCase(fetchChatFriends.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(fetchStationFriends.fulfilled, (state, action) => {
        state.stationFriends = action.payload as Friend[];
      });
  }
});

export const { 
  setFriends, 
  addFriendToChatList, 
  incrementUnread, 
  clearUnread, 
  setActiveChat 
} = chatSlice.actions;

export default chatSlice.reducer;
