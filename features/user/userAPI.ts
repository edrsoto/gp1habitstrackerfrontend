const BASE_URL = "https://gp1habitstrackerbackend-ash9rw3ym-ess-projects-ecec6cc8.vercel.app";

export const fetchRegisterUser = async (username: string, password: string) => {
    const response = await fetch(`${BASE_URL}/users/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ "username": username, "password": password })
    });
    if (!response.ok) {
        throw new Error("Failed to register user");
    }
    return response;
};

export const fetchLoginUser = async (username: string, password: string) => {
    const response = await fetch(`${BASE_URL}/users/login`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ "username": username, "password": password })
    });
    if (!response.ok) {
        throw new Error("Failed to login user");
    }
    return response;
}