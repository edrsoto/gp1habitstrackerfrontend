import { useSelector, useDispatch } from "react-redux";
import { fetchAddHabitThunk, markAsDoneThunk, fetchHabitsThunk } from '../features/habit/habitSlice';
import { addUser } from '../features/user/userSlice';
import { RootState, AppDispatch } from "../Redux/store";
import { useState } from "react";

type Habit = {
    _id: string;
    title: string;
    description: string;
    createdAt: string;
    days: number;
    lastDone: Date;
    lastUpdated: Date;
}


type HabitsProps = {
    habits: Habit[];    
}

const handleMarkAsDone = (habitId: string, dispatch: AppDispatch, token: string) => {
    dispatch(markAsDoneThunk({habitId, token}));
    if(token){
        dispatch(fetchHabitsThunk(token));
    }
}

export default function Habits({habits}: HabitsProps) {
    const dispatch = useDispatch<AppDispatch>();
    const status = useSelector((state: RootState) => state.habits.status);
    const error = useSelector((state: RootState) => state.habits.error);
    const user = useSelector((state: RootState) => state.user.user);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const handleLogout = () => {
        localStorage.removeItem('habitToken');
        dispatch(addUser(null));
    };

    const calculateProgress = (days: number): number => {
        return Math.min((days / 66) * 100, 100);
    };

    const handleAddHabit = () => {
        if(title && description){
            const token = user?.token ?? '';
            dispatch(fetchAddHabitThunk({ token, title, description }));
            setTitle('');
            setDescription('');
            dispatch(fetchHabitsThunk(token));
        }
    };

    return (
        <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md mt-20 pb-12 overflow-visible">
            <div className="flex justify-between items-center mb-4 mt-8">
                <h1 className="text-2xl font-bold text-black">Habits</h1>
                <button
                    onClick={handleLogout}
                    className="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600"
                >
                    Logout
                </button>
            </div>

            {/* Lista de hábitos */}
            <ul className="space-y-4 max-h-[400px] overflow-y-auto pt-4">
                {habits.length > 0 ? (
                    habits.map((habit: Habit) => (
                        <li className="flex items-center justify-between mt-2" key={habit._id}>
                            <span className="text-black">{habit.title}</span>
                            <div className="flex items-center space-x-2">
                                <progress
                                    className="w-24"
                                    value={calculateProgress(habit.days)}
                                    max="100"
                                ></progress>
                                <button
                                    className="px-2 py-1 text-sm text-white bg-blue-500 rounded"
                                    onClick={() => handleMarkAsDone(habit._id, dispatch, user ? user.token : '')}
                                >
                                    {status[habit._id] === "pending" ? "Processing" : "Mark as Done"}
                                </button>
                                {status[habit._id] === "failed" && (
                                    <span className="text-red-500">{error[habit._id]}</span>
                                )}
                                {status[habit._id] === "success" && (
                                    <span className="text-green-500">Already marked as done!</span>
                                )}
                            </div>
                        </li>
                    ))
                ) : (
                    <li className="text-gray-500">No habits available.</li>
                )}
            </ul>

            {/* Formulario para agregar hábito */}
            <div className="mt-8">
                <h2 className="text-xl font-bold mb-4 text-black">Add New Habit</h2>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700">Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
                    />
                </div>

                <button
                    onClick={handleAddHabit}
                    className="px-4 py-2 bg-green-500 text-white rounded-md">
                    Add
                </button>
            </div>
        </div>
    );
}