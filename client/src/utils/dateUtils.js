export const getTodayISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getDeadlineStatus = (dueDateStr, completed) => {
  if (completed) {
    return { label: 'Completed', color: 'success', code: 'completed' };
  }

  if (!dueDateStr) {
    return { label: 'No Date', color: 'default', code: 'upcoming' };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = dueDateStr.split('-').map(Number);
  const due = new Date(year, month - 1, day);
  due.setHours(0, 0, 0, 0);

  const diffTime = due.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: 'Overdue', color: 'error', code: 'overdue' };
  }
  if (diffDays <= 7) {
    return {
      label: diffDays === 0 ? 'Due Today' : `Due in ${diffDays}d`,
      color: 'warning',
      code: 'dueSoon',
    };
  }
  return { label: 'Upcoming', color: 'info', code: 'upcoming' };
};

export const formatDisplayDate = (dueDateStr) => {
  if (!dueDateStr) return '';
  const [year, month, day] = dueDateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};