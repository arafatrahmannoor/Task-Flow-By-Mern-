import { useState, useEffect } from 'react';
import { taskAPI } from '../services/api';

export function useTasks() {
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadTasks = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const fetchedTasks = await taskAPI.getTasks();
            setTasks(fetchedTasks);
        } catch (err) {
            setError('Failed to load tasks. Please check your connection and try again.');
            console.error('Error loading tasks:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const addTask = async (taskData) => {
        try {
            const newTask = await taskAPI.createTask(taskData);
            setTasks(prev => [newTask, ...prev]);
            return newTask;
        } catch (err) {
            console.error('Error adding task:', err);
            throw err;
        }
    };

    const toggleTaskComplete = async (id) => {
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        try {
            const updatedTask = await taskAPI.updateTask(id, { completed: !task.completed });
            setTasks(prev =>
                prev.map(t => t.id === id ? updatedTask : t)
            );
        } catch (err) {
            console.error('Error toggling task completion:', err);
            throw err;
        }
    };

    const deleteTask = async (id) => {
        try {
            await taskAPI.deleteTask(id);
            setTasks(prev => prev.filter(t => t.id !== id));
        } catch (err) {
            console.error('Error deleting task:', err);
            throw err;
        }
    };

    useEffect(() => {
        loadTasks();
    }, []);

    return {
        tasks,
        isLoading,
        error,
        loadTasks,
        addTask,
        toggleTaskComplete,
        deleteTask,
    };
}
