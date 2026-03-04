import { useState } from 'react'
import { Box, CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Trends from './pages/Trends'
import Anomalies from './pages/Anomalies'

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#4fc3f7',
    },
    background: {
      default: '#0a1929',
      paper: '#0d2137',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
  },
})

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />
      case 'trends': return <Trends />
      case 'anomalies': return <Anomalies />
      default: return <Dashboard />
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
        <Box component="main" sx={{ flexGrow: 1, p: 3, overflow: 'auto' }}>
          {renderPage()}
        </Box>
      </Box>
    </ThemeProvider>
  )
}

export default App