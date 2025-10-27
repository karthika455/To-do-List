const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const prioritySelect = document.getElementById('prioritySelect');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompleted');
const clearAllBtn = document.getElementById('clearAll');
const progressText = document.getElementById('progressText');
const progressFill = document.getElementById('progressFill');
const themeToggle = document.getElementById('themeToggle');

// Load tasks & theme
document.addEventListener('DOMContentLoaded', () => {
  loadTheme();
  loadTasks();
  updateProgress();
});

// Add task
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', e => { if (e.key === 'Enter') addTask(); });

// Search filter
searchInput.addEventListener('input', () => filterTasks(document.querySelector('.filter-btn.active').dataset.filter));

// Filter buttons
filterBtns.forEach(btn => btn.addEventListener('click', () => {
  document.querySelector('.filter-btn.active').classList.remove('active');
  btn.classList.add('active');
  filterTasks(btn.dataset.filter);
}));

// Theme toggle
themeToggle.addEventListener('click', toggleTheme);

// Clear tasks
clearCompletedBtn.addEventListener('click', clearCompletedTasks);
clearAllBtn.addEventListener('click', clearAllTasks);

// ------------------- FUNCTIONS -------------------

function addTask() {
  const text = taskInput.value.trim();
  const dueDate = dueDateInput.value;
  const priority = prioritySelect.value;

  if (text === '') return alert('Enter a task!');

  const task = {
    id: Date.now(),
    text,
    completed: false,
    date: new Date().toLocaleString(),
    dueDate,
    priority
  };

  saveTask(task);
  createTaskElement(task);
  taskInput.value = '';
  dueDateInput.value = '';
  updateProgress();
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.classList.add(`priority-${task.priority}`);
  if (task.completed) li.classList.add('completed');

  const info = document.createElement('div');
  info.classList.add('task-info');
  info.innerHTML = `<span>${task.text}</span>
  <div class="task-meta">
    <small>Added: ${task.date}</small>
    ${task.dueDate ? `<small> | Due: ${task.dueDate}</small>` : ''}
  </div>`;

  const btns = document.createElement('div');
  btns.classList.add('action-btns');
  btns.innerHTML = `
    <button class="complete-btn">✔</button>
    <button class="edit-btn">✏️</button>
    <button class="delete-btn">🗑</button>
  `;

  btns.querySelector('.complete-btn').addEventListener('click', () => toggleComplete(task.id, li));
  btns.querySelector('.edit-btn').addEventListener('click', () => editTask(task.id, info.querySelector('span')));
  btns.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id, li));

  li.append(info, btns);
  taskList.appendChild(li);
}

function toggleComplete(id, li) {
  li.classList.toggle('completed');
  const tasks = getTasks();
  const task = tasks.find(t => t.id === id);
  task.completed = !task.completed;
  localStorage.setItem('tasks', JSON.stringify(tasks));
  updateProgress();
}

function editTask(id, span) {
  span.contentEditable = true;
  span.focus();
  span.addEventListener('blur', () => {
    span.contentEditable = false;
    const tasks = getTasks();
    const task = tasks.find(t => t.id === id);
    task.text = span.textContent;
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, { once: true });
}

function deleteTask(id, li) {
  if (confirm('Delete this task?')) {
    li.remove();
    const tasks = getTasks().filter(t => t.id !== id);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateProgress();
  }
}

function saveTask(task) {
  const tasks = getTasks();
  tasks.push(task);
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function getTasks() {
  return JSON.parse(localStorage.getItem('tasks')) || [];
}

function loadTasks() {
  const tasks = getTasks();
  tasks.forEach(createTaskElement);
}

function filterTasks(filter) {
  const query = searchInput.value.toLowerCase();
  const items = taskList.querySelectorAll('li');

  items.forEach(li => {
    const text = li.querySelector('span').textContent.toLowerCase();
    const match = text.includes(query);
    const isCompleted = li.classList.contains('completed');

    if (!match) return li.style.display = 'none';

    if (filter === 'all') li.style.display = 'flex';
    else if (filter === 'completed') li.style.display = isCompleted ? 'flex' : 'none';
    else li.style.display = isCompleted ? 'none' : 'flex';
  });
}

function clearCompletedTasks() {
  if (confirm('Clear all completed tasks?')) {
    const tasks = getTasks().filter(t => !t.completed);
    localStorage.setItem('tasks', JSON.stringify(tasks));
    taskList.innerHTML = '';
    loadTasks();
    updateProgress();
  }
}

function clearAllTasks() {
  if (confirm('Clear all tasks?')) {
    localStorage.removeItem('tasks');
    taskList.innerHTML = '';
    updateProgress();
  }
}

// Progress bar
function updateProgress() {
  const tasks = getTasks();
  if (tasks.length === 0) {
    progressText.textContent = 'Progress: 0%';
    progressFill.style.width = '0%';
    return;
  }
  const completed = tasks.filter(t => t.completed).length;
  const percent = Math.round((completed / tasks.length) * 100);
  progressText.textContent = `Progress: ${percent}%`;
  progressFill.style.width = `${percent}%`;
}

// Theme
function toggleTheme() {
  document.body.classList.toggle('dark');
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
}

function loadTheme() {
  const theme = localStorage.getItem('theme') || 'light';
  if (theme === 'dark') document.body.classList.add('dark');
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}
