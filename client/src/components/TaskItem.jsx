import {
  Card,
  CardContent,
  Box,
  Checkbox,
  Typography,
  Chip,
  IconButton,
  Stack,
  Tooltip,
} from '@mui/material';
import { EditIcon, DeleteIcon } from './Icons';
import { getDeadlineStatus, formatDisplayDate } from '../utils/dateUtils';

const priorityColors = {
  High: 'error',
  Medium: 'warning',
  Low: 'info',
};

export default function TaskItem({ task, module, onToggle, onEdit, onDelete }) {
  const deadlineInfo = getDeadlineStatus(task.dueDate, task.completed);

  return (
    <Card
      sx={{
        opacity: task.completed ? 0.72 : 1,
        transition: 'opacity 0.2s ease',
        borderLeft: 5,
        borderLeftColor: module?.color || 'primary.main',
      }}
    >
      <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <Checkbox
            checked={task.completed}
            onChange={() => onToggle(task.id)}
            slotProps={{
              input: {
                'aria-label': `Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`,
              },
            }}
            sx={{ mt: -0.5 }}
          />

          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <Typography
                variant="subtitle1"
                fontWeight={600}
                sx={{
                  textDecoration: task.completed ? 'line-through' : 'none',
                  wordBreak: 'break-word',
                }}
              >
                {task.title}
              </Typography>

              <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap' }} useFlexGap>
                {module && (
                  <Chip
                    label={module.code}
                    size="small"
                    sx={{
                      bgcolor: `${module.color}18`,
                      color: module.color,
                      fontWeight: 600,
                    }}
                  />
                )}
                <Chip label={task.type} size="small" variant="outlined" />
                <Chip
                  label={task.priority}
                  size="small"
                  color={priorityColors[task.priority] || 'default'}
                />
                <Chip
                  label={deadlineInfo.label}
                  size="small"
                  color={deadlineInfo.color}
                  variant={deadlineInfo.status === 'overdue' ? 'filled' : 'outlined'}
                />
              </Stack>
            </Box>

            {task.notes && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {task.notes}
              </Typography>
            )}

            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              Due: {formatDisplayDate(task.dueDate)}
            </Typography>
          </Box>

          {(onEdit || onDelete) && (
            <Stack direction="row" spacing={0.5}>
              {onEdit && (
                <Tooltip title="Edit task">
                  <IconButton
                    size="small"
                    onClick={() => onEdit(task)}
                    aria-label={`Edit "${task.title}"`}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
              {onDelete && (
                <Tooltip title="Delete task">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => onDelete(task.id)}
                    aria-label={`Delete "${task.title}"`}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}