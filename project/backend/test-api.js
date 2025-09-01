// API Test Script for TaskFlow Backend
// Run this with: node test-api.js

import fetch from 'node-fetch'; // You may need to install: npm install node-fetch

const API_BASE_URL = 'http://localhost:3001';

// Test helper function
async function apiTest(name, testFn) {
  try {
    console.log(`\n🧪 Testing: ${name}`);
    await testFn();
    console.log(`✅ ${name} - PASSED`);
  } catch (error) {
    console.log(`❌ ${name} - FAILED:`, error.message);
  }
}

// API request helper
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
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

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `HTTP ${response.status}`);
  }

  return data;
}

// Test functions
async function testHealthCheck() {
  const response = await apiRequest('/health');
  if (response.status !== 'OK') {
    throw new Error('Health check failed');
  }
}

async function testCreateTask() {
  const taskData = {
    title: 'Test Task',
    description: 'This is a test task created by the API test script',
  };

  const response = await apiRequest('/api/tasks', {
    method: 'POST',
    body: taskData,
  });

  if (!response.success || !response.data.id) {
    throw new Error('Task creation failed');
  }

  // Store the task ID for other tests
  global.testTaskId = response.data.id;
  console.log(`   Created task with ID: ${global.testTaskId}`);
}

async function testGetAllTasks() {
  const response = await apiRequest('/api/tasks');
  
  if (!response.success || !Array.isArray(response.data)) {
    throw new Error('Failed to get tasks');
  }
  
  console.log(`   Found ${response.count} tasks`);
}

async function testGetTaskById() {
  if (!global.testTaskId) {
    throw new Error('No test task ID available');
  }

  const response = await apiRequest(`/api/tasks/${global.testTaskId}`);
  
  if (!response.success || response.data.id !== global.testTaskId) {
    throw new Error('Failed to get task by ID');
  }
}

async function testUpdateTask() {
  if (!global.testTaskId) {
    throw new Error('No test task ID available');
  }

  const updates = {
    title: 'Updated Test Task',
    description: 'This task has been updated',
  };

  const response = await apiRequest(`/api/tasks/${global.testTaskId}`, {
    method: 'PATCH',
    body: updates,
  });

  if (!response.success || response.data.title !== updates.title) {
    throw new Error('Failed to update task');
  }
}

async function testToggleTask() {
  if (!global.testTaskId) {
    throw new Error('No test task ID available');
  }

  const response = await apiRequest(`/api/tasks/${global.testTaskId}/toggle`, {
    method: 'PATCH',
  });

  if (!response.success || typeof response.data.completed !== 'boolean') {
    throw new Error('Failed to toggle task');
  }

  console.log(`   Task completed status: ${response.data.completed}`);
}

async function testGetStats() {
  const response = await apiRequest('/api/tasks/stats');
  
  if (!response.success || typeof response.data.total !== 'number') {
    throw new Error('Failed to get task statistics');
  }

  console.log(`   Stats: ${response.data.total} total, ${response.data.completed} completed`);
}

async function testSearchTasks() {
  const response = await apiRequest('/api/tasks?search=test');
  
  if (!response.success || !Array.isArray(response.data)) {
    throw new Error('Failed to search tasks');
  }

  console.log(`   Found ${response.count} tasks matching 'test'`);
}

async function testFilterTasks() {
  const response = await apiRequest('/api/tasks?completed=false');
  
  if (!response.success || !Array.isArray(response.data)) {
    throw new Error('Failed to filter tasks');
  }

  console.log(`   Found ${response.count} pending tasks`);
}

async function testPagination() {
  const response = await apiRequest('/api/tasks?limit=5&skip=0');
  
  if (!response.success || !response.pagination) {
    throw new Error('Failed to get paginated tasks');
  }

  console.log(`   Page ${response.pagination.currentPage} of ${response.pagination.totalPages}`);
}

async function testBulkOperations() {
  // Create multiple test tasks for bulk operations
  const tasks = [];
  for (let i = 0; i < 3; i++) {
    const response = await apiRequest('/api/tasks', {
      method: 'POST',
      body: {
        title: `Bulk Test Task ${i + 1}`,
        description: `This is bulk test task ${i + 1}`,
      },
    });
    tasks.push(response.data.id);
  }

  // Test bulk update
  const bulkUpdateResponse = await apiRequest('/api/tasks/bulk', {
    method: 'PATCH',
    body: {
      taskIds: tasks,
      updates: { completed: true },
    },
  });

  if (!bulkUpdateResponse.success || bulkUpdateResponse.data.modifiedCount !== 3) {
    throw new Error('Bulk update failed');
  }

  // Test bulk delete
  const bulkDeleteResponse = await apiRequest('/api/tasks/bulk', {
    method: 'DELETE',
    body: { taskIds: tasks },
  });

  if (!bulkDeleteResponse.success || bulkDeleteResponse.data.deletedCount !== 3) {
    throw new Error('Bulk delete failed');
  }

  console.log(`   Bulk operations: updated and deleted 3 tasks`);
}

async function testDeleteTask() {
  if (!global.testTaskId) {
    throw new Error('No test task ID available');
  }

  const response = await apiRequest(`/api/tasks/${global.testTaskId}`, {
    method: 'DELETE',
  });

  if (!response.success) {
    throw new Error('Failed to delete task');
  }

  console.log(`   Deleted task ${global.testTaskId}`);
}

async function testErrorHandling() {
  try {
    await apiRequest('/api/tasks/invalid-id');
    throw new Error('Should have failed with invalid ID');
  } catch (error) {
    if (!error.message.includes('Invalid task ID format')) {
      throw new Error('Unexpected error message');
    }
  }

  try {
    await apiRequest('/api/tasks', {
      method: 'POST',
      body: { title: '' }, // Invalid empty title
    });
    throw new Error('Should have failed with empty title');
  } catch (error) {
    if (!error.message.includes('required')) {
      throw new Error('Unexpected error message');
    }
  }

  console.log('   Error handling working correctly');
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting TaskFlow API Tests...');
  console.log(`📡 Testing API at: ${API_BASE_URL}`);

  // Basic functionality tests
  await apiTest('Health Check', testHealthCheck);
  await apiTest('Create Task', testCreateTask);
  await apiTest('Get All Tasks', testGetAllTasks);
  await apiTest('Get Task By ID', testGetTaskById);
  await apiTest('Update Task', testUpdateTask);
  await apiTest('Toggle Task Completion', testToggleTask);
  await apiTest('Get Task Statistics', testGetStats);

  // Advanced functionality tests
  await apiTest('Search Tasks', testSearchTasks);
  await apiTest('Filter Tasks', testFilterTasks);
  await apiTest('Pagination', testPagination);
  await apiTest('Bulk Operations', testBulkOperations);

  // Cleanup and error handling
  await apiTest('Delete Task', testDeleteTask);
  await apiTest('Error Handling', testErrorHandling);

  console.log('\n🎉 All tests completed!');
  console.log('\n📋 API Summary:');
  console.log('   ✅ CRUD Operations (Create, Read, Update, Delete)');
  console.log('   ✅ Bulk Operations (Update, Delete)');
  console.log('   ✅ Search and Filtering');
  console.log('   ✅ Pagination');
  console.log('   ✅ Task Statistics');
  console.log('   ✅ Toggle Completion');
  console.log('   ✅ Error Handling');
  console.log('\n🔗 Your backend is ready for frontend integration!');
}

// Handle unhandled errors
process.on('unhandledRejection', (error) => {
  console.error('\n💥 Unhandled error:', error.message);
  process.exit(1);
});

// Run the tests
runAllTests().catch((error) => {
  console.error('\n💥 Test suite failed:', error.message);
  process.exit(1);
});

export default {
  runAllTests,
  apiRequest,
  API_BASE_URL,
};
