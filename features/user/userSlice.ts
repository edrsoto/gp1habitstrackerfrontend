import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { fetchRegisterUser, fetchLoginUser } from "./userAPI";
interface user {
    token: string;
    username: string;
}

interface userState {
    user: user | null;
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
}

interface userThunk {
    username: string;
    password: string;
}

const initialState: userState = {
    user: null,
    status: 'idle',
    error: null,
};

export const fetchRegisterUserThunk = createAsyncThunk(
    "user/fetchRegisterUser",
    async ({username, password}:userThunk, { rejectWithValue }) => {
        try {
            const response = await fetch(`https://gp1habitstrackerbackend.vercel.app/users/register`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({username, password})});
            if (!response.ok) {
                return rejectWithValue("Failed to register user");
            }
            
            const data = await response.json();
            // El backend devuelve {message, token}, necesitamos extraer el token y usar el username del request
            return {
                token: data.token,
                username: username
            };
        } catch {
            return rejectWithValue("Network error");
        }
    }
);

export const fetchLoginUserThunk = createAsyncThunk(
    "user/fetchLoginUser",
    async ({username, password}:userThunk, { rejectWithValue }) => {
        try {
            const response = await fetch(`https://gp1habitstrackerbackend.vercel.app/users/login`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({username, password})});
            if (!response.ok) {
                return rejectWithValue("Failed to login user");
            }
            
            const data = await response.json();
            // El backend devuelve {message, token}, necesitamos extraer el token y usar el username del request
            return {
                token: data.token,
                username: username
            };
        } catch {
            return rejectWithValue("Network error");
        }
    }
);

const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        addUser: (state, action: PayloadAction<user | null>) => {
            state.user = action.payload;
        },
        clearUser: (state) => {
            state.user = null;
            state.status = 'idle';
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // Register cases
            .addCase(fetchRegisterUserThunk.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchRegisterUserThunk.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.user = action.payload;
                state.error = null;
            })
            .addCase(fetchRegisterUserThunk.rejected, (state, action) => {
                state.status = "failed";
                state.user = null;
                state.error = action.payload as string;
            })
            // Login cases
            .addCase(fetchLoginUserThunk.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(fetchLoginUserThunk.fulfilled, (state, action) => {
                state.status = "succeeded";
                state.user = action.payload;
                state.error = null;
            })
            .addCase(fetchLoginUserThunk.rejected, (state, action) => {
                state.status = "failed";
                state.user = null;
                state.error = action.payload as string;
            });
    }
});

export const { addUser, clearUser } = userSlice.actions;
export default userSlice.reducer;