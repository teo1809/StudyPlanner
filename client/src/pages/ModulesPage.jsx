import { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  LinearProgress,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
  Stack,
  Alert,
  Snackbar,
} from '@mui/material';
import { useStudy } from '../hooks/useStudy';
import { AddIcon, EditIcon, DeleteIcon } from '../components/Icons';

const MODULE_COLORS = [
  { label: 'Indigo', value: '#3f51b5' },
  { label: 'Teal', value: '#00897b' },
  { label: 'Deep Orange', value: '#e65100' },
  { label: 'Purple', value: '#6a1b9a' },
  { label: 'Crimson', value: '#c62828' },
  { label: 'Blue', value: '#1565c0' },
];

export default function ModulesPage() {
  const { state, addModule, updateModule, deleteModule } = useStudy();
  const { modules, tasks } = state;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Controlled form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [credits, setCredits] = useState('15');
  const [color, setColor] = useState(MODULE_COLORS[0].value);
  const [errors, setErrors] = useState({});

  const taskStatsByModule = useMemo(() => {
    const map = {};
    for (const mod of modules) {
      const modTasks = tasks.filter((t) => t.moduleId === mod.id);
      const completed = modTasks.filter((t) => t.completed).length;
      map[mod.id] = {
        total: modTasks.length,
        completed,
        percent: modTasks.length > 0 ? Math.round((completed / modTasks.length) * 100) : 0,
      };
    }
    return map;
  }, [modules, tasks]);

  const handleOpenAdd = () => {
    setEditingModule(null);
    setCode('');
    setName('');
    setCredits('15');
    setColor(MODULE_COLORS[modules.length % MODULE_COLORS.length].value);
    setErrors({});
    setFormError('');
    setDialogOpen(true);
  };

  const handleOpenEdit = (mod) => {
    setEditingModule(mod);
    setCode(mod.code);
    setName(mod.title || mod.name || '');
    setCredits(String(mod.credits ?? 15));
    setColor(mod.color || MODULE_COLORS[0].value);
    setErrors({});
    setFormError('');
    setDialogOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();
    const numericCredits = Number(credits);

    if (!trimmedCode) {
      nextErrors.code = 'Module code is required (e.g., CS301).';
    } else if (trimmedCode.length < 2 || trimmedCode.length > 12) {
      nextErrors.code = 'Code must be between 2 and 12 characters.';
    } else {
      const duplicate = modules.some(
        (m) => m.code.toUpperCase() === trimmedCode && m.id !== editingModule?.id
      );
      if (duplicate) {
        nextErrors.code = 'A module with this code already exists.';
      }
    }

    if (!trimmedName) {
      nextErrors.name = 'Module name is required.';
    } else if (trimmedName.length < 3) {
      nextErrors.name = 'Name must be at least 3 characters.';
    }

    if (!Number.isFinite(numericCredits) || numericCredits < 0 || numericCredits > 120) {
      nextErrors.credits = 'Enter valid credits (0–120).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const cleanName = name.trim();
    const payload = {
      ...(editingModule ? { id: editingModule.id } : {}),
      code: code.trim().toUpperCase(),
      title: cleanName,
      name: cleanName,
      credits: Number(credits),
      color,
    };

    setSubmitting(true);
    setFormError('');
    try {
      if (editingModule) {
        await updateModule(payload);
        setToastMessage('Module updated.');
      } else {
        await addModule(payload);
        setToastMessage('Module added.');
      }
      setDialogOpen(false);
    } catch (err) {
      setFormError(err.message || 'Could not save module.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteModule(deleteTarget.id);
      setDeleteTarget(null);
      setToastMessage('Module and its linked tasks removed.');
    } catch (err) {
      setToastMessage(err.message || 'Failed to delete module.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" component="h2">
            Modules
          </Typography>
          <Typography color="text.secondary">
            Organise your university courses, credits, and per-module completion rates.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenAdd}>
          Add Module
        </Button>
      </Box>

      {modules.length === 0 ? (
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" onClick={handleOpenAdd}>
              Create Module
            </Button>
          }
        >
          No modules yet. Add your Year 3 modules to start assigning coursework and revision sessions.
        </Alert>
      ) : (
        <Grid container spacing={2.5}>
          {modules.map((mod) => {
            const stat = taskStatsByModule[mod.id] || { total: 0, completed: 0, percent: 0 };
            const displayTitle = mod.title || mod.name;

            return (
              <Grid key={mod.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderTop: 5,
                    borderTopColor: mod.color,
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 1,
                      }}
                    >
                      <Chip
                        label={mod.code}
                        size="small"
                        sx={{
                          bgcolor: `${mod.color}18`,
                          color: mod.color,
                          fontWeight: 700,
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        {mod.credits ?? 15} Credits
                      </Typography>
                    </Box>

                    <Typography variant="h6" component="h3" sx={{ mb: 2 }}>
                      {displayTitle}
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">
                        Tasks completed
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {stat.completed} / {stat.total} ({stat.percent}%)
                      </Typography>
                    </Box>

                    <LinearProgress
                      variant="determinate"
                      value={stat.percent}
                      aria-label={`${displayTitle} progress`}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: mod.color,
                        },
                      }}
                    />
                  </CardContent>

                  <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 1.5 }}>
                    <Tooltip title="Edit module">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenEdit(mod)}
                        aria-label={`Edit module ${mod.code}`}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete module">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteTarget(mod)}
                        aria-label={`Delete module ${mod.code}`}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Add / Edit Module Dialog */}
      <Dialog open={dialogOpen} onClose={() => !submitting && setDialogOpen(false)} fullWidth maxWidth="xs">
        <form onSubmit={handleSubmit} noValidate>
          <DialogTitle>{editingModule ? 'Edit Module' : 'New Module'}</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2.5} sx={{ mt: 0.5 }}>
              {formError && <Alert severity="error">{formError}</Alert>}

              <TextField
                label="Module Code"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (errors.code) setErrors((prev) => ({ ...prev, code: '' }));
                }}
                error={Boolean(errors.code)}
                helperText={errors.code || 'e.g., CS301'}
                required
                fullWidth
                autoFocus
              />

              <TextField
                label="Module Name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                error={Boolean(errors.name)}
                helperText={errors.name || 'e.g., Modern Web Applications'}
                required
                fullWidth
              />

              <TextField
                label="Credits"
                type="number"
                value={credits}
                onChange={(e) => {
                  setCredits(e.target.value);
                  if (errors.credits) setErrors((prev) => ({ ...prev, credits: '' }));
                }}
                error={Boolean(errors.credits)}
                helperText={errors.credits}
                slotProps={{ htmlInput: { min: 0, max: 120 } }}
                fullWidth
              />

              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Badge Colour
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {MODULE_COLORS.map((item) => (
                    <Button
                      key={item.value}
                      type="button"
                      size="small"
                      variant={color === item.value ? 'contained' : 'outlined'}
                      onClick={() => setColor(item.value)}
                      sx={{
                        minWidth: 0,
                        px: 1.5,
                        borderColor: item.value,
                        bgcolor: color === item.value ? item.value : 'transparent',
                        color: color === item.value ? '#fff' : item.value,
                        '&:hover': {
                          bgcolor: color === item.value ? item.value : `${item.value}15`,
                          borderColor: item.value,
                        },
                      }}
                    >
                      {item.label}
                    </Button>
                  ))}
                </Stack>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setDialogOpen(false)} color="inherit" disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Saving...' : editingModule ? 'Save Changes' : 'Add Module'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => !submitting && setDeleteTarget(null)}>
        <DialogTitle>Delete Module {deleteTarget?.code}?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deleting <strong>{deleteTarget?.title || deleteTarget?.name}</strong> will also delete{' '}
            <strong>{taskStatsByModule[deleteTarget?.id]?.total || 0}</strong> linked assignment(s).
            This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} color="inherit" disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained" disabled={submitting}>
            {submitting ? 'Deleting...' : 'Delete Module'}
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