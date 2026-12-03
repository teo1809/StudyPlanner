import { useMemo } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, Typography, Card, CardContent } from '@mui/material';
import { StudyProvider } from './context/StudyContext';
import { useStudy } from './hooks/useStudy';
import { getAppTheme } from './theme/theme';
import Layout from './components/Layout';
import NotFoundPage from './pages/NotFoundPage';
import DashboardPage from './pages/DashboardPage';
import AssignmentsPage from './pages/AssignmentsPage';

function PlaceholderView({ title }) {
  const { state } = useStudy();
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          {title}
        </Typography>
        <Typography color="text.secondary">
          Loaded {state.modules.length} modules and {state.tasks.length} tasks from StudyContext & localStorage.
        </Typography>
      </CardContent>
    </Card>
  );
}

function AppRoutes() {
  const { state } = useStudy();
  const theme = useMemo(() => getAppTheme(state.themeMode), [state.themeMode]);

  return (
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="assignments" element={<AssignmentsPage />} />           
            <Route path="modules" element={<PlaceholderView title="Academic Modules" />} />
            <Route path="settings" element={<PlaceholderView title="Settings & Data" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <StudyProvider>
      <AppRoutes />
    </StudyProvider>
  );
}