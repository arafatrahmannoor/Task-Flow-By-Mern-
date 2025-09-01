import React from 'react';
import { CheckCircle, Clock, Target } from 'lucide-react';

export default function TaskStats({ tasks }) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-blue-600">Total Tasks</p>
            <p className="text-2xl font-bold text-blue-800">{totalTasks}</p>
          </div>
          <Target className="text-blue-600" size={24} />
        </div>
      </div>

      <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-100 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-orange-600">Pending</p>
            <p className="text-2xl font-bold text-orange-800">{pendingTasks}</p>
          </div>
          <Clock className="text-orange-600" size={24} />
        </div>
      </div>

      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-green-600">Completed</p>
            <p className="text-2xl font-bold text-green-800">{completedTasks}</p>
          </div>
          <CheckCircle className="text-green-600" size={24} />
        </div>
      </div>
    </div>
  );
}