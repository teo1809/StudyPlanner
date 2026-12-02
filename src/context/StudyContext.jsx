import { useReducer, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { initialModules, getInitialTasks } from '../data/seedData';
import { StudyContext } from './studyContextInstance';

const STORAGE_KEY = 'study_planner_data_v1';

const getDefaultState = () => ({
  modules: initialModules,
  tasks: getInitialTasks(),
  themeMode: 'light',
});

function studyReducer(state, action) {
  switch (action.type) {
    case 'ADD_TASK': {
      const newTask = {
        ...action.payload,
        id: `task-${Date.now()}`,
        completed: false,
      };
      return {
        ...state,
        tasks: [newTask, ...state.tasks],
      };
    }

    case 'UPDATE_TASK': {
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.id ? { ...task, ...action.payload } : task
        ),
      };
    }

    case 'TOGGLE_TASK': {
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload ? { ...task, completed: !task.completed } : task
        ),
      };
    }

    case 'DELETE_TASK': {
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };
    }

    case 'ADD_MODULE': {
      const newModule = {
        ...action.payload,
        id: `mod-${Date.now()}`,
      };
      return {
        ...state,
        modules: [...state.modules, newModule],
      };
    }

    case 'DELETE_MODULE': {
      const moduleId = action.payload;
      return {
        ...state,
        modules: state.modules.filter((mod) => mod.id !== moduleId),
        tasks: state.tasks.filter((task) => task.moduleId !== moduleId),
      };
    }

    case 'TOGGLE_THEME': {
      return {
        ...state,
        themeMode: state.themeMode === 'light' ? 'dark' : 'light',
      };
    }

    case 'RESET_DEMO_DATA': {
      return {
        ...getDefaultState(),
        themeMode: state.themeMode,
      };
    }

    case 'CLEAR_ALL_DATA': {
      return {
        modules: [],
        tasks: [],
        themeMode: state.themeMode,
      };
    }

    default:
      return state;
  }
}

export function StudyProvider({ children }) {
  const [persistedData, setPersistedData, storageError, setStorageError] = useLocalStorage(
    STORAGE_KEY,
    getDefaultState
  );

  const [state, dispatch] = useReducer(studyReducer, persistedData);

  useEffect(() => {
    setPersistedData(state);
  }, [state, setPersistedData]);

  return (
    <StudyContext.Provider
      value={{
        state,
        dispatch,
        storageError,
        clearStorageError: () => setStorageError(null),
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}