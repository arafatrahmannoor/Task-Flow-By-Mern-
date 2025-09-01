// Frontend API Client for TaskFlow Backend
// This file provides ready-to-use functions and React hooks for frontend integration

// =============================================================================
// API CLIENT CONFIGURATION
// =============================================================================

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// API client with error handling
class TaskFlowAPI {
  constructor(baseURL = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }

  // Task operations
  async getAllTasks(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/tasks${queryString ? `?${queryString}` : ''}`);
  }

  async getTaskById(id) {
    return this.request(`/tasks/${id}`);
  }

  async createTask(taskData) {
    return this.request('/tasks', {
      method: 'POST',
      body: taskData,
    });
  }

  async updateTask(id, updates) {
    return this.request(`/tasks/${id}`, {
      method: 'PATCH',
      body: updates,
    });
  }

  async deleteTask(id) {
    return this.request(`/tasks/${id}`, {
      method: 'DELETE',
    });
  }

  async toggleTaskCompletion(id) {
    return this.request(`/tasks/${id}/toggle`, {
      method: 'PATCH',
    });
  }

  async getTasksStats() {
    return this.request('/tasks/stats');
  }

  async bulkUpdateTasks(taskIds, updates) {
    return this.request('/tasks/bulk', {
      method: 'PATCH',
      body: { taskIds, updates },
    });
  }

  async bulkDeleteTasks(taskIds) {
    return this.request('/tasks/bulk', {
      method: 'DELETE',
      body: { taskIds },
    });
  }
}

// Create default API instance
const taskAPI = new TaskFlowAPI();

// =============================================================================
// REACT HOOKS
// =============================================================================

// React hooks for easy frontend integration
import { useState, useEffect, useCallback } from 'react';

// Hook for managing tasks with CRUD operations
export const useTasks = (initialParams = {}) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  const fetchTasks = useCallback(async (params = initialParams) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await taskAPI.getAllTasks(params);
      setTasks(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [initialParams]);

  const createTask = async (taskData) => {
    try {
      const response = await taskAPI.createTask(taskData);
      setTasks(prev => [response.data, ...prev]);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateTask = async (id, updates) => {
    try {
      const response = await taskAPI.updateTask(id, updates);
      setTasks(prev => prev.map(task => 
        task.id === id ? response.data : task
      ));
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteTask = async (id) => {
    try {
      await taskAPI.deleteTask(id);
      setTasks(prev => prev.filter(task => task.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const toggleTask = async (id) => {
    try {
      const response = await taskAPI.toggleTaskCompletion(id);
      setTasks(prev => prev.map(task => 
        task.id === id ? response.data : task
      ));
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const bulkUpdate = async (taskIds, updates) => {
    try {
      await taskAPI.bulkUpdateTasks(taskIds, updates);
      await fetchTasks(); // Refresh the list
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const bulkDelete = async (taskIds) => {
    try {
      await taskAPI.bulkDeleteTasks(taskIds);
      setTasks(prev => prev.filter(task => !taskIds.includes(task.id)));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    loading,
    error,
    pagination,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
    bulkUpdate,
    bulkDelete,
    refresh: fetchTasks,
  };
};

// Hook for task statistics
export const useTaskStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await taskAPI.getTasksStats();
      setStats(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refresh: fetchStats,
  };
};

// Hook for individual task management
export const useTask = (taskId) => {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTask = useCallback(async () => {
    if (!taskId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await taskAPI.getTaskById(taskId);
      setTask(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  const updateTask = async (updates) => {
    try {
      const response = await taskAPI.updateTask(taskId, updates);
      setTask(response.data);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  useEffect(() => {
    fetchTask();
  }, [fetchTask]);

  return {
    task,
    loading,
    error,
    updateTask,
    refresh: fetchTask,
  };
};

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

// Form validation helpers
export const validateTask = (taskData) => {
  const errors = {};

  if (!taskData.title || taskData.title.trim().length === 0) {
    errors.title = 'Task title is required';
  } else if (taskData.title.length > 200) {
    errors.title = 'Title cannot exceed 200 characters';
  }

  if (taskData.description && taskData.description.length > 1000) {
    errors.description = 'Description cannot exceed 1000 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Task filtering helpers
export const filterTasks = (tasks, filters) => {
  return tasks.filter(task => {
    // Filter by completion status
    if (filters.completed !== undefined && task.completed !== filters.completed) {
      return false;
    }

    // Filter by search term
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      return (
        task.title.toLowerCase().includes(searchTerm) ||
        task.description.toLowerCase().includes(searchTerm)
      );
    }

    return true;
  });
};

// Task sorting helpers
export const sortTasks = (tasks, sortBy = 'createdAt', sortOrder = 'desc') => {
  return [...tasks].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];

    // Handle date sorting
    if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
      aValue = new Date(aValue);
      bValue = new Date(bValue);
    }

    // Handle string sorting
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });
};

// Date formatting helpers
export const formatDate = (dateString, format = 'short') => {
  const date = new Date(dateString);
  
  switch (format) {
    case 'short':
      return date.toLocaleDateString();
    case 'long':
      return date.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    case 'time':
      return date.toLocaleTimeString();
    case 'datetime':
      return date.toLocaleString();
    case 'relative':
      return getRelativeTime(date);
    default:
      return date.toLocaleDateString();
  }
};

const getRelativeTime = (date) => {
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  
  return formatDate(date, 'short');
};

// =============================================================================
// EXPORTS
// =============================================================================

export { taskAPI, TaskFlowAPI };

// Default export for convenience
export default {
  api: taskAPI,
  hooks: {
    useTasks,
    useTaskStats,
    useTask,
  },
  utils: {
    validateTask,
    filterTasks,
    sortTasks,
    formatDate,
  },
};
