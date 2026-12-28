import { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  MenuItem,
  Stack,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import { useStudy } from '../hooks/useStudy';
import { getDeadlineStatus } from '../utils/dateUtils';
import TaskItem from '../components/TaskItem';
import TaskFormDialog from '../components/TaskFormDialog';
import { AddIcon } from '../components/Icons';

export default function AssignmentsPage() {
  const { state, addTask, updateTask, toggleTask, deleteTask } = useStudy();
  const { tasks, modules } = state;

  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deadlineFilter, setDeadlineFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const moduleMap = useMemo(
    () => Object.fromEntries(modules.map((m) => [m.id, m])),
    [modules]
  );

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (
          searchQuery.trim() &&
          !task.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) &&
          !(task.notes || '').toLowerCase().includes(searchQuery.trim().toLowerCase())
        ) {
          return false;
        }
        if (moduleFilter !== 'all' && task.moduleId !== moduleFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
        if (statusFilter === 'pending' && task.completed) return false;

        if (deadlineFilter !== 'all') {
          const info = getDeadlineStatus(task.dueDate, task.completed);
          if (deadlineFilter === 'overdue' && info.status !== 'overdue') return false;
          if (deadlineFilter === 'due-soon' && info.status !== 'due-soon') return false;
          if (deadlineFilter === 'upcoming' && info.status !== 'upcoming') return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
  }, [tasks, searchQuery, moduleFilter, priorityFilter, statusFilter, deadlineFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    moduleFilter !== 'all' ||
    priorityFilter !== 'all' ||
    statusFilter !== 'all' ||
    deadlineFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setModuleFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
    setDeadlineFilter('all');
  };

  const handleOpenAdd = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleSaveTask = async (taskPayload) => {
    if (taskPayload.id) {
      await updateTask(taskPayload);
      setToastMessage('Task updated successfully.');
    } else {
      await addTask(taskPayload);
      setToastMessage('New task added.');
    }
  };

  const handleToggleTask = async (id) => {
    try {
      await toggleTask(id);
    } catch (err) {
      setToastMessage(err.message || 'Could not update task status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteTask(deleteId);
      setDeleteId(null);
      setToastMessage('Task deleted.');
    } catch (err) {
      setToastMessage(err.message || 'Failed to delete task.');
    } finally {
      setDeleting(false);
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
            Assignments & Revision
          </Typography>
          <Typography color="text.secondary">
            Filter, create, and manage coursework deadlines and study sessions.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenAdd}>
          New Task
        </Button>
      </Box>

      {/* Filter Bar */}
      <Card>
        <CardContent>
          <Grid container spacing={2} sx={{ alignItems: 'center' }}>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField
                label="Search tasks"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                size="small"
                fullWidth
                placeholder="Title or notes..."
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 2.25 }}>
              <TextField
                select
                label="Module"
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                size="small"
                fullWidth
              >
                <MenuItem value="all">All Modules</MenuItem>
                {modules.map((mod) => (
                  <MenuItem key={mod.id} value={mod.id}>
                    {mod.code}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 2.25 }}>
              <TextField
                select
                label="Priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                size="small"
                fullWidth
              >
                <MenuItem value="all">All Priorities</MenuItem>
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="Low">Low</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 2.25 }}>
              <TextField
                select
                label="Completion"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                size="small"
                fullWidth
              >
                <MenuItem value="all">All Statuses</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 2.25 }}>
              <TextField
                select
                label="Deadline"
                value={deadlineFilter}
                onChange={(e) => setDeadlineFilter(e.target.value)}
                size="small"
                fullWidth
              >
                <MenuItem value="all">Any Deadline</MenuItem>
                <MenuItem value="overdue">Overdue</MenuItem>
                <MenuItem value="due-soon">Due Soon (7 days)</MenuItem>
                <MenuItem value="upcoming">Upcoming (&gt; 7 days)</MenuItem>
              </TextField>
            </Grid>
          </Grid>

          {hasActiveFilters && (
            <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" color="text.secondary">
                Showing {filteredTasks.length} of {tasks.length} tasks
              </Typography>
              <Button size="small" onClick={resetFilters}>
                Reset Filters
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Task List or Empty State */}
      {tasks.length === 0 ? (
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" onClick={handleOpenAdd}>
              Add First Task
            </Button>
          }
        >
          No assignments or revision sessions yet. Click &ldquo;New Task&rdquo; to get started.
        </Alert>
      ) : filteredTasks.length === 0 ? (
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" onClick={resetFilters}>
              Clear Filters
            </Button>
          }
        >
          No tasks match the current filters.
        </Alert>
      ) : (
        <Stack spacing={1.5}>
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              module={moduleMap[task.moduleId]}
              onToggle={handleToggleTask}
              onEdit={handleOpenEdit}
              onDelete={(id) => setDeleteId(id)}
            />
          ))}
        </Stack>
      )}

      {/* Add / Edit Controlled Form Dialog */}
      <TaskFormDialog
        key={formOpen ? (editingTask?.id || 'new') : 'closed'}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleSaveTask}
        modules={modules}
        initialTask={editingTask}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteId)} onClose={() => !deleting && setDeleteId(null)}>
        <DialogTitle>Delete Task?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This assignment or revision session will be permanently removed from your planner.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)} color="inherit" disabled={deleting}>
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Feedback */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage('')}
        message={toastMessage}
      />
    </Box>
  );
}