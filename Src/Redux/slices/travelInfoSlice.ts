import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type TravelInfoState = {
    soureceStation: string | null;
    sourceLat: number | null;
    soureceLon: number | null;

    destinationStation: string | null;
    destinationLat: number | null;
    destinationLon: number | null;

    sourceTime: string | null;
    destinationTime: string | null;

    officeName: string | null;
};

const initialState: TravelInfoState = {
    soureceStation: null,
    sourceLat: null,
    soureceLon: null,

    destinationStation: null,
    destinationLat: null,
    destinationLon: null,

    sourceTime: null,
    destinationTime: null,

    officeName: null,
}

const TravelInfoSlice = createSlice({
    name: 'trainInfo',
    initialState,
    reducers: {
        setTravelInfo(state, action: PayloadAction<Partial<TravelInfoState>>) {
            Object.assign(state, action.payload);
        },
        clearTravelInfo(state) {
            return initialState;
        },

        swapTravelInfo(state) {
            const sStation = state.soureceStation;
            const sLat = state.sourceLat;
            const sLon = state.soureceLon;

            state.soureceStation = state.destinationStation;
            state.sourceLat = state.destinationLat;
            state.soureceLon = state.destinationLon;

            state.destinationStation = sStation;
            state.destinationLat = sLat;
            state.destinationLon = sLon;
        }
    },
});

export const { setTravelInfo, clearTravelInfo, swapTravelInfo } = TravelInfoSlice.actions;

export default TravelInfoSlice.reducer;