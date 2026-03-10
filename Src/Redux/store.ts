import { configureStore } from "@reduxjs/toolkit";
import TravelInfoReducer from "./slices/travelInfoSlice";
import userReducer from "./slices/userInfoSlice";
export const store = configureStore({
    reducer: {
         travelInfo: TravelInfoReducer,
         user : userReducer
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
