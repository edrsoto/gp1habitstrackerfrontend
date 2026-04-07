'use client';

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchHabitsThunk } from "../features/habit/habitSlice";
import { addUser, fetchLoginUserThunk, fetchRegisterUserThunk } from "../features/user/userSlice";
import type { RootState, AppDispatch } from '../Redux/store';
import Habits from '@/app/habits';

export default function Home() {
    const dispatch = useDispatch<AppDispatch>();
    const habits = useSelector((state: RootState) => state.habits.habits);
    const user = useSelector((state: RootState) => state.user.user);
    const userStatus = useSelector((state: RootState) => state.user.status);
    const userError = useSelector((state: RootState) => state.user.error);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => {
        const token = localStorage.getItem('habitToken');
        if (token) {
            console.log('Token found in localStorage:', token);
            dispatch(addUser({ token, username: '' }));
        } else {
            // Si no hay token, asegurarse de que no haya usuario en el estado
            dispatch(addUser(null));
        }
        
        // Limpiar datos de simulación local al iniciar
        localStorage.removeItem('localHabits');
    }, [dispatch]);

    useEffect(() => {
        if (user && user.token) {
            localStorage.setItem('habitToken', user.token);
            dispatch(fetchHabitsThunk(user.token));
        }
    }, [user, dispatch]);

    // Efecto para limpiar sesión si no hay token
    useEffect(() => {
        const currentToken = localStorage.getItem('habitToken');
        if (!currentToken && user) {
            console.log('Token eliminado, cerrando sesión');
            dispatch(addUser(null));
        }
    }, [user, dispatch]);

    const handleLogin = () => {
        if (!username || !password) return;
        dispatch(fetchLoginUserThunk({ username, password }));
    };

    const handleRegister = () => {
        if (!username || !password) return;
        dispatch(fetchRegisterUserThunk({ username, password }));
    };

    return (
        <div className="flex flex-col items-center min-h-screen p-8 pb-20 sm:p-20 font-sans bg-gray-100">
            {user ? (
                <Habits habits={habits} />
            ) : (
                <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-md mt-20">
                    <h1 className="mb-6 text-2xl font-bold text-black">Habits Tracker</h1>

                    <div className="mb-4">
                        <label className="mb-1 block text-sm font-medium text-gray-700">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-black shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-black shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
                        />
                    </div>

                    {userError && <p className="mb-4 text-sm text-red-500">{userError}</p>}

                    <div className="flex gap-3">
                        <button
                            onClick={handleLogin}
                            disabled={userStatus === "loading"}
                            className="rounded-md bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {userStatus === "loading" ? "Loading..." : "Login"}
                        </button>
                        <button
                            onClick={handleRegister}
                            disabled={userStatus === "loading"}
                            className="rounded-md bg-green-500 px-4 py-2 text-white hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {userStatus === "loading" ? "Loading..." : "Register"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
