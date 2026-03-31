import { configureStore } from "@reduxjs/toolkit";
import habitReducer from "../features/habit/habitSlice";
import userReducer from "../features/user/userSlice";

export const makeStore = () =>{
    return configureStore({
        reducer: {
            habits: habitReducer,
            user: userReducer,
        },
    });
};

export type AppStore = ReturnType<typeof makeStore>;
export type AppState = ReturnType<AppStore["getState"]>;
export type RootState = AppState;
export type AppDispatch = AppStore["dispatch"];
