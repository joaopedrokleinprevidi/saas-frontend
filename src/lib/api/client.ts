import ky from "ky";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export const api = ky.create({
  prefixUrl: API_URL,
  credentials: "include",
  hooks: {
    beforeRequest: [
      async (request) => {
        // Token is managed via cookies by NextAuth
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("accessToken")
            : null;

        if (token) {
          request.headers.set("Authorization", `Bearer ${token}`);
        }
      },
    ],
    afterResponse: [
      async (_request, _options, response) => {
        if (response.status === 401) {
          // Try to refresh token
          try {
            const refreshResponse = await ky
              .post(`${API_URL}/auth/refresh`, {
                credentials: "include",
              })
              .json<{ accessToken: string }>();

            if (refreshResponse.accessToken) {
              localStorage.setItem("accessToken", refreshResponse.accessToken);
            }
          } catch {
            // Refresh failed, redirect to login
            if (typeof window !== "undefined") {
              localStorage.removeItem("accessToken");
              window.location.href = "/login";
            }
          }
        }
        return response;
      },
    ],
  },
});

export default api;
