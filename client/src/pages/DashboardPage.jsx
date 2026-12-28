import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Button,
  Stack,
  Alert,
  Snackbar,
} from '@mui/material';
import { useStudy } from '../hooks/useStudy';
import { getDeadlineStatus } from '../utils/dateUtils';
import SummaryCard from '../components/SummaryCard';
import TaskItem from '../components/TaskItem';
import {
  WarningIcon,
  ScheduleIcon,
  CheckCircleIcon,
  AssignmentIcon,
  AddIcon,
} from '../components/Icons';

export default function DashboardPage() {
  const { state, toggleTask } = useStudy();
  const { tasks, modules } = state;
  const [toastMessage, setToastMessage] = useState('');

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const overdue = tasks.filter(
      (t) => !t.completed && getDeadlineStatus(t.dueDate, false).status === 'overdue'
    ).length;
    const dueSoon = tasks.filter(
      (t) => !t.completed && getDeadlineStatus(t.dueDate, false).status === 'due-soon'
    ).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, overdue, dueSoon, completionRate };
  }, [tasks]);

  const urgentTasks = useMemo(() => {
    return tasks
      .filter((t) => !t.completed)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const moduleMap = useMemo(() => {
    return Object.fromEntries(modules.map((m) => [m.id, m]));
  }, [modules]);

  const handleToggleTask = async (id) => {
    try {
      await toggleTask(id);
    } catch (err) {
      setToastMessage(err.message || 'Could not update task status.');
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
            Academic Overview
          </Typography>
          <Typography color="text.secondary">
            Track upcoming deadlines, revision sessions, and module completion.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          component={RouterLink}
          to="/assignments"
        >
          Manage Assignments
        </Button>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Overdue"
            value={stats.overdue}
            subtitle={stats.overdue === 1 ? '1 task needs attention' : 'Tasks past deadline'}
            icon={<WarningIcon />}
            color="error.main"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Due Soon (7 days)"
            value={stats.dueSoon}
            subtitle="Upcoming within a week"
            icon={<ScheduleIcon />}
            color="warning.main"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Completed"
            value={`${stats.completed} / ${stats.total}`}
            subtitle="Finished tasks & sessions"
            icon={<CheckCircleIcon />}
            color="success.main"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Overall Progress"
            value={`${stats.completionRate}%`}
            subtitle="Total syllabus workload"
            icon={<AssignmentIcon />}
            color="primary.main"
          />
        </Grid>
      </Grid>

      {/* Overall Progress Bar */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              Overall Completion Progress
            </Typography>
            <Typography variant="subtitle1" fontWeight={700} color="primary">
              {stats.completionRate}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={stats.completionRate}
            aria-label="Overall assignment completion progress"
            sx={{ height: 10, borderRadius: 5 }}
          />
        </CardContent>
      </Card>

      {/* Main Two-Column Section: Priority Queue & Module Breakdown */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Typography variant="h6" gutterBottom>
            Up Next & Overdue
          </Typography>
          {urgentTasks.length === 0 ? (
            <Alert severity="success">
              All caught up! You have no pending assignments or revision sessions.
            </Alert>
          ) : (
            <Stack spacing={1.5}>
              {urgentTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  module={moduleMap[task.moduleId]}
                  onToggle={handleToggleTask}
                />
              ))}
            </Stack>
          )}
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Typography variant="h6" gutterBottom>
            Progress by Module
          </Typography>
          <Card>
            <CardContent>
              {modules.length === 0 ? (
                <Typography color="text.secondary" variant="body2">
                  No modules added yet. Visit the Modules page to create one.
                </Typography>
              ) : (
                <Stack spacing={2.5}>
                  {modules.map((mod) => {
                    const modTasks = tasks.filter((t) => t.moduleId === mod.id);
                    const modDone = modTasks.filter((t) => t.completed).length;
                    const pct =
                      modTasks.length > 0 ? Math.round((modDone / modTasks.length) * 100) : 0;
                    const displayTitle = mod.title || mod.name;

                    return (
                      <Box key={mod.id}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                          <Typography variant="body2" fontWeight={600}>
                            {mod.code} — {displayTitle}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {modDone}/{modTasks.length} ({pct}%)
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={pct}
                          aria-label={`${displayTitle} completion progress`}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            '& .MuiLinearProgress-bar': {
                              backgroundColor: mod.color,
                            },
                          }}
                        />
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage('')}
        message={toastMessage}
      />
    </Box>
  );
}