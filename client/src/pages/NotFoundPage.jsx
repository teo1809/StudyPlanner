import { Box, Typography, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ErrorOutlineIcon } from '../components/Icons';

export default function NotFoundPage() {
  return (
    <Box
      sx={{
        textAlign: 'center',
        py: 8,
        px: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <ErrorOutlineIcon color="action" sx={{ fontSize: 64 }} />
      <Typography variant="h4">404 — Page Not Found</Typography>
      <Typography color="text.secondary" maxWidth={420}>
        The page you are looking for does not exist or has been moved.
      </Typography>
      <Button variant="contained" component={RouterLink} to="/" sx={{ mt: 1 }}>
        Back to Dashboard
      </Button>
    </Box>
  );
}