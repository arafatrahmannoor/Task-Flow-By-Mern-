import React from 'react';
import { CheckSquare, AlertCircle, Circle, CheckCircle } from 'lucide-react';
import TaskItem from './TaskItem';

export default function TaskList({ tasks, onToggleComplete, onDeleteTask, isLoading, error }) {
  const completedTasks = tasks.filter(task => task.completed);
  const pendingTasks = tasks.filter(task => !task.completed);

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <AlertCircle className="mx-auto text-red-600 mb-3" size={32} />
        <h3 className="text-lg font-medium text-red-800 mb-2">Error Loading Tasks</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (isLoading && tasks.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
        <CheckSquare className="mx-auto text-gray-400 mb-4" size={48} />
        <h3 className="text-xl font-medium text-gray-800 mb-2">No Tasks Yet</h3>
        <p className="text-gray-600">Start by adding your first task above!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Pending Tasks Section */}
      {pendingTasks.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Circle className="mr-2 text-blue-600" size={20} />
            Pending Tasks ({pendingTasks.length})
          </h3>
          <div className="space-y-3">
            {pendingTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onDeleteTask={onDeleteTask}
                isLoading={isLoading}
              />
            ))}
          </div>
        </div>
      )}

      {/* Completed Tasks Section */}
      {completedTasks.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <CheckCircle className="mr-2 text-green-600" size={20} />
            Completed Tasks ({completedTasks.length})
          </h3>
          <div className="space-y-3">
            {completedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onDeleteTask={onDeleteTask}
                isLoading={isLoading}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}