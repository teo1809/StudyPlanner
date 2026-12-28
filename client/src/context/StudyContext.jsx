import { useState, useEffect, useCallback } from 'react';
import { StudyContext } from './studyContextInstance';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { studyApi } from '../api/studyApi';

export function StudyProvider({ children }) {
  const [preferences, setPreferences] = useLocalStorage('study_planner_prefs_v1', {
    themeMode: 'light',
  });

  const [modules, setModules] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [revisionSessions, setRevisionSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

 const refreshAll = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [modsData, tasksData, sessionsData] = await Promise.all([
        studyApi.getModules(),
        studyApi.getAssignments({ limit: 100 }),
        studyApi.getRevisionSessions(),
      ]);
      setModules(modsData);
      setTasks(tasksData);
      setRevisionSessions(sessionsData);
    } catch (err) {
      setApiError(err.message || 'Failed to load data from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const [modsData, tasksData, sessionsData] = await Promise.all([
          studyApi.getModules(),
          studyApi.getAssignments({ limit: 100 }),
          studyApi.getRevisionSessions(),
        ]);
        if (!active) return;
        setModules(modsData);
        setTasks(tasksData);
        setRevisionSessions(sessionsData);
        setApiError(null);
      } catch (err) {
        if (!active) return;
        setApiError(err.message || 'Failed to load data from server.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitialData();

    return () => {
      active = false;
    };
  }, []);

  const setThemeMode = useCallback(
    (mode) => {
      setPreferences((prev) => ({ ...prev, themeMode: mode }));
    },
    [setPreferences]
  );

  // Tasks (Assignments) CRUD
  const addTask = async (payload) => {
    const created = await studyApi.createAssignment(payload);
    setTasks((prev) => [created, ...prev]);
    return created;
  };

  const updateTask = async (payload) => {
    const { id, ...rest } = payload;
    const updated = await studyApi.updateAssignment(id, rest);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    return updated;
  };

  const toggleTask = async (id) => {
    const updated = await studyApi.toggleAssignment(id);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    if (updated.completed) {
      setRevisionSessions((prev) =>
        prev.map((s) => (s.assignmentId === id ? { ...s, completed: true } : s))
      );
    }
    return updated;
  };

  const deleteTask = async (id) => {
    await studyApi.deleteAssignment(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setRevisionSessions((prev) =>
      prev.map((s) => (s.assignmentId === id ? { ...s, assignmentId: null } : s))
    );
  };

  // Modules CRUD
  const addModule = async (payload) => {
    const created = await studyApi.createModule({
      code: payload.code,
      title: payload.title || payload.name,
      credits: payload.credits,
      color: payload.color,
    });
    setModules((prev) => [...prev, created].sort((a, b) => a.code.localeCompare(b.code)));
    return created;
  };

  const updateModule = async (payload) => {
    const { id, name, title, ...rest } = payload;
    const updated = await studyApi.updateModule(id, {
      ...rest,
      title: title || name,
    });
    setModules((prev) => prev.map((m) => (m.id === id ? updated : m)));
    setTasks((prev) =>
      prev.map((t) => (t.moduleId === id ? { ...t, module: updated } : t))
    );
    return updated;
  };

  const deleteModule = async (id) => {
    await studyApi.deleteModule(id);
    setModules((prev) => prev.filter((m) => m.id !== id));
    setTasks((prev) => prev.filter((t) => t.moduleId !== id));
    setRevisionSessions((prev) => prev.filter((s) => s.moduleId !== id));
  };

  // Revision Sessions CRUD
  const addRevisionSession = async (payload) => {
    const created = await studyApi.createRevisionSession(payload);
    setRevisionSessions((prev) => [created, ...prev]);
    return created;
  };

  const toggleRevisionSession = async (id) => {
    const updated = await studyApi.toggleRevisionSession(id);
    setRevisionSessions((prev) => prev.map((s) => (s.id === id ? updated : s)));
    return updated;
  };

  const deleteRevisionSession = async (id) => {
    await studyApi.deleteRevisionSession(id);
    setRevisionSessions((prev) => prev.filter((s) => s.id !== id));
  };

  // Demo Reset & Clear All
  const resetDemoData = async () => {
    await studyApi.resetDemoData();
    await refreshAll();
  };

  const clearAllData = async () => {
    await studyApi.clearAllData();
    setModules([]);
    setTasks([]);
    setRevisionSessions([]);
  };

  const value = {
    state: {
      modules,
      tasks,
      revisionSessions,
      preferences,
    },
    loading,
    apiError,
    clearApiError: () => setApiError(null),
    refreshAll,
    setThemeMode,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    addModule,
    updateModule,
    deleteModule,
    addRevisionSession,
    toggleRevisionSession,
    deleteRevisionSession,
    resetDemoData,
    clearAllData,
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}