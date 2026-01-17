// Task Manager
let tasks = [];
let taskIdCounter = 0;

const taskForm = document.getElementById('task-form');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const assigneeInput = document.getElementById('assignee');
const dueInput = document.getElementById('due');
const dayInput = document.getElementById('day');

// Load tasks from localStorage on page load
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
        // Set taskIdCounter to max ID + 1
        if (tasks.length > 0) {
            taskIdCounter = Math.max(...tasks.map(t => t.id)) + 1;
        }
        tasks.forEach(task => renderTask(task));
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Format date to readable format
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`;
}

// Create a new task
function createTask(title, description, assignee, dueDate, day) {
    const task = {
        id: taskIdCounter++,
        title,
        description,
        assignee,
        dueDate,
        day,
        completed: false
    };
    tasks.push(task);
    saveTasks();
    renderTask(task);
    return task;
}

// Render a task in the appropriate day column
function renderTask(task) {
    const dayColumn = document.querySelector(`.day-column[data-day="${task.day}"] .tasks`);
    if (!dayColumn) return;

    // Remove existing task element if it exists
    const existingTask = dayColumn.querySelector(`[data-task-id="${task.id}"]`);
    if (existingTask) {
        existingTask.remove();
    }

    const taskElement = document.createElement('div');
    taskElement.className = `task ${task.completed ? 'completed' : ''}`;
    taskElement.dataset.taskId = task.id;

    const formattedDate = formatDate(task.dueDate);
    const dueDateText = formattedDate ? `Due: ${formattedDate}` : '';
    const assigneeText = task.assignee ? task.assignee : '';

    // Show "In Progress" button only if task is not completed
    const inProgressBtn = task.completed ? '' : '<button class="btn-in-progress">In Progress</button>';

    taskElement.innerHTML = `
        <div class="task-header">
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <div class="task-title">${escapeHtml(task.title)}</div>
                ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
                <div class="task-meta">
                    ${dueDateText ? `<div class="task-due">${dueDateText}</div>` : ''}
                    ${assigneeText ? `<div class="task-assignee">Due: ${escapeHtml(assigneeText)}</div>` : ''}
                </div>
                <div class="task-actions">
                    <button class="btn-complete">Mark Complete</button>
                    ${inProgressBtn}
                    <button class="btn-edit">Edit</button>
                    <button class="btn-delete">🗑️</button>
                </div>
            </div>
        </div>
    `;

    // Add event listeners
    const checkbox = taskElement.querySelector('.task-checkbox');
    checkbox.addEventListener('change', () => toggleComplete(task.id));

    const completeBtn = taskElement.querySelector('.btn-complete');
    completeBtn.addEventListener('click', () => toggleComplete(task.id));

    const editBtn = taskElement.querySelector('.btn-edit');
    editBtn.addEventListener('click', () => editTask(task.id));

    const deleteBtn = taskElement.querySelector('.btn-delete');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    const inProgressBtnEl = taskElement.querySelector('.btn-in-progress');
    if (inProgressBtnEl) {
        inProgressBtnEl.addEventListener('click', () => {
            // Toggle to completed when clicking "In Progress"
            toggleComplete(task.id);
        });
    }

    dayColumn.appendChild(taskElement);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Toggle task completion
function toggleComplete(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        refreshTasks();
    }
}

// Edit task
function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Populate form with task data
    titleInput.value = task.title;
    descriptionInput.value = task.description || '';
    assigneeInput.value = task.assignee || '';
    dueInput.value = task.dueDate || '';
    dayInput.value = task.day;

    // Remove task temporarily (will be re-added on submit)
    deleteTask(taskId, false);

    // Scroll to form
    document.querySelector('.add-task-section').scrollIntoView({ behavior: 'smooth' });
}

// Delete task
function deleteTask(taskId, save = true) {
    tasks = tasks.filter(t => t.id !== taskId);
    if (save) {
        saveTasks();
    }
    refreshTasks();
}

// Refresh all tasks on the board
function refreshTasks() {
    // Clear all task containers
    document.querySelectorAll('.tasks').forEach(container => {
        container.innerHTML = '';
    });

    // Re-render all tasks
    tasks.forEach(task => renderTask(task));
}

// Handle form submission
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const assignee = assigneeInput.value;
    const dueDate = dueInput.value;
    const day = dayInput.value;

    if (!title || !day) {
        alert('Please fill in task name and select a day');
        return;
    }

    createTask(title, description, assignee, dueDate, day);

    // Reset form
    taskForm.reset();
});

// Initialize
loadTasks();
