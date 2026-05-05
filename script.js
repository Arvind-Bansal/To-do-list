const addBtn = document.getElementById('addBtn');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const searchInput = document.getElementById('searchInput');
const taskCount = document.getElementById('taskCount');
const clearCompletedBtn = document.getElementById('clearCompleted');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = "all";
let searchQuery = "";

// Add task
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') addTask();
});

// Search
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.toLowerCase();
  renderTasks();
});

// Clear completed
clearCompletedBtn.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.completed);
  saveAndRender();
});

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: Date.now(),
    text,
    completed: false
  });

  taskInput.value = '';
  saveAndRender();
}

function renderTasks() {
  taskList.innerHTML = '';

  let filtered = tasks;

  if (currentFilter === 'completed') {
    filtered = filtered.filter(t => t.completed);
  } else if (currentFilter === 'pending') {
    filtered = filtered.filter(t => !t.completed);
  }

  if (searchQuery) {
    filtered = filtered.filter(t =>
      t.text.toLowerCase().includes(searchQuery)
    );
  }

  filtered.forEach(task => {
    const li = document.createElement('li');
    if (task.completed) li.classList.add('completed');

    // Editable text
    const span = document.createElement('span');
    span.textContent = task.text;

    span.ondblclick = () => {
      const input = document.createElement('input');
      input.value = task.text;

      input.onblur = () => {
        task.text = input.value.trim() || task.text;
        saveAndRender();
      };

      input.onkeypress = (e) => {
        if (e.key === 'Enter') input.blur();
      };

      li.replaceChild(input, span);
      input.focus();
    };

    const actions = document.createElement('div');
    actions.className = 'actions';

    // Complete
    const completeBtn = document.createElement('button');
    completeBtn.textContent = '✓';
    completeBtn.className = 'complete';
    completeBtn.onclick = () => {
      task.completed = !task.completed;
      saveAndRender();
    };

    // Delete
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '✕';
    deleteBtn.className = 'delete';
    deleteBtn.onclick = () => {
      tasks = tasks.filter(t => t.id !== task.id);
      saveAndRender();
    };

    actions.appendChild(completeBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(span);
    li.appendChild(actions);

    taskList.appendChild(li);
  });

  updateTaskCount();
}

function updateTaskCount() {
  const remaining = tasks.filter(t => !t.completed).length;
  taskCount.textContent = `${remaining} task(s) left`;
}

function filterTasks(type) {
  currentFilter = type;
  renderTasks();
}

function saveAndRender() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
  renderTasks();
}

// Init
renderTasks();