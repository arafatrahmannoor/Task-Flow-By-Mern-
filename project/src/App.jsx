import React, { useState, useEffect } from 'react';
import { ListTodo, RefreshCw, AlertCircle } from 'lucide-react';
import AddTaskForm from './components/AddTaskForm';
import TaskList from './components/TaskList';
import TaskStats from './components/TaskStats';
import { taskAPI } from './services/api';

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  // Load tasks on component mount
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const fetchedTasks = await taskAPI.getTasks();
      setTasks(fetchedTasks);
      setIsConnected(true);
    } catch (err) {
      setError('Failed to load tasks. Please ensure the backend server is running on http://localhost:3001');
      setIsConnected(false);
      console.error('Error loading tasks:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTask = async (taskData) => {
    try {
      const newTask = await taskAPI.createTask(taskData);
      setTasks(prev => [newTask, ...prev]);
    } catch (err) {
      console.error('Error adding task:', err);
      throw err;
    }
  };

  const handleToggleComplete = async (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    try {
      const updatedTask = await taskAPI.toggleTaskCompletion(id);
      setTasks(prev => 
        prev.map(t => t.id === id ? updatedTask : t)
      );
    } catch (err) {
      console.error('Error toggling task completion:', err);
      throw err;
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await taskAPI.deleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error('Error deleting task:', err);
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <ListTodo className="text-blue-600 mr-3" size={36} />
            <h1 className="text-4xl font-bold text-gray-800">TaskFlow Manager</h1>
          </div>
          <p className="text-gray-600 text-lg">Organize your day, accomplish your goals</p>
          
          {/* Connection Status */}
          <div className="mb-4">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
              isConnected 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              <span className={`w-2 h-2 rounded-full mr-2 ${
                isConnected ? 'bg-green-400' : 'bg-red-400'
              }`}></span>
              {isConnected ? 'Connected to Backend' : 'Backend Disconnected'}
            </span>
          </div>
          
          <button
            onClick={loadTasks}
            disabled={isLoading}
            className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 mr-2"
          >
            <RefreshCw className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} size={16} />
            {isLoading ? 'Refreshing...' : 'Refresh Tasks'}
          </button>
          
          <button
            onClick={async () => {
              try {
                const response = await fetch('http://localhost:3001/health');
                const data = await response.text();
                alert(`Backend Health Check: ${response.ok ? 'Success' : 'Failed'}\nResponse: ${data}`);
              } catch (err) {
                alert(`Backend Health Check Failed: ${err.message}`);
              }
            }}
            className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium text-green-600 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-200"
          >
            Test Backend
          </button>
        </header>

        {/* Task Statistics */}
        <TaskStats tasks={tasks} />

        {/* Add Task Form */}
        <AddTaskForm onAddTask={handleAddTask} isLoading={isLoading} />

        {/* Task List */}
        <TaskList
          tasks={tasks}
          onToggleComplete={handleToggleComplete}
          onDeleteTask={handleDeleteTask}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </div>
  );
};

export default App;
