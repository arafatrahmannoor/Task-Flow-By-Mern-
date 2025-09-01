import React, { useState } from 'react';
import { CheckCircle, Circle, Trash2, Calendar, FileText } from 'lucide-react';

export default function TaskItem({ task, onToggleComplete, onDeleteTask, isLoading }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const handleToggleComplete = async () => {
    setIsToggling(true);
    try {
      await onToggleComplete(task.id);
    } finally {
      setIsToggling(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setIsDeleting(true);
      try {
        await onDeleteTask(task.id);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`bg-white rounded-xl shadow-md border border-gray-100 p-6 transition-all duration-300 hover:shadow-lg ${task.completed ? 'opacity-75' : ''} ${isDeleting ? 'animate-pulse opacity-50' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4 flex-1">
          <button
            onClick={handleToggleComplete}
            disabled={isLoading || isToggling || isDeleting}
            className={`flex-shrink-0 mt-1 transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
              task.completed 
                ? 'text-green-600 focus:ring-green-500' 
                : 'text-gray-400 hover:text-green-600 focus:ring-blue-500'
            }`}
          >
            {isToggling ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
            ) : task.completed ? (
              <CheckCircle size={20} />
            ) : (
              <Circle size={20} />
            )}
          </button>
          
          <div className="flex-1 min-w-0">
            <h3 className={`text-lg font-medium transition-all duration-200 ${
              task.completed 
                ? 'text-gray-500 line-through' 
                : 'text-gray-800'
            }`}>
              {task.title}
            </h3>
            
            {task.description && (
              <div className="flex items-start mt-2 text-gray-600">
                <FileText size={14} className="mr-2 mt-0.5 flex-shrink-0" />
                <p className={`text-sm leading-relaxed ${task.completed ? 'line-through' : ''}`}>
                  {task.description}
                </p>
              </div>
            )}
            
            <div className="flex items-center mt-3 text-xs text-gray-500">
              <Calendar size={12} className="mr-1" />
              <span>Created {formatDate(task.createdAt)}</span>
              {task.updatedAt && task.updatedAt !== task.createdAt && (
                <span className="ml-3">• Updated {formatDate(task.updatedAt)}</span>
              )}
            </div>
          </div>
        </div>
        
        <button
          onClick={handleDelete}
          disabled={isLoading || isDeleting}
          className="flex-shrink-0 ml-4 text-gray-400 hover:text-red-600 transition-all duration-200 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 p-1 rounded"
        >
          {isDeleting ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
          ) : (
            <Trash2 size={18} />
          )}
        </button>
      </div>
    </div>
  );
}