import { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
  Button,
  Stack,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
} from '@mui/material';
import { useStudy } from '../hooks/useStudy';

export default function SettingsPage() {
  const { state, setThemeMode, resetDemoData, clearAllData } = useStudy();
  const { modules, tasks, revisionSessions = [], preferences } = state;

  const [confirmAction, setConfirmAction] = useState(null); // 'reset' | 'clear' | null
  const [toastMessage, setToastMessage] = useState('');
  const [working, setWorking] = useState(false);

  const isDarkMode = preferences?.themeMode === 'dark';

  const handleToggleTheme = () => {
    setThemeMode(isDarkMode ? 'light' : 'dark');
    setToastMessage(`Switched to ${isDarkMode ? 'Light' : 'Dark'} theme.`);
  };

  const handleConfirmDataAction = async () => {
    setWorking(true);
    try {
      if (confirmAction === 'reset') {
        await resetDemoData();
        setToastMessage('Sample academic data restored in PostgreSQL.');
      } else if (confirmAction === 'clear') {
        await clearAllData();
        setToastMessage('All modules, assignments, and sessions cleared.');
      }
      setConfirmAction(null);
    } catch (err) {
      setToastMessage(err.message || 'Operation failed.');
    } finally {
      setWorking(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 720 }}>
      <Box>
        <Typography variant="h4" component="h2">
          Settings
        </Typography>
        <Typography color="text.secondary">
          Customise appearance and manage your PostgreSQL planner data.
        </Typography>
      </Box>

      {/* Appearance Settings */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Appearance
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Choose between a bright daylight workspace or a low-glare dark theme. Your choice is
            saved automatically in this browser.
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={isDarkMode}
                onChange={handleToggleTheme}
                slotProps={{ input: { 'aria-label': 'Toggle dark mode' } }}
              />
            }
            label={isDarkMode ? 'Dark Mode Enabled' : 'Light Mode Enabled'}
          />
        </CardContent>
      </Card>

      {/* Database & Demo Data Management */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            PostgreSQL Database & Demo Data
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            All modules, assignments, and revision sessions are stored in your local PostgreSQL
            database via the Express API. Currently storing <strong>{modules.length}</strong>{' '}
            module(s), <strong>{tasks.length}</strong> assignment(s), and{' '}
            <strong>{revisionSessions.length}</strong> revision session(s).
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Button variant="outlined" onClick={() => setConfirmAction('reset')} disabled={working}>
              Restore Demo Seed Data
            </Button>
            <Button
              variant="outlined"
              color="error"
              onClick={() => setConfirmAction('clear')}
              disabled={working}
            >
              Clear All Data
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={Boolean(confirmAction)} onClose={() => !working && setConfirmAction(null)}>
        <DialogTitle>
          {confirmAction === 'reset' ? 'Restore Sample Data?' : 'Clear All Planner Data?'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {confirmAction === 'reset'
              ? 'This will replace the current database records with the starter academic term dataset.'
              : 'This will permanently delete all modules, assignments, and revision sessions from PostgreSQL so you can start from an empty planner.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmAction(null)} color="inherit" disabled={working}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDataAction}
            color={confirmAction === 'clear' ? 'error' : 'primary'}
            variant="contained"
            disabled={working}
          >
            {working ? 'Processing...' : 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage('')}
        message={toastMessage}
      />
    </Box>
  );
}