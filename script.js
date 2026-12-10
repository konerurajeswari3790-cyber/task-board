const dialog = document.querySelector("#taskDialog");
const taskForm = document.querySelector("#taskForm");
const openButton = document.querySelector("#openAddTask");
const closeButton = document.querySelector("#closeDialog");

const defaultTasks = [
  { id: 1, title: "Research competitor products", priority: "high", dueDate: "2026-12-12", status: "todo" },
  { id: 2, title: "Write project brief", priority: "medium", dueDate: "2026-12-14", status: "todo" },
  { id: 3, title: "Design dashboard wireframes", priority: "high", dueDate: "2026-12-11", status: "progress" },
  { id: 4, title: "Review design system", priority: "low", dueDate: "", status: "progress" },
  { id: 5, title: "Set up project repository", priority: "medium", dueDate: "", status: "done" },
  { id: 6, title: "Create initial task board", priority: "low", dueDate: "", status: "done" }
];

let tasks = loadTasks();
let draggedTaskId = null;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem("task-board-tasks"));
    return Array.isArray(saved) ? saved : defaultTasks;
  } catch {
    return defaultTasks;
  }
}

function saveTasks() {
  localStorage.setItem("task-board-tasks", JSON.stringify(tasks));
}

function formatDueDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  return `Due ${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

function render() {
  document.querySelectorAll("[data-list]").forEach((list) => {
    list.innerHTML = "";
  });

  tasks.forEach((task) => {
    const list = document.querySelector(`[data-list="${task.status}"]`);
    if (!list) return;

    const card = document.createElement("article");
    card.className = `task-card${task.status === "done" ? " done" : ""}`;
    card.draggable = true;
    card.dataset.id = task.id;

    card.innerHTML = `
      <button class="card-menu" type="button" aria-label="Delete ${escapeHtml(task.title)}" title="Delete task">&times;</button>
      <h3>${escapeHtml(task.title)}</h3>
      <div class="card-footer">
        <span class="priority priority-${task.priority}">${task.priority}</span>
        ${task.dueDate ? `<span class="due-date">${formatDueDate(task.dueDate)}</span>` : ""}
      </div>
    `;

    card.querySelector(".card-menu").addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks();
      render();
    });

    card.addEventListener("dragstart", () => {
      draggedTaskId = task.id;
      card.classList.add("dragging");
    });

    card.addEventListener("dragend", () => {
      draggedTaskId = null;
      card.classList.remove("dragging");
    });

    list.appendChild(card);
  });

  ["todo", "progress", "done"].forEach((status) => {
    const count = tasks.filter((task) => task.status === status).length;
    document.querySelector(`[data-count="${status}"]`).textContent = count;
  });
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

openButton.addEventListener("click", () => {
  taskForm.reset();
  dialog.showModal();
  document.querySelector("#taskTitle").focus();
});

closeButton.addEventListener("click", () => dialog.close());

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(taskForm);
  tasks.push({
    id: Date.now(),
    title: data.get("title").trim(),
    priority: data.get("priority"),
    dueDate: data.get("dueDate"),
    status: data.get("status")
  });
  saveTasks();
  dialog.close();
  render();
});

document.querySelectorAll(".column").forEach((column) => {
  column.addEventListener("dragover", (event) => {
    event.preventDefault();
    column.classList.add("drag-over");
  });

  column.addEventListener("dragleave", () => {
    column.classList.remove("drag-over");
  });

  column.addEventListener("drop", (event) => {
    event.preventDefault();
    column.classList.remove("drag-over");
    if (draggedTaskId === null) return;

    const task = tasks.find((item) => item.id === draggedTaskId);
    if (task) {
      task.status = column.dataset.status;
      saveTasks();
      render();
    }
  });
});

render();