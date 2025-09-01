# TaskFlow Backend - Frontend Integration Guide

## 🚀 Quick Start for Frontend Developers

This backend provides a complete REST API for task management. Here's everything you need to connect your frontend:

### Base URL
```
http://localhost:3001/api
```

### Health Check
```
GET http://localhost:3001/health
```

## 📋 Available APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tasks` | Get all tasks (with filtering, search, pagination) |
| `POST` | `/api/tasks` | Create a new task |
| `GET` | `/api/tasks/:id` | Get a specific task |
| `PATCH` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `PATCH` | `/api/tasks/:id/toggle` | Toggle task completion |
| `GET` | `/api/tasks/stats` | Get task statistics |
| `PATCH` | `/api/tasks/bulk` | Update multiple tasks |
| `DELETE` | `/api/tasks/bulk` | Delete multiple tasks |

## 🔧 Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Setup
Create a `.env` file in the backend directory:
```env
MONGODB_URI=mongodb://localhost:27017/taskflow
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Start MongoDB
Make sure MongoDB is running on your system.

### 4. Start the Backend
```bash
# Development mode (auto-reload)
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:3001`

## 🧪 Test the APIs

Run the test script to verify everything is working:
```bash
node test-api.js
```

## 📁 Frontend Integration Files

### 1. **`frontend-integration.js`**
Complete JavaScript client with:
- API client class
- React hooks (`useTasks`, `useTaskStats`, `useTask`)
- Utility functions for validation, filtering, sorting

### 2. **`example-react-components.jsx`**
Ready-to-use React components:
- TaskList component
- TaskItem component
- TaskStats component
- Complete example app

### 3. **`API_DOCUMENTATION.md`**
Comprehensive API documentation with examples

## 🎯 Quick Frontend Examples

### Vanilla JavaScript
```javascript
// Fetch all tasks
const response = await fetch('http://localhost:3001/api/tasks');
const result = await response.json();
console.log(result.data); // Array of tasks

// Create a task
await fetch('http://localhost:3001/api/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Learn React',
    description: 'Complete React tutorial'
  })
});
```

### React with Hooks
```javascript
import { useTasks } from './frontend-integration';

function TaskApp() {
  const { tasks, loading, createTask, toggleTask } = useTasks();

  const handleAddTask = async (title) => {
    await createTask({ title });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {tasks.map(task => (
        <div key={task.id}>
          <span style={{ 
            textDecoration: task.completed ? 'line-through' : 'none' 
          }}>
            {task.title}
          </span>
          <button onClick={() => toggleTask(task.id)}>
            {task.completed ? 'Undo' : 'Complete'}
          </button>
        </div>
      ))}
    </div>
  );
}
```

## 🔄 Response Format

All API responses follow this format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "count": 10
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## 🎨 Frontend Framework Examples

### React/Next.js
- Use the provided React hooks in `frontend-integration.js`
- Copy the example components from `example-react-components.jsx`

### Vue.js
```javascript
// In your Vue component
export default {
  data() {
    return {
      tasks: [],
      loading: false
    }
  },
  async mounted() {
    await this.fetchTasks();
  },
  methods: {
    async fetchTasks() {
      this.loading = true;
      try {
        const response = await fetch('http://localhost:3001/api/tasks');
        const result = await response.json();
        this.tasks = result.data;
      } catch (error) {
        console.error('Error:', error);
      } finally {
        this.loading = false;
      }
    }
  }
}
```

### Angular
```typescript
// task.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable()
export class TaskService {
  private apiUrl = 'http://localhost:3001/api/tasks';

  constructor(private http: HttpClient) {}

  getTasks() {
    return this.http.get<any>(this.apiUrl);
  }

  createTask(task: any) {
    return this.http.post<any>(this.apiUrl, task);
  }
}
```

## 🔍 API Features

### Filtering & Search
```javascript
// Get only completed tasks
fetch('/api/tasks?completed=true')

// Search for tasks containing "meeting"
fetch('/api/tasks?search=meeting')

// Get pending tasks with search
fetch('/api/tasks?completed=false&search=project')
```

### Pagination
```javascript
// Get first 10 tasks
fetch('/api/tasks?limit=10&skip=0')

// Get next 10 tasks
fetch('/api/tasks?limit=10&skip=10')
```

### Sorting
```javascript
// Sort by title ascending
fetch('/api/tasks?sortBy=title&sortOrder=asc')

// Sort by creation date descending (default)
fetch('/api/tasks?sortBy=createdAt&sortOrder=desc')
```

### Bulk Operations
```javascript
// Mark multiple tasks as completed
await fetch('/api/tasks/bulk', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    taskIds: ['id1', 'id2', 'id3'],
    updates: { completed: true }
  })
});

// Delete multiple tasks
await fetch('/api/tasks/bulk', {
  method: 'DELETE',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    taskIds: ['id1', 'id2', 'id3']
  })
});
```

## 🛡️ Security & Error Handling

### CORS
The backend is configured to accept requests from `http://localhost:5173` (Vite default). Update `FRONTEND_URL` in `.env` for different ports.

### Rate Limiting
- 100 requests per 15 minutes per IP
- Returns 429 status when exceeded

### Error Handling
Always check the `success` field in responses:
```javascript
const response = await fetch('/api/tasks');
const result = await response.json();

if (result.success) {
  // Handle success
  console.log(result.data);
} else {
  // Handle error
  console.error(result.message);
}
```

### Input Validation
- Task title: Required, max 200 characters
- Task description: Optional, max 1000 characters
- All MongoDB ObjectIds are validated

## 📊 Task Statistics

Get comprehensive statistics:
```javascript
const response = await fetch('/api/tasks/stats');
const stats = response.data;
// {
//   total: 25,
//   completed: 15,
//   pending: 10,
//   completionRate: 60,
//   recentTasks: 5
// }
```

## 🚨 Common Issues & Solutions

### CORS Errors
- Ensure backend is running on port 3001
- Check `FRONTEND_URL` in `.env` matches your frontend URL

### MongoDB Connection
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`

### Network Errors
- Verify backend is accessible at `http://localhost:3001/health`
- Check firewall/antivirus settings

## 📞 Support

The backend includes comprehensive error messages and logging. Check the console output for debugging information.

For detailed API documentation, see `API_DOCUMENTATION.md`.

---

**Your TaskFlow backend is ready! 🎉**

All APIs are tested and ready for frontend integration. Use the provided hooks and utilities for quick development.
