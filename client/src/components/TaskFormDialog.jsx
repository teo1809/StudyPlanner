import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Button,
  Stack,
  Alert,
} from '@mui/material';

const PRIORITIES = ['High', 'Medium', 'Low'];
const TYPES = ['Assignment', 'Revision', 'Exam Prep', 'Lab'];

const getTodayString = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
};

const toDateInputValue = (value) => {
  if (!value) return getTodayString();
  return String(value).slice(0, 10);
};

export default function TaskFormDialog({ open, onClose, onSave, modules, initialTask = null }) {
  const isEditing = Boolean(initialTask);

  const [formData, setFormData] = useState(() => ({
    title: initialTask?.title || '',
    moduleId: initialTask?.moduleId || modules[0]?.id || '',
    type: initialTask?.type || 'Assignment',
    priority: initialTask?.priority || 'Medium',
    dueDate: toDateInputValue(initialTask?.dueDate),
    notes: initialTask?.notes || '',
  }));

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.title.trim()) {
      nextErrors.title = 'Task title is required.';
    } else if (formData.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    }

    if (!formData.moduleId) {
      nextErrors.moduleId = 'Please select a module.';
    }

    if (!formData.dueDate) {
      nextErrors.dueDate = 'Please choose a due date.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setFormError('');
    try {
      await onSave({
        ...(initialTask ? { id: initialTask.id, completed: initialTask.completed } : {}),
        title: formData.title.trim(),
        moduleId: formData.moduleId,
        type: formData.type,
        priority: formData.priority,
        dueDate: formData.dueDate,
        notes: formData.notes.trim(),
      });
      onClose();
    } catch (err) {
      setFormError(err.message || 'Could not save task.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => !submitting && onClose()} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{isEditing ? 'Edit Task' : 'New Assignment or Revision Session'}</DialogTitle>
        <DialogContent dividers>
          {modules.length === 0 ? (
            <Alert severity="warning">
              You need at least one module before creating an assignment. Go to the Modules page first.
            </Alert>
          ) : (
            <Stack spacing={2.5} sx={{ mt: 0.5 }}>
              {formError && <Alert severity="error">{formError}</Alert>}

              <TextField
                label="Title"
                value={formData.title}
                onChange={handleChange('title')}
                error={Boolean(errors.title)}
                helperText={errors.title || 'e.g., Coursework 2 Report or Week 6 Revision'}
                required
                fullWidth
                autoFocus
              />

              <TextField
                select
                label="Module"
                value={formData.moduleId}
                onChange={handleChange('moduleId')}
                error={Boolean(errors.moduleId)}
                helperText={errors.moduleId}
                required
                fullWidth
              >
                {modules.map((mod) => (
                  <MenuItem key={mod.id} value={mod.id}>
                    {mod.code} — {mod.title || mod.name}
                  </MenuItem>
                ))}
              </TextField>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  select
                  label="Work Type"
                  value={formData.type}
                  onChange={handleChange('type')}
                  fullWidth
                >
                  {TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Priority"
                  value={formData.priority}
                  onChange={handleChange('priority')}
                  fullWidth
                >
                  {PRIORITIES.map((priority) => (
                    <MenuItem key={priority} value={priority}>
                      {priority}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>

              <TextField
                label="Due Date"
                type="date"
                value={formData.dueDate}
                onChange={handleChange('dueDate')}
                error={Boolean(errors.dueDate)}
                helperText={errors.dueDate}
                slotProps={{ inputLabel: { shrink: true } }}
                required
                fullWidth
              />

              <TextField
                label="Notes (optional)"
                value={formData.notes}
                onChange={handleChange('notes')}
                multiline
                rows={3}
                fullWidth
                placeholder="Key chapters, submission link, or focus topics..."
              />
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={modules.length === 0 || submitting}
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Task'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}