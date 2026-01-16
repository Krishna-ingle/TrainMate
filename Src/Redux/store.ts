import { configureStore } from "@reduxjs/toolkit";
import TravelInfoReducer from "./slices/travelInfoSlice";

export const store = configureStore({
    reducer: {
         travelInfo: TravelInfoReducer
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;