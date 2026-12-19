(function () {
  "use strict";

  const STORAGE_KEY = "taskflow.tasks.v1";
  const taskForm = document.querySelector("#task-form");
  const taskInput = document.querySelector("#task-input");
  const taskList = document.querySelector("#task-list");
  const emptyState = document.querySelector("#empty-state");
  const emptyTitle = document.querySelector("#empty-title");
  const emptyDescription = document.querySelector("#empty-description");
  const storageNotice = document.querySelector("#storage-notice");
  const totalCount = document.querySelector("#total-count");
  const completedCount = document.querySelector("#completed-count");
  const remainingCount = document.querySelector("#remaining-count");
  const allFilterCount = document.querySelector("#all-filter-count");
  const progressLabel = document.querySelector("#progress-label");
  const progressBar = document.querySelector("#progress-bar");
  const progressFill = document.querySelector("#progress-fill");
  const listHint = document.querySelector("#list-hint");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));

  let tasks = [];
  let activeFilter = "all";
  let storageAvailable = true;
  let editingTaskId = null;

  function isValidTask(task) {
    return task !== null
      && typeof task === "object"
      && typeof task.id === "string"
      && typeof task.text === "string"
      && task.text.trim().length > 0
      && typeof task.completed === "boolean";
  }

  function loadTasks() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === null) return;

      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) {
        throw new Error("Saved task data is not a list.");
      }

      tasks = parsed.filter(isValidTask).map(function (task) {
        return { id: task.id, text: task.text.trim(), completed: task.completed };
      });

      if (tasks.length !== parsed.length) {
        showStorageNotice("Some saved tasks were invalid and could not be restored.");
      }
    } catch (error) {
      storageAvailable = false;
      showStorageNotice("Saved tasks could not be read. Changes will stay in this tab only.");
      console.error("TaskFlow could not load saved tasks:", error);
    }
  }

  function saveTasks() {
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      storageNotice.hidden = true;
      storageNotice.textContent = "";
    } catch (error) {
      storageAvailable = false;
      showStorageNotice("Your browser couldn't save changes. Your tasks will remain until this tab is closed.");
      console.error("TaskFlow could not save tasks:", error);
    }
  }

  function showStorageNotice(message) {
    storageNotice.textContent = message;
    storageNotice.hidden = false;
  }

  function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function getVisibleTasks() {
    if (activeFilter === "active") return tasks.filter(function (task) { return !task.completed; });
    if (activeFilter === "completed") return tasks.filter(function (task) { return task.completed; });
    return tasks;
  }

  function createIcon(name) {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 20 20");
    icon.setAttribute("fill", "none");
    icon.setAttribute("aria-hidden", "true");

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    if (name === "check") {
      path.setAttribute("d", "m4 10.5 4 4 8-9");
      path.setAttribute("stroke", "currentColor");
      path.setAttribute("stroke-width", "2");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
    } else if (name === "edit") {
      path.setAttribute("d", "m12.8 4.2 3 3M5 15l.7-3.1L13.9 3.7a1.6 1.6 0 0 1 2.3 2.3L8 14.2 5 15Z");
      path.setAttribute("stroke", "currentColor");
      path.setAttribute("stroke-width", "1.5");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
    } else {
      path.setAttribute("d", "M4 6h12M8 6V4h4v2m2 0-.7 10H6.7L6 6m2.5 3v4m3-4v4");
      path.setAttribute("stroke", "currentColor");
      path.setAttribute("stroke-width", "1.5");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
    }
    icon.appendChild(path);
    return icon;
  }

  function createActionButton(label, className, iconName, handler) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.setAttribute("aria-label", label);
    button.appendChild(createIcon(iconName));
    button.addEventListener("click", handler);
    return button;
  }

  function renderTask(task) {
    const item = document.createElement("li");
    item.className = "task-item" + (task.completed ? " is-completed" : "");
    item.dataset.taskId = task.id;

    const checkButton = document.createElement("button");
    checkButton.type = "button";
    checkButton.className = "task-check";
    checkButton.setAttribute("aria-label", task.completed ? "Mark task as active" : "Mark task as completed");
    checkButton.setAttribute("aria-pressed", String(task.completed));
    if (task.completed) checkButton.appendChild(createIcon("check"));
    checkButton.addEventListener("click", function () {
      task.completed = !task.completed;
      saveTasks();
      render();
    });
    item.appendChild(checkButton);

    if (editingTaskId === task.id) {
      renderEditForm(item, task);
      return item;
    }

    const text = document.createElement("p");
    text.className = "task-text";
    text.textContent = task.text;
    item.appendChild(text);

    const actions = document.createElement("div");
    actions.className = "task-actions";
    actions.appendChild(createActionButton("Edit task", "task-action", "edit", function () {
      editingTaskId = task.id;
      render();
      const input = taskList.querySelector(".task-edit-input");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }));
    actions.appendChild(createActionButton("Delete task", "task-action delete", "delete", function () {
      if (!window.confirm("Delete this task? This can't be undone.")) return;
      tasks = tasks.filter(function (entry) { return entry.id !== task.id; });
      saveTasks();
      render();
    }));
    item.appendChild(actions);
    return item;
  }

  function renderEditForm(item, task) {
    const form = document.createElement("form");
    form.className = "edit-actions";
    form.style.flex = "1";
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      saveEdit(task.id, input.value);
    });

    const input = document.createElement("input");
    input.className = "task-edit-input";
    input.type = "text";
    input.maxLength = 240;
    input.value = task.text;
    input.setAttribute("aria-label", "Edit task");
    input.addEventListener("input", function () {
      input.setCustomValidity("");
    });
    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        editingTaskId = null;
        render();
      }
    });

    const actions = document.createElement("div");
    actions.className = "edit-actions";
    const saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.className = "edit-action save";
    saveButton.textContent = "Save";
    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "edit-action";
    cancelButton.textContent = "Cancel";
    cancelButton.addEventListener("click", function () {
      editingTaskId = null;
      render();
    });

    actions.appendChild(saveButton);
    actions.appendChild(cancelButton);
    form.appendChild(input);
    form.appendChild(actions);
    item.appendChild(form);
  }

  function saveEdit(taskId, value) {
    const text = value.trim();
    if (!text) {
      const input = taskList.querySelector(".task-edit-input");
      if (input) {
        input.setCustomValidity("A task can't be empty.");
        input.reportValidity();
      }
      return;
    }

    const task = tasks.find(function (entry) { return entry.id === taskId; });
    if (!task) return;
    task.text = text;
    editingTaskId = null;
    saveTasks();
    render();
  }

  function render() {
    const completed = tasks.filter(function (task) { return task.completed; }).length;
    const remaining = tasks.length - completed;
    const percentage = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

    totalCount.textContent = String(tasks.length);
    completedCount.textContent = String(completed);
    remainingCount.textContent = String(remaining);
    allFilterCount.textContent = String(tasks.length);
    progressLabel.textContent = percentage + "%";
    progressBar.setAttribute("aria-valuenow", String(percentage));
    progressFill.style.width = percentage + "%";
    listHint.textContent = tasks.length === 0
      ? "Your list is looking peaceful."
      : remaining === 0 ? "Everything is checked off. Amazing!" : remaining + (remaining === 1 ? " task to go" : " tasks to go");

    filterButtons.forEach(function (button) {
      const selected = button.dataset.filter === activeFilter;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    taskList.replaceChildren();
    const visibleTasks = getVisibleTasks();
    visibleTasks.forEach(function (task) {
      taskList.appendChild(renderTask(task));
    });

    const isEmpty = visibleTasks.length === 0;
    emptyState.hidden = !isEmpty;
    if (isEmpty && activeFilter !== "all") {
      emptyTitle.textContent = activeFilter === "active" ? "All caught up." : "Nothing completed just yet.";
      emptyDescription.textContent = activeFilter === "active"
        ? "Enjoy the breathing room, or add another task."
        : "Check off a task when you're ready to celebrate.";
    } else if (isEmpty) {
      emptyTitle.textContent = "A clear page feels good.";
      emptyDescription.textContent = "Add your first task above and make today yours.";
    }
  }

  taskForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const text = taskInput.value.trim();
    if (!text) {
      taskInput.focus();
      return;
    }

    tasks.unshift({ id: createId(), text: text, completed: false });
    activeFilter = "all";
    editingTaskId = null;
    taskInput.value = "";
    saveTasks();
    render();
    taskInput.focus();
  });

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.dataset.filter;
      editingTaskId = null;
      render();
    });
  });

  loadTasks();
  render();
})();
