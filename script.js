const API_BASE = 'https://dummyjson.com/todos';
const LS_KEY = 'my_todos';

const state = {
    todos: [],
    filter: ''
};

function loadLocal() {
    try {
        const local = localStorage.getItem(LS_KEY);
        return local ? JSON.parse(local) : null;
    } catch (e) {
        return null;
    }
}

async function loadApi() {
    try {
        const response = await fetch(API_BASE);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('Loaded from API:', data);

        if (Array.isArray(data.todos)) {
            return data.todos.map(apiT => {
                return {
                    todo: apiT.todo,
                    completed: apiT.completed
                };
            });
        } else {
            return [];
        }
    } catch (err) {
        console.warn('Failed to fetch from API:', err);
        return [];
    }
}

function saveLocal() {
    localStorage.setItem(LS_KEY, JSON.stringify(state.todos));
}

async function initTodos() {
    const local = loadLocal();
    if (local && Array.isArray(local) && local.length > 0) {
        state.todos = local;
        render();
    } else {
        const apiTodos = await loadApi();
        state.todos = apiTodos.length > 0 ? apiTodos : [];
        saveLocal();
        render();
    }
}

function render() {
    const listEl = document.getElementById('todoList');
    const filtered = state.todos.filter(t => t.todo.toLowerCase().includes(state.filter.toLowerCase()));

    listEl.innerHTML = filtered.map(todo => {
        const originalIndex = state.todos.findIndex(t => t.todo === todo.todo);
        return `
            <tr>
                <td data-label="#">${originalIndex + 1}</td>
                <td class="task-cell" data-label="Task">
                    <span class="task-text">${todo.todo}</span>
                    <input class="edit-input" type="text" value="${todo.todo}" data-index="${originalIndex}" style="display:none;">
                </td>
                <td data-label="Status">
                    <input type="checkbox" data-index="${originalIndex}" ${todo.completed ? 'checked' : ''}>
                    <span class="${todo.completed ? 'badge-done' : 'badge-pending'}">
                        ${todo.completed ? 'Done' : 'Pending'}
                    </span>
                </td>
                <td data-label="Actions">
                    <button data-index="${originalIndex}" class="editBtn">Edit</button>
                    <button data-index="${originalIndex}" class="saveBtn" style="display:none;">Save</button>
                    <button data-index="${originalIndex}" class="deleteBtn">Delete</button>
                </td>
            </tr>
        `;
    }).join('');

    document.getElementById('taskCount').textContent = state.todos.length;
}

initTodos();

document.getElementById('addTodoBtn').addEventListener('click', function (e) {
    const newTodoInput = document.getElementById('todoInput');
    const newTodoText = newTodoInput.value.trim();
    if (newTodoText) {
        state.todos.push({
            todo: newTodoText,
            completed: false
        });
        newTodoInput.value = '';
        saveLocal();
        render();
    }
});

document.getElementById('searchInput').addEventListener('input', function (e) {
    state.filter = e.target.value.toLowerCase();
    render();
});

document.getElementById('todoList').addEventListener('click', (e) => {
    const idx = e.target.dataset.index;

    // Toggle completed
    if (e.target.type === 'checkbox' && idx !== undefined) {
        state.todos[idx].completed = e.target.checked;
        saveLocal();
        render();
    }

    // Delete task
    if (e.target.classList.contains('deleteBtn')) {
        if (confirm('Delete this task?')) {
            state.todos.splice(idx, 1);
            saveLocal();
            render();
        }
    }

    // Start editing
    if (e.target.classList.contains('editBtn')) {
        const row = e.target.closest('tr');
        row.querySelector('.task-text').style.display = 'none';
        row.querySelector('.edit-input').style.display = 'inline-block';
        row.querySelector('.editBtn').style.display = 'none';
        row.querySelector('.saveBtn').style.display = 'inline-block';
    }

    // Save edited task
    if (e.target.classList.contains('saveBtn')) {
        const row = e.target.closest('tr');
        const input = row.querySelector('.edit-input');
        const newValue = input.value.trim();
        if (newValue) {
            state.todos[idx].todo = newValue;
            saveLocal();
            render();
        }
    }
});