# TaskFlow Manager Backend API

A robust REST API for the TaskFlow Manager task management application, built with Express.js, Node.js, and MongoDB.

## 🚀 Features

- **RESTful API** with full CRUD operations for tasks
- **MongoDB integration** with Mongoose ODM
- **Input validation** and error handling
- **CORS support** for frontend integration
- **Security middleware** with Helmet and rate limiting
- **Environment-based configuration**
- **Comprehensive error responses**

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create a new task |
| GET | `/api/tasks/:id` | Get task by ID |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/health` | Health check |

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Security**: Helmet, CORS, Rate Limiting
- **Environment**: dotenv

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   └── taskController.js    # Task business logic
│   ├── middleware/
│   │   └── errorMiddleware.js   # Error handling
│   ├── models/
│   │   └── Task.js              # Task schema
│   ├── routes/
│   │   └── taskRoutes.js        # Task routes
│   └── server.js                # Main server file
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── package.json                 # Dependencies and scripts
└── README.md                    # This file
```

## 🚦 Getting Started

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local installation or MongoDB Atlas)

### Installation

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/taskflow
   PORT=3001
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```

4. **Start MongoDB:**
   
   **Local MongoDB:**
   ```bash
   mongod
   ```
   
   **Or use MongoDB Atlas:**
   - Create a cluster at [MongoDB Atlas](https://cloud.mongodb.com)
   - Get your connection string
   - Update `MONGODB_URI` in `.env`

5. **Start the development server:**
   ```bash
   npm run dev
   ```

6. **Verify the API is running:**
   ```bash
   curl http://localhost:3001/health
   ```

## 📡 API Usage Examples

### Get All Tasks
```bash
curl -X GET http://localhost:3001/api/tasks
```

### Create a New Task
```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project documentation",
    "description": "Write comprehensive README and API docs"
  }'
```

### Update a Task (Mark as Completed)
```bash
curl -X PATCH http://localhost:3001/api/tasks/TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

### Delete a Task
```bash
curl -X DELETE http://localhost:3001/api/tasks/TASK_ID
```

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "title": "Complete project documentation",
    "description": "Write comprehensive README and API docs",
    "completed": false,
    "createdAt": "2025-01-11T10:00:00.000Z",
    "updatedAt": "2025-01-11T10:00:00.000Z"
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Task title is required"
}
```

## 🔧 Frontend Integration

Update your React frontend's API service (`src/services/api.ts`) to use this backend:

```typescript
const API_BASE_URL = 'http://localhost:3001/api';

export const taskAPI = {
  async getTasks(): Promise<Task[]> {
    const response = await fetch(`${API_BASE_URL}/tasks`);
    const result = await response.json();
    return result.data;
  },

  async createTask(taskData: Omit<Task, 'id' | 'createdAt'>): Promise<Task> {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData),
    });
    const result = await response.json();
    return result.data;
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const response = await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });
    const result = await response.json();
    return result.data;
  },

  async deleteTask(id: string): Promise<void> {
    await fetch(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE',
    });
  },
};
```

## 🔒 Security Features

- **Helmet**: Sets various HTTP headers for security
- **CORS**: Configured for frontend origin
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Mongoose schema validation
- **Error Handling**: Comprehensive error middleware

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally or Atlas connection string is correct
- Check firewall settings for MongoDB port (27017)
- Verify network access for MongoDB Atlas

### CORS Issues
- Update `FRONTEND_URL` in `.env` to match your frontend URL
- Ensure frontend is running on the specified port

### Port Conflicts
- Change `PORT` in `.env` if 3001 is already in use
- Update frontend API calls to match the new port

## 📝 Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests (placeholder)

## 🌐 Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in your environment
2. Use a production MongoDB instance
3. Configure proper CORS origins
4. Set up proper logging and monitoring
5. Use PM2 or similar for process management

## 📄 License

MIT License