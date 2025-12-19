const itemsPerPage = 3; // same as your screenshots
let todos = []; // tasks storage
let currentPage = 1;

// --- DOM refs (use the same ids as your HTML) ---
const addBtn = document.getElementById("addBtn");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const pagination = document.getElementById("pagination");
const errorMessageEl = document.querySelector(".error-message");

// --- Helpers ---
function showErrorMessage(message) {
  if (!errorMessageEl) return;
  errorMessageEl.textContent = message;
  errorMessageEl.style.display = "block";
  setTimeout(() => {
    errorMessageEl.style.display = "none";
  }, 3000);
}

function saveTodosToStorage() {
  try {
    localStorage.setItem("todos", JSON.stringify(todos));
  } catch (e) {
    // ignore
  }
}

function loadTodosFromStorage() {
  try {
    const s = localStorage.getItem("todos");
    if (s) todos = JSON.parse(s);
  } catch (e) {
    todos = [];
  }
}

// --- Add Task ---
addBtn.addEventListener("click", () => {
  const text = (todoInput.value || "").trim();
  if (!text) {
    showErrorMessage("Task cannot be empty.");
    return;
  }
  todos.unshift(text); // add at beginning like your screenshot
  todoInput.value = "";
  currentPage = 1; // show newest on first page
  saveTodosToStorage();
  renderTodos();
  renderPagination();
});

// --- Render Todos (for current page) ---
function renderTodos() {
  todoList.innerHTML = ""; // clear
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const pageItems = todos.slice(start, end);

  pageItems.forEach((taskText, indexOnPage) => {
    const globalIndex = start + indexOnPage;

    const li = document.createElement("li");
    li.className = "todo-item";

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = taskText;

    // edit button
    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";

    // delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";

    li.appendChild(span);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);

    // edit handler
    editBtn.addEventListener("click", () => {
      editTask(globalIndex, li, span);
    });

    // delete handler
    deleteBtn.addEventListener("click", () => {
      deleteTask(globalIndex);
    });
  });
}

// --- Edit task: replaces text with input + save ---
function editTask(index, liElement, spanElement) {
  // create input and save button
  const input = document.createElement("input");
  input.type = "text";
  input.value = todos[index];
  input.className = "edit-input";

  const saveBtn = document.createElement("button");
  saveBtn.className = "save-btn";
  saveBtn.textContent = "Save";

  // Replace span with input and show save button
  liElement.replaceChild(input, spanElement);
  liElement.appendChild(saveBtn);

  // Focus input
  input.focus();
  input.select();

  // Save handler
  const onSave = () => {
    const updated = (input.value || "").trim();
    if (!updated) {
      showErrorMessage("Task cannot be empty.");
      return;
    }
    todos[index] = updated;
    saveTodosToStorage();
    renderTodos();
    renderPagination();
  };

  saveBtn.addEventListener("click", onSave);

  // Optional: allow Enter to save
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") onSave();
    if (e.key === "Escape") {
      renderTodos();
    }
  });
}

// --- Delete task ---
function deleteTask(index) {
  todos.splice(index, 1);
  // if deleting last on current page and page becomes empty, go to previous page
  const totalPages = Math.max(1, Math.ceil(todos.length / itemsPerPage));
  if (currentPage > totalPages) currentPage = totalPages;

  saveTodosToStorage();
  renderTodos();
  renderPagination();
}

// --- Pagination rendering ---
function renderPagination() {
  pagination.innerHTML = "";
  const totalPages = Math.max(1, Math.ceil(todos.length / itemsPerPage));

  // previous button
  const prev = document.createElement("button");
  prev.textContent = "Prev";
  prev.disabled = currentPage === 1;
  prev.addEventListener("click", () => {
    if (currentPage > 1) currentPage--;
    renderTodos();
    renderPagination();
  });
  pagination.appendChild(prev);

  // page numbers (simple)
  for (let p = 1; p <= totalPages; p++) {
    const btn = document.createElement("button");
    btn.textContent = String(p);
    if (p === currentPage) {
      btn.disabled = true;
    }
    btn.addEventListener("click", () => {
      currentPage = p;
      renderTodos();
      renderPagination();
    });
    pagination.appendChild(btn);
  }

  // next button
  const next = document.createElement("button");
  next.textContent = "Next";
  next.disabled = currentPage === totalPages;
  next.addEventListener("click", () => {
    if (currentPage < totalPages) currentPage++;
    renderTodos();
    renderPagination();
  });
  pagination.appendChild(next);
}

// --- Init ---
function init() {
  loadTodosFromStorage();
  renderTodos();
  renderPagination();
}
init();