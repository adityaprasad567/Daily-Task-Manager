const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const filter = document.getElementById('filter');
const count = document.getElementById('task-count');
const empty = document.getElementById('empty-message');

let tasks = [];
try {
  const saved = JSON.parse(localStorage.getItem('dailyTasks') || '[]');
  if (Array.isArray(saved)) {
    tasks = saved.filter(task => task && typeof task.text === 'string' && typeof task.completed === 'boolean');
  }
} catch (error) {
  console.warn('Saved tasks could not be loaded.', error);
}

function saveTasks() {
  try {
    localStorage.setItem('dailyTasks', JSON.stringify(tasks));
  } catch (error) {
    console.warn('Browser storage is unavailable.', error);
  }
}

function renderTasks() {
  list.replaceChildren();
  const visible = tasks.filter(task => {
    if (filter.value === 'pending') return !task.completed;
    if (filter.value === 'completed') return task.completed;
    return true;
  });

  visible.forEach(task => {
    const li = document.createElement('li');
    li.className = task.completed ? 'task completed' : 'task';
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });
    const title = document.createElement('span');
    title.textContent = task.text;
    label.append(checkbox, title);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', 'Delete task: ' + task.text);
    remove.addEventListener('click', () => {
      tasks = tasks.filter(item => item !== task);
      saveTasks();
      renderTasks();
    });
    li.append(label, remove);
    list.appendChild(li);
  });

  const completed = tasks.filter(task => task.completed).length;
  count.textContent = `${tasks.length} total | ${completed} completed | ${tasks.length - completed} pending`;
  empty.hidden = visible.length > 0;
  empty.textContent = tasks.length ? 'No tasks match this filter.' : 'No tasks yet. Add one above!';
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ text, completed: false });
  saveTasks();
  input.value = '';
  filter.value = 'all';
  renderTasks();
  input.focus();
});

filter.addEventListener('change', renderTasks);
renderTasks();
