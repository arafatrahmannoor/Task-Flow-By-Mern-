# TaskFlow Backend API Documentation

## Base URL
```
http://localhost:3001/api
```

## Response Format
All API responses follow this consistent format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "count": 10 // Only for list endpoints
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message",
  "errors": ["validation error 1", "validation error 2"] // For validation errors
}
```

## API Endpoints

### 1. Health Check
Check if the API server is running.

**GET** `/health`

**Response:**
```json
{
  "status": "OK",
  "message": "TaskFlow API is running",
  "timestamp": "2025-09-01T10:30:00.000Z"
}
```

---

### 2. Get All Tasks
Retrieve all tasks with filtering, searching, and pagination support.

**GET** `/api/tasks`

**Query Parameters:**
- `completed` (boolean, optional): Filter by completion status (`true` or `false`)
- `search` (string, optional): Search in task titles and descriptions
- `limit` (number, optional): Number of tasks to return (default: 50)
- `skip` (number, optional): Number of tasks to skip for pagination (default: 0)
- `sortBy` (string, optional): Field to sort by (default: 'createdAt')
- `sortOrder` (string, optional): Sort order 'asc' or 'desc' (default: 'desc')

**Examples:**
- Get all tasks: `/api/tasks`
- Get completed tasks: `/api/tasks?completed=true`
- Search tasks: `/api/tasks?search=documentation`
- Pagination: `/api/tasks?limit=10&skip=20`
- Sort by title: `/api/tasks?sortBy=title&sortOrder=asc`

**Response:**
```json
{
  "success": true,
  "count": 2,
  "totalCount": 25,
  "hasMore": true,
  "data": [
    {
      "id": "66d1234567890abcdef12345",
      "title": "Complete project documentation",
      "description": "Write comprehensive API documentation for the TaskFlow project",
      "completed": false,
      "createdAt": "2025-09-01T10:00:00.000Z",
      "updatedAt": "2025-09-01T10:00:00.000Z"
    },
    {
      "id": "66d1234567890abcdef12346",
      "title": "Review code changes",
      "description": "Review the latest pull request",
      "completed": true,
      "createdAt": "2025-09-01T09:30:00.000Z",
      "updatedAt": "2025-09-01T10:15:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "limit": 10,
    "skip": 0
  }
}
```

---

### 3. Get Task by ID
Retrieve a specific task by its ID.

**GET** `/api/tasks/:id`

**Parameters:**
- `id` (string, required): MongoDB ObjectId of the task

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "66d1234567890abcdef12345",
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation for the TaskFlow project",
    "completed": false,
    "createdAt": "2025-09-01T10:00:00.000Z",
    "updatedAt": "2025-09-01T10:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid task ID format
- `404 Not Found`: Task not found

---

### 4. Create New Task
Create a new task.

**POST** `/api/tasks`

**Request Body:**
```json
{
  "title": "Task title (required)",
  "description": "Task description (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": "66d1234567890abcdef12345",
    "title": "Task title",
    "description": "Task description",
    "completed": false,
    "createdAt": "2025-09-01T10:00:00.000Z",
    "updatedAt": "2025-09-01T10:00:00.000Z"
  }
}
```

**Validation Rules:**
- `title`: Required, max 200 characters, cannot be empty/whitespace only
- `description`: Optional, max 1000 characters

**Error Responses:**
- `400 Bad Request`: Missing required fields or validation errors

---

### 5. Update Task
Update an existing task (partial update supported).

**PATCH** `/api/tasks/:id`

**Parameters:**
- `id` (string, required): MongoDB ObjectId of the task

**Request Body (all fields optional):**
```json
{
  "title": "Updated task title",
  "description": "Updated task description",
  "completed": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": "66d1234567890abcdef12345",
    "title": "Updated task title",
    "description": "Updated task description",
    "completed": true,
    "createdAt": "2025-09-01T10:00:00.000Z",
    "updatedAt": "2025-09-01T10:30:00.000Z"
  }
}
```

**Common Use Cases:**
- Mark task as completed: `{ "completed": true }`
- Edit task content: `{ "title": "New title", "description": "New description" }`
- Mark as incomplete: `{ "completed": false }`

**Error Responses:**
- `400 Bad Request`: Invalid task ID format or validation errors
- `404 Not Found`: Task not found

---

### 6. Delete Task
Delete an existing task.

**DELETE** `/api/tasks/:id`

**Parameters:**
- `id` (string, required): MongoDB ObjectId of the task

**Response:**
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {
    "id": "66d1234567890abcdef12345"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid task ID format
- `404 Not Found`: Task not found

---

## Frontend Integration Examples

### JavaScript/React Examples

#### Fetch All Tasks
```javascript
const fetchTasks = async () => {
  try {
    const response = await fetch('http://localhost:3001/api/tasks');
    const result = await response.json();
    
    if (result.success) {
      console.log('Tasks:', result.data);
      return result.data;
    } else {
      console.error('Error:', result.message);
    }
  } catch (error) {
    console.error('Network error:', error);
  }
};
```

#### Create New Task
```javascript
const createTask = async (taskData) => {
  try {
    const response = await fetch('http://localhost:3001/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(taskData)
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('Task created:', result.data);
      return result.data;
    } else {
      console.error('Error:', result.message);
    }
  } catch (error) {
    console.error('Network error:', error);
  }
};

// Usage
createTask({
  title: "Learn React",
  description: "Complete React tutorial"
});
```

#### Update Task (Mark as Completed)
```javascript
const markTaskCompleted = async (taskId) => {
  try {
    const response = await fetch(`http://localhost:3001/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ completed: true })
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('Task updated:', result.data);
      return result.data;
    } else {
      console.error('Error:', result.message);
    }
  } catch (error) {
    console.error('Network error:', error);
  }
};
```

#### Delete Task
```javascript
const deleteTask = async (taskId) => {
  try {
    const response = await fetch(`http://localhost:3001/api/tasks/${taskId}`, {
      method: 'DELETE'
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('Task deleted:', result.data);
      return true;
    } else {
      console.error('Error:', result.message);
      return false;
    }
  } catch (error) {
    console.error('Network error:', error);
    return false;
  }
};
```

### Axios Examples

#### Setup Axios Instance
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  }
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);
```

#### Using Axios
```javascript
// Get all tasks
const tasks = await api.get('/tasks');

// Create task
const newTask = await api.post('/tasks', {
  title: 'New Task',
  description: 'Task description'
});

// Update task
const updatedTask = await api.patch(`/tasks/${taskId}`, {
  completed: true
});

// Delete task
await api.delete(`/tasks/${taskId}`);
```

## Additional API Endpoints

### 7. Get Task Statistics
Get comprehensive statistics about tasks.

**GET** `/api/tasks/stats`

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 25,
    "completed": 15,
    "pending": 10,
    "completionRate": 60,
    "recentTasks": 5
  }
}
```

### 8. Toggle Task Completion
Toggle the completion status of a task (completed ↔ pending).

**PATCH** `/api/tasks/:id/toggle`

**Parameters:**
- `id` (string, required): MongoDB ObjectId of the task

**Response:**
```json
{
  "success": true,
  "message": "Task marked as completed",
  "data": {
    "id": "66d1234567890abcdef12345",
    "title": "Complete project documentation",
    "description": "Write comprehensive API documentation",
    "completed": true,
    "createdAt": "2025-09-01T10:00:00.000Z",
    "updatedAt": "2025-09-01T10:30:00.000Z"
  }
}
```

### 9. Bulk Update Tasks
Update multiple tasks at once.

**PATCH** `/api/tasks/bulk`

**Request Body:**
```json
{
  "taskIds": ["66d1234567890abcdef12345", "66d1234567890abcdef12346"],
  "updates": {
    "completed": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "2 tasks updated successfully",
  "data": {
    "matchedCount": 2,
    "modifiedCount": 2
  }
}
```

### 10. Bulk Delete Tasks
Delete multiple tasks at once.

**DELETE** `/api/tasks/bulk`

**Request Body:**
```json
{
  "taskIds": ["66d1234567890abcdef12345", "66d1234567890abcdef12346"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "2 tasks deleted successfully",
  "data": {
    "deletedCount": 2
  }
}
```

## Error Handling

Always check the `success` field in the response:

```javascript
const handleApiCall = async () => {
  try {
    const response = await fetch('http://localhost:3001/api/tasks');
    const result = await response.json();
    
    if (result.success) {
      // Handle success
      return result.data;
    } else {
      // Handle API error
      throw new Error(result.message);
    }
  } catch (error) {
    // Handle network or other errors
    console.error('Error:', error.message);
    throw error;
  }
};
```

## CORS Configuration

The backend is configured to accept requests from:
- `http://localhost:5173` (Vite default)
- You can modify this in `.env` file by setting `FRONTEND_URL`

## Rate Limiting

The API has rate limiting enabled:
- 100 requests per 15 minutes per IP address
- Exceeding this limit will return a 429 status code

## Security Features

- Helmet.js for security headers
- CORS protection
- Rate limiting
- Input validation and sanitization
- MongoDB injection protection

## Environment Variables

Create a `.env` file in the backend root directory:

```env
MONGODB_URI=mongodb://localhost:27017/taskflow
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

## Running the Backend

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start MongoDB (if using local instance)

3. Run the server:
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

4. The API will be available at `http://localhost:3001`
