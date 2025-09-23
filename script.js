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
    }
    catch (e) {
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
            return data.todos.map(apiT => { return { todo: apiT.todo, completed: apiT.completed } });
        } else {
            return [];
        }
    } catch (err) {
        console.warn('Failed to fetch from API:', err);
        return [];
    }

}
async function initTodos() {
    //load from local storage
    const local = loadLocal();
    if (local && Array.isArray(local) && local.length > 0) {
        state.todos = local;
        render();

    }

    else {

        //load from API
        const apiTodos = await loadApi();
        state.todos = apiTodos.length > 0 ? apiTodos : [];
        function saveLocal() {
            localStorage.setItem(LS_KEY, JSON.stringify(state.todos));
        }
        render();
    }
}

function render() {
    document.getElementById('todoList').innerHTML = state.todos.map((todo,index) => `<li>${index+1} ${todo.todo}</li>`).join('');
    taskCount.textContent = state.todos.length;

}
initTodos();
document.getElementById('addTodoBtn').addEventListener('click', function (e) {
    const newTodoInput = document.getElementById('todoInput');
    const newTodoText = newTodoInput.value.trim();
    if (newTodoText) {
        state.todos.push({ todo: newTodoText, completed: false });
        newTodoInput.value = '';
        localStorage.setItem(LS_KEY, JSON.stringify(state.todos));
        render();
    }
});

document.getElementById('searchInput').addEventListener('input', function (e) {
    const searchText = e.target.value.toLowerCase();
    const filteredTodos = state.todos.filter(t => t.todo.toLowerCase().includes(searchText));
    document.getElementById('todoList').innerHTML = filteredTodos.map((todo,index) => `<li>${index+1} ${todo.todo}</li>`).join('');
    taskCount.textContent = filteredTodos.length;
});