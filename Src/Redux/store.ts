import { configureStore } from "@reduxjs/toolkit";
import TravelInfoReducer from "./slices/travelInfoSlice";
import userReducer from "./slices/userInfoSlice";
import notificationReducer from "./slices/notificationSlice"; // Added this
import chatReducer from "./slices/chatSlice"; // Added this

export const store = configureStore({
    reducer: {
         travelInfo: TravelInfoReducer,
         user : userReducer,
         notifications: notificationReducer, // Added this
         chat: chatReducer, // Added this
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
