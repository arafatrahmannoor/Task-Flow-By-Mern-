// Example React Components for TaskFlow Frontend Integration
// These components demonstrate how to use the TaskFlow backend APIs

import React, { useState } from 'react';
import { useTasks, useTaskStats, validateTask, formatDate } from './frontend-integration';

// =============================================================================
// TASK LIST COMPONENT
// =============================================================================

const TaskList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'completed', 'pending'
  const [selectedTasks, setSelectedTasks] = useState([]);

  // Use the tasks hook with search and filter parameters
  const taskParams = {
    ...(searchTerm && { search: searchTerm }),
    ...(filter !== 'all' && { completed: filter === 'completed' }),
    limit: 20,
  };

  const {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
    bulkDelete,
    refresh,
  } = useTasks(taskParams);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const taskData = {
      title: formData.get('title'),
      description: formData.get('description'),
    };

    const validation = validateTask(taskData);
    if (!validation.isValid) {
      alert(Object.values(validation.errors).join('\n'));
      return;
    }

    try {
      await createTask(taskData);
      e.target.reset();
    } catch (error) {
      alert('Failed to create task: ' + error.message);
    }
  };

  const handleToggleTask = async (taskId) => {
    try {
      await toggleTask(taskId);
    } catch (error) {
      alert('Failed to update task: ' + error.message);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTask(taskId);
      } catch (error) {
        alert('Failed to delete task: ' + error.message);
      }
    }
  };

  const handleBulkDelete = async () => {
    if (selectedTasks.length === 0) {
      alert('Please select tasks to delete');
      return;
    }

    if (window.confirm(`Are you sure you want to delete ${selectedTasks.length} tasks?`)) {
      try {
        await bulkDelete(selectedTasks);
        setSelectedTasks([]);
      } catch (error) {
        alert('Failed to delete tasks: ' + error.message);
      }
    }
  };

  const handleTaskSelection = (taskId, isSelected) => {
    if (isSelected) {
      setSelectedTasks(prev => [...prev, taskId]);
    } else {
      setSelectedTasks(prev => prev.filter(id => id !== taskId));
    }
  };

  if (loading) return <div className="loading">Loading tasks...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="task-list">
      <h2>Task Manager</h2>

      {/* Create Task Form */}
      <form onSubmit={handleCreateTask} className="create-task-form">
        <div className="form-group">
          <input
            type="text"
            name="title"
            placeholder="Task title"
            required
            maxLength={200}
          />
        </div>
        <div className="form-group">
          <textarea
            name="description"
            placeholder="Task description (optional)"
            maxLength={1000}
          />
        </div>
        <button type="submit">Add Task</button>
      </form>

      {/* Filters and Search */}
      <div className="controls">
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Tasks</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>

        <button onClick={refresh}>Refresh</button>
        
        {selectedTasks.length > 0 && (
          <button onClick={handleBulkDelete} className="delete-btn">
            Delete Selected ({selectedTasks.length})
          </button>
        )}
      </div>

      {/* Task List */}
      <div className="tasks">
        {tasks.length === 0 ? (
          <p>No tasks found. Create your first task!</p>
        ) : (
          tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggleTask}
              onDelete={handleDeleteTask}
              onUpdate={updateTask}
              isSelected={selectedTasks.includes(task.id)}
              onSelectionChange={handleTaskSelection}
            />
          ))
        )}
      </div>
    </div>
  );
};

// =============================================================================
// TASK ITEM COMPONENT
// =============================================================================

const TaskItem = ({ task, onToggle, onDelete, onUpdate, isSelected, onSelectionChange }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description,
  });

  const handleSaveEdit = async () => {
    const validation = validateTask(editData);
    if (!validation.isValid) {
      alert(Object.values(validation.errors).join('\n'));
      return;
    }

    try {
      await onUpdate(task.id, editData);
      setIsEditing(false);
    } catch (error) {
      alert('Failed to update task: ' + error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditData({
      title: task.title,
      description: task.description,
    });
    setIsEditing(false);
  };

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        checked={isSelected}
        onChange={(e) => onSelectionChange(task.id, e.target.checked)}
      />

      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
      />

      <div className="task-content">
        {isEditing ? (
          <div className="edit-form">
            <input
              type="text"
              value={editData.title}
              onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
              maxLength={200}
            />
            <textarea
              value={editData.description}
              onChange={(e) => setEditData(prev => ({ ...prev, description: e.target.value }))}
              maxLength={1000}
            />
            <div className="edit-actions">
              <button onClick={handleSaveEdit}>Save</button>
              <button onClick={handleCancelEdit}>Cancel</button>
            </div>
          </div>
        ) : (
          <div className="task-display">
            <h4>{task.title}</h4>
            {task.description && <p>{task.description}</p>}
            <div className="task-meta">
              <span>Created: {formatDate(task.createdAt, 'relative')}</span>
              {task.updatedAt !== task.createdAt && (
                <span>Updated: {formatDate(task.updatedAt, 'relative')}</span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="task-actions">
        {!isEditing && (
          <>
            <button onClick={() => setIsEditing(true)}>Edit</button>
            <button onClick={() => onDelete(task.id)} className="delete-btn">
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// TASK STATISTICS COMPONENT
// =============================================================================

const TaskStats = () => {
  const { stats, loading, error } = useTaskStats();

  if (loading) return <div>Loading stats...</div>;
  if (error) return <div>Error loading stats: {error}</div>;
  if (!stats) return null;

  return (
    <div className="task-stats">
      <h3>Task Statistics</h3>
      <div className="stats-grid">
        <div className="stat-item">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{stats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{stats.completionRate}%</div>
          <div className="stat-label">Completion Rate</div>
        </div>
        <div className="stat-item">
          <div className="stat-value">{stats.recentTasks}</div>
          <div className="stat-label">Recent (7 days)</div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// MAIN APP COMPONENT
// =============================================================================

const TaskFlowApp = () => {
  return (
    <div className="task-flow-app">
      <header>
        <h1>TaskFlow - Task Management</h1>
      </header>
      
      <main>
        <TaskStats />
        <TaskList />
      </main>
    </div>
  );
};

export default TaskFlowApp;

// =============================================================================
// CSS STYLES (to be added to your CSS file)
// =============================================================================

/*
.task-flow-app {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.loading {
  text-align: center;
  padding: 20px;
  color: #666;
}

.error {
  background-color: #fee;
  border: 1px solid #fcc;
  color: #c33;
  padding: 10px;
  border-radius: 4px;
  margin: 10px 0;
}

.create-task-form {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  margin: 20px 0;
}

.form-group {
  margin-bottom: 15px;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group textarea {
  height: 80px;
  resize: vertical;
}

.controls {
  display: flex;
  gap: 10px;
  margin: 20px 0;
  align-items: center;
}

.controls input,
.controls select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.task-item {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 10px;
  background: white;
}

.task-item.completed {
  opacity: 0.7;
  background: #f8f8f8;
}

.task-item.completed .task-content h4 {
  text-decoration: line-through;
}

.task-content {
  flex: 1;
}

.task-content h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
}

.task-content p {
  margin: 0 0 8px 0;
  color: #666;
  font-size: 14px;
}

.task-meta {
  font-size: 12px;
  color: #999;
}

.task-meta span {
  margin-right: 15px;
}

.task-actions {
  display: flex;
  gap: 8px;
}

.edit-form input,
.edit-form textarea {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin-bottom: 8px;
}

.edit-actions {
  display: flex;
  gap: 8px;
}

.task-stats {
  background: #f0f8ff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 30px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-top: 15px;
}

.stat-item {
  text-align: center;
  background: white;
  padding: 15px;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
}

button {
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

button:hover {
  background: #0056b3;
}

.delete-btn {
  background: #dc3545;
}

.delete-btn:hover {
  background: #a02834;
}

@media (max-width: 768px) {
  .controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .task-item {
    flex-direction: column;
    gap: 10px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
*/
