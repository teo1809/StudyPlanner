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
  const { state, dispatch } = useStudy();
  const { modules, tasks, preferences } = state;

  const [confirmAction, setConfirmAction] = useState(null); // 'reset' | 'clear' | null
  const [toastMessage, setToastMessage] = useState('');

  const isDarkMode = preferences?.themeMode === 'dark';

  const handleToggleTheme = () => {
    dispatch({
      type: 'SET_THEME_MODE',
      payload: isDarkMode ? 'light' : 'dark',
    });
    setToastMessage(`Switched to ${isDarkMode ? 'Light' : 'Dark'} theme.`);
  };

  const handleConfirmDataAction = () => {
    if (confirmAction === 'reset') {
      dispatch({ type: 'RESET_DEMO_DATA' });
      setToastMessage('Sample academic data restored.');
    } else if (confirmAction === 'clear') {
      dispatch({ type: 'CLEAR_ALL_DATA' });
      setToastMessage('All modules and tasks cleared.');
    }
    setConfirmAction(null);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 720 }}>
      <Box>
        <Typography variant="h4" component="h2">
          Settings
        </Typography>
        <Typography color="text.secondary">
          Customise appearance and manage your locally stored planner data.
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
                inputProps={{ 'aria-label': 'Toggle dark mode' }}
              />
            }
            label={isDarkMode ? 'Dark Mode Enabled' : 'Light Mode Enabled'}
          />
        </CardContent>
      </Card>

      {/* Local Data Management */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Local Storage & Demo Data
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            All modules, assignments, and settings are stored privately in your browser&apos;s{' '}
            <code>localStorage</code> with no external server required. Currently storing{' '}
            <strong>{modules.length}</strong> module(s) and <strong>{tasks.length}</strong> task(s).
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Button variant="outlined" onClick={() => setConfirmAction('reset')}>
              Restore Demo Seed Data
            </Button>
            <Button variant="outlined" color="error" onClick={() => setConfirmAction('clear')}>
              Clear All Data
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={Boolean(confirmAction)} onClose={() => setConfirmAction(null)}>
        <DialogTitle>
          {confirmAction === 'reset' ? 'Restore Sample Data?' : 'Clear All Planner Data?'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {confirmAction === 'reset'
              ? 'This will replace your current modules and tasks with the original starter academic dataset.'
              : 'This will permanently delete all modules and assignments from localStorage so you can start from an empty planner.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmAction(null)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDataAction}
            color={confirmAction === 'clear' ? 'error' : 'primary'}
            variant="contained"
          >
            Confirm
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