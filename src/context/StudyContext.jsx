import { useReducer, useEffect } from 'react';
import { StudyContext } from './studyContextInstance';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { initialModules, getInitialTasks } from '../data/seedData';

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const getDefaultState = () => ({
  modules: initialModules,
  tasks: getInitialTasks(),
  preferences: { themeMode: 'light' },
});

function studyReducer(state, action) {
  switch (action.type) {
    case 'ADD_TASK': {
      const newTask = {
        ...action.payload,
        id: generateId('task'),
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
        id: generateId('mod'),
      };
      return {
        ...state,
        modules: [...state.modules, newModule],
      };
    }

    case 'UPDATE_MODULE': {
      return {
        ...state,
        modules: state.modules.map((mod) =>
          mod.id === action.payload.id ? { ...mod, ...action.payload } : mod
        ),
      };
    }

    case 'DELETE_MODULE': {
      return {
        ...state,
        modules: state.modules.filter((mod) => mod.id !== action.payload),
        tasks: state.tasks.filter((task) => task.moduleId !== action.payload),
      };
    }

    case 'SET_THEME_MODE': {
      return {
        ...state,
        preferences: {
          ...state.preferences,
          themeMode: action.payload,
        },
      };
    }

    case 'RESET_DEMO_DATA': {
      return {
        ...getDefaultState(),
        preferences: state.preferences || { themeMode: 'light' },
      };
    }

    case 'CLEAR_ALL_DATA': {
      return {
        modules: [],
        tasks: [],
        preferences: state.preferences || { themeMode: 'light' },
      };
    }

    default:
      return state;
  }
}

export function StudyProvider({ children }) {
  const [storedData, setStoredData] = useLocalStorage('study_planner_data_v1', getDefaultState());
  const [state, dispatch] = useReducer(studyReducer, storedData);

  useEffect(() => {
    setStoredData(state);
  }, [state, setStoredData]);

  return (
    <StudyContext.Provider value={{ state, dispatch }}>
      {children}
    </StudyContext.Provider>
  );
}