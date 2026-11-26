import { createContext, useContext } from 'react'

const ThemeContext = createContext('theme-guest')

export const ThemeProvider = ThemeContext.Provider

export const useThemeClass = () => useContext(ThemeContext)
