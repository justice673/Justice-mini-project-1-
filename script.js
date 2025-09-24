// Task Management Application
class TaskManager {
        constructor() {
            this.tasks = [];
            this.filteredTasks = [];
            this.currentFilter = 'all';
            this.currentSort = 'created';
            this.currentEditId = null;
            this.currentDetailId = null;
            this.searchTerm = '';
            // Initialize Notyf for notifications
            this.notyf = new Notyf({
                duration: 3000,
                position: {
                    x: 'right',
                    y: 'top'
                },
                types: [
                    {
                        type: 'success',
                        background: '#10b981',
                        icon: {
                            className: 'notyf-success-icon',
                            tagName: 'span',
                            text: '✓'
                        }
                    },
                    {
                        type: 'error',
                        background: '#ef4444',
                        icon: {
                            className: 'notyf-error-icon',
                            tagName: 'span',
                            text: '✕'
                        }
                    },
                    {
                        type: 'info',
                        background: '#3b82f6',
                        icon: {
                            className: 'notyf-info-icon',
                            tagName: 'span',
                            text: 'ℹ'
                        }
                    }
                ]
            });
        }            // Initialize the app
        init() {
            this.loadTasks();
            this.renderTasks();
            this.updateStats();
            this.setupEventListeners();
        }

        // Utility methods
        formatStatus(status) {
            const statusMap = {
                'pending': 'Pending',
                'in-progress': 'In Progress',
                'completed': 'Completed'
            };
            return statusMap[status] || status;
        }

        formatDate(dateString) {
            if (!dateString) return 'No date';
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }

        // Show notification using Notyf
        showNotification(message, type = 'info') {
            switch (type) {
                case 'success':
                    this.notyf.success(message);
                    break;
                case 'error':
                    this.notyf.error(message);
                    break;
                case 'info':
                default:
                    this.notyf.open({
                        type: 'info',
                        message: message
                    });
                    break;
            }
        }

        // Setup all event listeners
        setupEventListeners() {
            // Form submission
            document.getElementById('taskForm').addEventListener('submit', (e) => {
                e.preventDefault();
                this.addTask();
            });

            // Edit form submission
            document.getElementById('editTaskForm').addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveEditTask();
            });

            // Search functionality
            document.getElementById('searchInput').addEventListener('input', () => {
                this.renderTasks();
            });

            // Clear search
            document.getElementById('clearSearch').addEventListener('click', () => {
                document.getElementById('searchInput').value = '';
                this.renderTasks();
            });

            // Filter functionality
            document.getElementById('filterPriority').addEventListener('change', () => {
                this.renderTasks();
            });

            document.getElementById('filterStatus').addEventListener('change', () => {
                this.renderTasks();
            });

            document.getElementById('filterDueDate').addEventListener('change', () => {
                this.renderTasks();
            });

            // Sort functionality
            document.getElementById('sortBy').addEventListener('change', () => {
                this.renderTasks();
            });

            // Reset filters
            document.getElementById('resetFilters').addEventListener('click', () => {
                document.getElementById('searchInput').value = '';
                document.getElementById('filterPriority').value = '';
                document.getElementById('filterStatus').value = '';
                document.getElementById('filterDueDate').value = '';
                document.getElementById('sortBy').value = 'created';
                this.renderTasks();
            });

            // View toggle
            document.querySelectorAll('.view-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    
                    const view = btn.dataset.view;
                    const container = document.getElementById('tasksContainer');
                    container.className = `tasks-container ${view}-view`;
                });
            });

            // Theme toggle removed - no longer needed

            // Quick actions
            document.getElementById('addTaskQuick').addEventListener('click', () => {
                document.getElementById('taskTitle').focus();
            });

            document.getElementById('clearCompleted').addEventListener('click', () => {
                this.clearCompletedTasks();
            });

            document.getElementById('exportTasks').addEventListener('click', () => {
                this.exportTasks();
            });

            // Collapse form
            document.getElementById('collapseForm').addEventListener('click', () => {
                const container = document.getElementById('taskFormContainer');
                const btn = document.getElementById('collapseForm');
                const isCollapsed = container.style.display === 'none';
                
                container.style.display = isCollapsed ? 'block' : 'none';
                btn.querySelector('i').setAttribute('data-lucide', isCollapsed ? 'chevron-up' : 'chevron-down');
                lucide.createIcons();
            });

            // Modal close on outside click
            document.getElementById('editModal').addEventListener('click', (e) => {
                if (e.target.id === 'editModal') {
                    this.closeEditModal();
                }
            });

            document.getElementById('taskDetailModal').addEventListener('click', (e) => {
                if (e.target.id === 'taskDetailModal') {
                    this.closeTaskDetailModal();
                }
            });

            // Load theme preference
            // Theme initialization removed - using light theme only
        }    // Add a new task
    addTask() {
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        const priority = document.getElementById('taskPriority').value;
        const dueDate = document.getElementById('taskDueDate').value;
        const status = document.getElementById('taskStatus').value;

        if (!title) {
            alert('Please enter a task title');
            return;
        }

        const task = {
            id: Date.now().toString(),
            title,
            description,
            priority,
            dueDate,
            status,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.clearForm();

        // Show success message
        this.showNotification('Task added successfully!', 'success');
    }

    // Delete a task
    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            const taskElement = document.querySelector(`[data-task-id="${id}"]`);
            if (taskElement) {
                taskElement.classList.add('deleting');
                setTimeout(() => {
                    this.tasks = this.tasks.filter(task => task.id !== id);
                    this.saveTasks();
                    this.renderTasks();
                    this.updateStats();
                    this.showNotification('Task deleted successfully!', 'success');
                }, 300);
            }
        }
    }

    // Toggle task completion
    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.status = task.status === 'completed' ? 'not-started' : 'completed';
            task.updatedAt = new Date().toISOString();
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            
            const message = task.status === 'completed' ? 'Task completed!' : 'Task reopened!';
            this.showNotification(message, 'success');
        }
    }

    // Open edit modal
    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.currentEditId = id;
            document.getElementById('editTaskTitle').value = task.title;
            document.getElementById('editTaskDescription').value = task.description;
            document.getElementById('editTaskPriority').value = task.priority;
            document.getElementById('editTaskDueDate').value = task.dueDate;
            document.getElementById('editTaskStatus').value = task.status;
            // Show modal centered
            document.getElementById('editModal').classList.add('active');
        }
    }

    // Save edited task
    saveEditTask() {
        if (!this.currentEditId) return;

        const task = this.tasks.find(t => t.id === this.currentEditId);
        if (task) {
            task.title = document.getElementById('editTaskTitle').value.trim();
            task.description = document.getElementById('editTaskDescription').value.trim();
            task.priority = document.getElementById('editTaskPriority').value;
            task.dueDate = document.getElementById('editTaskDueDate').value;
            task.status = document.getElementById('editTaskStatus').value;
            task.updatedAt = new Date().toISOString();

            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.closeEditModal();
            this.showNotification('Task updated successfully!', 'success');
        }
    }

        // Close edit modal
        closeEditModal() {
            const modal = document.getElementById('editModal');
            modal.classList.remove('active');
        }

        // Show task detail modal
        showTaskDetail(id) {
            const task = this.tasks.find(t => t.id === id);
            if (!task) return;

            document.getElementById('detailTaskTitle').textContent = task.title;
            document.getElementById('detailPriority').textContent = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
            document.getElementById('detailStatus').textContent = this.formatStatus(task.status);
            document.getElementById('detailDueDate').textContent = task.dueDate ? this.formatDate(task.dueDate) : 'No due date';
            document.getElementById('detailCreated').textContent = this.formatDate(task.createdAt.split('T')[0]);
            document.getElementById('detailDescription').textContent = task.description || 'No description provided';

            this.currentDetailId = id;
            document.getElementById('taskDetailModal').classList.add('active');
        }

        // Close task detail modal
        closeTaskDetailModal() {
            const modal = document.getElementById('taskDetailModal');
            modal.classList.remove('active');
            this.currentDetailId = null;
        }

        // Edit task from detail modal
        editTaskFromDetail() {
            if (this.currentDetailId) {
                this.closeTaskDetailModal();
                this.editTask(this.currentDetailId);
            }
        }

        // Clear completed tasks
        clearCompletedTasks() {
            const completedCount = this.tasks.filter(task => task.status === 'completed').length;
            if (completedCount === 0) {
                this.showNotification('No completed tasks to clear', 'info');
                return;
            }

            if (confirm(`Are you sure you want to delete ${completedCount} completed task${completedCount > 1 ? 's' : ''}?`)) {
                this.tasks = this.tasks.filter(task => task.status !== 'completed');
                this.saveTasks();
                this.renderTasks();
                this.updateStats();
                this.showNotification(`${completedCount} completed task${completedCount > 1 ? 's' : ''} cleared`, 'success');
            }
        }

        // Export tasks
        exportTasks() {
            if (this.tasks.length === 0) {
                this.showNotification('No tasks to export', 'info');
                return;
            }

            const exportData = {
                tasks: this.tasks,
                exportDate: new Date().toISOString(),
                version: '1.0'
            };

            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `tasks-export-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            this.showNotification('Tasks exported successfully', 'success');
        }    // Clear the form
    clearForm() {
        document.getElementById('taskForm').reset();
        document.getElementById('taskPriority').value = 'medium';
        document.getElementById('taskStatus').value = 'not-started';
    }

    // Get filtered and sorted tasks
    getFilteredTasks() {
        let filteredTasks = [...this.tasks];

        // Search filter
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        if (searchTerm) {
            filteredTasks = filteredTasks.filter(task =>
                task.title.toLowerCase().includes(searchTerm) ||
                task.description.toLowerCase().includes(searchTerm)
            );
        }

        // Priority filter
        const priorityFilter = document.getElementById('filterPriority').value;
        if (priorityFilter) {
            filteredTasks = filteredTasks.filter(task => task.priority === priorityFilter);
        }

        // Status filter
        const statusFilter = document.getElementById('filterStatus').value;
        if (statusFilter) {
            filteredTasks = filteredTasks.filter(task => task.status === statusFilter);
        }

        // Due date filter
        const dueDateFilter = document.getElementById('filterDueDate').value;
        if (dueDateFilter) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            filteredTasks = filteredTasks.filter(task => {
                if (!task.dueDate) return false;
                
                const dueDate = new Date(task.dueDate);
                dueDate.setHours(0, 0, 0, 0);

                switch (dueDateFilter) {
                    case 'overdue':
                        return dueDate < today && task.status !== 'completed';
                    case 'today':
                        return dueDate.getTime() === today.getTime();
                    case 'week':
                        const weekEnd = new Date(today);
                        weekEnd.setDate(today.getDate() + 7);
                        return dueDate >= today && dueDate <= weekEnd;
                    case 'month':
                        const monthEnd = new Date(today);
                        monthEnd.setMonth(today.getMonth() + 1);
                        return dueDate >= today && dueDate <= monthEnd;
                    default:
                        return true;
                }
            });
        }

        // Sort tasks
        const sortBy = document.getElementById('sortBy').value;
        filteredTasks.sort((a, b) => {
            switch (sortBy) {
                case 'dueDate':
                    if (!a.dueDate && !b.dueDate) return 0;
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                case 'priority':
                    const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                case 'title':
                    return a.title.localeCompare(b.title);
                case 'created':
                default:
                    return new Date(b.createdAt) - new Date(a.createdAt);
            }
        });

        return filteredTasks;
    }

            // Render all tasks
            renderTasks() {
                const tasksContainer = document.getElementById('tasksContainer');
                const emptyState = document.getElementById('emptyState');
                const filteredCount = document.getElementById('filteredCount');
                const filteredTasks = this.getFilteredTasks();

                if (filteredTasks.length === 0) {
                    tasksContainer.innerHTML = '';
                    emptyState.style.display = 'flex';
                    filteredCount.textContent = 0;
                    return;
                }

                emptyState.style.display = 'none';
                filteredCount.textContent = filteredTasks.length;
                tasksContainer.innerHTML = filteredTasks.map(task => this.createTaskCard(task)).join('');
                
                // Re-initialize Lucide icons for new content
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                }
            }                // Create a task card HTML
            createTaskCard(task) {
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';
                const searchTerm = document.getElementById('searchInput').value.toLowerCase();
                
                // Highlight search results
                let highlightedTitle = task.title;
                let highlightedDescription = task.description;
                
                if (searchTerm) {
                    const regex = new RegExp(`(${searchTerm})`, 'gi');
                    highlightedTitle = task.title.replace(regex, '<span class="highlight">$1</span>');
                    highlightedDescription = task.description.replace(regex, '<span class="highlight">$1</span>');
                }

                const dueDateIcon = isOverdue ? 'alert-triangle' : 'calendar';
                const statusIcon = {
                    'not-started': 'circle',
                    'in-progress': 'clock',
                    'completed': 'check-circle'
                }[task.status];

                return `
                    <div class="task-card ${task.priority}-priority ${task.status === 'completed' ? 'completed' : ''}" 
                         data-task-id="${task.id}" onclick="taskManager.showTaskDetail('${task.id}')">
                        <div class="task-header">
                            <h3 class="task-title">${highlightedTitle}</h3>
                            <span class="task-priority priority-${task.priority}">${task.priority}</span>
                        </div>
                        
                        ${task.description ? `<p class="task-description">${highlightedDescription}</p>` : ''}
                        
                        <div class="task-meta">
                            <span class="task-due-date ${isOverdue ? 'overdue' : ''}">
                                <i data-lucide="${dueDateIcon}"></i>
                                ${task.dueDate ? 
                                    `${this.formatDate(task.dueDate)}${isOverdue ? ' (Overdue)' : ''}` : 
                                    'No due date'
                                }
                            </span>
                            <span class="task-status status-${task.status}">
                                <i data-lucide="${statusIcon}"></i>
                                ${this.formatStatus(task.status)}
                            </span>
                        </div>
                        
                        <div class="task-actions" onclick="event.stopPropagation()">
                            <button class="action-btn complete-btn" onclick="taskManager.toggleComplete('${task.id}')">
                                <i data-lucide="${task.status === 'completed' ? 'rotate-ccw' : 'check'}"></i>
                                ${task.status === 'completed' ? 'Reopen' : 'Complete'}
                            </button>
                            <button class="action-btn edit-btn" onclick="taskManager.editTask('${task.id}')">
                                <i data-lucide="edit"></i>
                                Edit
                            </button>
                            <button class="action-btn delete-btn" onclick="taskManager.deleteTask('${task.id}')">
                                <i data-lucide="trash-2"></i>
                                Delete
                            </button>
                        </div>
                    </div>
                `;
            }

    // Format date for display
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    }

    // Format status for display
    formatStatus(status) {
        const statusMap = {
            'not-started': 'Not Started',
            'in-progress': 'In Progress',
            'completed': 'Completed'
        };
        return statusMap[status] || status;
    }

    // Update task statistics
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.status === 'completed').length;
        const pending = total - completed;
        const overdue = this.tasks.filter(task => 
            task.dueDate && 
            new Date(task.dueDate) < new Date() && 
            task.status !== 'completed'
        ).length;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;
        document.getElementById('overdueTasks').textContent = overdue;
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success-green)' : 'var(--primary-blue)'};
            color: white;
            padding: 15px 20px;
            border-radius: var(--border-radius);
            box-shadow: var(--shadow);
            z-index: 1001;
            animation: slideInRight 0.3s ease;
            font-family: 'Roboto', sans-serif;
            font-weight: 500;
        `;
        notification.textContent = message;

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease forwards';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Save tasks to localStorage
    saveTasks() {
        localStorage.setItem('taskManagerTasks', JSON.stringify(this.tasks));
    }

    // Load tasks from localStorage
    loadTasks() {
        const savedTasks = localStorage.getItem('taskManagerTasks');
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        }
    }
}

// Global functions for button clicks
window.closeEditModal = function() {
    taskManager.closeEditModal();
};

// Expose missing modal functions used in inline onclick attributes
window.closeTaskDetailModal = function() {
    taskManager.closeTaskDetailModal();
};
window.editTaskFromDetail = function() {
    taskManager.editTaskFromDetail();
};

// Initialize the task manager when the page loads
let taskManager;
document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
    taskManager.init();
});

// Set minimum date to today for due date inputs
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('taskDueDate').setAttribute('min', today);
    document.getElementById('editTaskDueDate').setAttribute('min', today);
});
