import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const initialState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  status: 'idle', // idle | loading | authenticated | anonymous
}

export const useAuthStore = create(
  persist(
    (set) => ({
      ...initialState,

      setSession: ({ token, refreshToken, user }) =>
        set({
          accessToken: token,
          refreshToken,
          user,
          status: 'authenticated',
        }),

      setUser: (user) => set({ user }),

      setStatus: (status) => set({ status }),

      clear: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          status: 'anonymous',
        }),
    }),
    {
      name: 'luxurystay.auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
)
