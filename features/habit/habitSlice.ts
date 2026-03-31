import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchHabits, fetchAddHabit } from "./habitApi";
export type Habit = {
    _id: string;
    title: string;
    description: string;
    createdAt: string;
    days: number;
    lastDone: Date;
    lastUpdated: Date;
    startedAt: Date;
}

type markAsDoneThunkParams = {
    habitId: string;
    token: string;
}

type addHabitThunkParams = {
    token: string;
    title: string;
    description: string;
}

type HabitState = {
    habits: Habit[];
    status: Record<string, "pending" | "success" | "failed">;
    error: Record<string, string | null>;
}

const initialState: HabitState = {
    habits: [],
    status: {},
    error: {}
}

export const fetchHabitsThunk = createAsyncThunk("habit/fetchHabits", async (token: string, { rejectWithValue }) => {
    const response = await fetchHabits(token);
    const responseJson = await response.json();
    if (!response.ok) {
        return rejectWithValue("Failed to fetch habits");
    }

    return responseJson;
});

export const fetchAddHabitThunk = createAsyncThunk(
    "habit/fetchAddHabit",
    async ({ token, title, description }: addHabitThunkParams, { rejectWithValue }) => {

            const response = await fetchAddHabit(token, title, description);
            const responseJson = await response.json();
            if (!response.ok) {
                return rejectWithValue("Failed to add habit");
            }else if (responseJson.message.toString() === "Error creating habit") {
                return rejectWithValue(responseJson.message);
            } else {
                return responseJson.token;
            }
});

export const markAsDoneThunk = createAsyncThunk("habit/markAsDone", async ({ habitId, token }: markAsDoneThunkParams, { rejectWithValue }) => {

        const habitsResponse = await fetch(`https://gp1habitstrackerbackend-ash9rw3ym-ess-projects-ecec6cc8.vercel.app/habits/markAsDone/${habitId}`, {
            method: 'PATCH',
            headers: { Authorization: 'Bearer ' + token },
        });
        const responseJson = await habitsResponse.json();
        if (!habitsResponse.ok) {
            return rejectWithValue("Failed to mark habit as done");
        } else if (responseJson.message.toString() === "Habit restarted") {
            return rejectWithValue(responseJson.message);
        } else {
            return rejectWithValue(responseJson.message);
        }
});

const habitSlice = createSlice({
    name: "habits",
    initialState,
    reducers: {
        addHabits: (state, action) => {
            state.habits = action.payload;
        },
        addHabit: (state, action) => {
            state.habits.push(action.payload);
        },
        removeHabit: (state, action) => {
            state.habits = state.habits.filter(habit => habit._id !== action.payload);
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchHabitsThunk.fulfilled, (state, action) => {
                state.habits = action.payload;
            })
            .addCase(fetchAddHabitThunk.fulfilled, (state, action) => {
                state.habits.push(action.payload);
            })
            .addCase(markAsDoneThunk.fulfilled, (state, action) => {
                state.status[action.meta.arg.habitId] = "success";
                state.error[action.meta.arg.habitId] = null;
            })
            .addCase(markAsDoneThunk.rejected, (state, action) => {
                state.status[action.meta.arg.habitId] = "failed";
                state.error[action.meta.arg.habitId] = action.payload as string;
            })
    }
});

export const { addHabits, addHabit, removeHabit } = habitSlice.actions;
export default habitSlice.reducer;