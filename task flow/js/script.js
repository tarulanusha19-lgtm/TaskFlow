/* =========================================
   TASKFLOW - SMART TASK MANAGEMENT
   Main JavaScript File
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. GET HTML ELEMENTS
    // =====================================

    const taskForm = document.getElementById("taskForm");
    const taskModal = document.getElementById("taskModal");

    const openTaskModal = document.getElementById("openTaskModal");
    const emptyAddButton = document.getElementById("emptyAddButton");

    const closeTaskModal = document.getElementById("closeTaskModal");
    const cancelTask = document.getElementById("cancelTask");

    const taskList = document.getElementById("taskList");

    const taskTitle = document.getElementById("taskTitle");
    const taskDescription = document.getElementById("taskDescription");
    const taskDate = document.getElementById("taskDate");
    const taskPriority = document.getElementById("taskPriority");
    const taskCategory = document.getElementById("taskCategory");
    const taskId = document.getElementById("taskId");

    const modalTitle = document.getElementById("modalTitle");

    const searchInput = document.getElementById("searchInput");
    const sortTasks = document.getElementById("sortTasks");

    const themeToggle = document.getElementById("themeToggle");

    const totalTasksElement = document.getElementById("totalTasks");
    const completedTasksElement = document.getElementById("completedTasks");
    const pendingTasksElement = document.getElementById("pendingTasks");
    const overdueTasksElement = document.getElementById("overdueTasks");

    const progressPercentage = document.getElementById("progressPercentage");
    const progressFill = document.getElementById("progressFill");

    const currentDateElement = document.getElementById("currentDate");

    const pageTitle = document.getElementById("pageTitle");
    const taskSectionTitle = document.getElementById("taskSectionTitle");

    const navLinks = document.querySelectorAll(".nav-link");
    const filterButtons = document.querySelectorAll(".filter-button");


    // =====================================
    // 2. APPLICATION DATA
    // =====================================

    let tasks = [];

    let currentFilter = "all";
    let currentView = "dashboard";
    let searchText = "";

    // Load tasks from Local Storage

    try {
        const savedTasks = localStorage.getItem("taskflow_tasks");

        if (savedTasks) {
            const parsedTasks = JSON.parse(savedTasks);

            if (Array.isArray(parsedTasks)) {
                tasks = parsedTasks.filter(task =>
                    task &&
                    typeof task.id === "string" &&
                    typeof task.title === "string"
                );
            }
        }

    } catch (error) {
        console.error("Unable to load saved tasks:", error);
        tasks = [];
    }


    // =====================================
    // 3. HELPER FUNCTIONS
    // =====================================

    function getLocalDate() {

        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }


    function formatDate(date) {

        if (!date) {
            return "No deadline";
        }

        const parts = date.split("-");

        if (parts.length !== 3) {
            return "Invalid date";
        }

        return new Date(
            Number(parts[0]),
            Number(parts[1]) - 1,
            Number(parts[2])
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    function saveTasks() {

        localStorage.setItem(
            "taskflow_tasks",
            JSON.stringify(tasks)
        );

    }


    // =====================================
    // 4. CURRENT DATE
    // =====================================

    function displayCurrentDate() {

        const today = new Date();

        currentDateElement.textContent =
            today.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });

    }

    displayCurrentDate();


    // =====================================
    // 5. OPEN AND CLOSE MODAL
    // =====================================

    function openModal() {

        taskForm.reset();

        taskId.value = "";

        modalTitle.textContent = "Create New Task";

        taskPriority.value = "medium";

        taskDate.value = "";

        taskModal.classList.add("show");

        taskTitle.focus();

    }


    function closeModal() {

        taskModal.classList.remove("show");

        taskForm.reset();

        taskId.value = "";

    }


    openTaskModal.addEventListener("click", openModal);

    emptyAddButton.addEventListener("click", openModal);

    closeTaskModal.addEventListener("click", closeModal);

    cancelTask.addEventListener("click", closeModal);


    taskModal.addEventListener("click", (event) => {

        if (event.target === taskModal) {
            closeModal();
        }

    });


    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {
            closeModal();
        }

    });


    // =====================================
    // 6. ADD AND EDIT TASKS
    // =====================================

    taskForm.addEventListener("submit", (event) => {

        event.preventDefault();

        const title = taskTitle.value.trim();

        if (!title) {
            alert("Please enter a task title.");
            taskTitle.focus();
            return;
        }

        const existingTask = tasks.find(
            task => task.id === taskId.value
        );

        const taskData = {

            title: title,

            description: taskDescription.value.trim(),

            dueDate: taskDate.value,

            priority: taskPriority.value,

            category: taskCategory.value,

            completed: existingTask
                ? existingTask.completed
                : false,

            important: existingTask
                ? existingTask.important
                : false,

            createdAt: existingTask
                ? existingTask.createdAt
                : new Date().toISOString()

        };


        // EDIT EXISTING TASK

        if (existingTask) {

            Object.assign(existingTask, taskData);

            alert("Task updated successfully!");

        }

        // ADD NEW TASK

        else {

            const newTask = {

                id: crypto.randomUUID(),

                ...taskData

            };

            tasks.unshift(newTask);

            alert("Task added successfully!");

        }


        saveTasks();

        renderTasks();

        updateStatistics();

        closeModal();

    });


    // =====================================
    // 7. EDIT TASK
    // =====================================

    function editTask(id) {

        const task = tasks.find(
            item => item.id === id
        );

        if (!task) return;

        taskId.value = task.id;

        taskTitle.value = task.title;

        taskDescription.value = task.description || "";

        taskDate.value = task.dueDate || "";

        taskPriority.value = task.priority;

        taskCategory.value = task.category;

        modalTitle.textContent = "Edit Task";

        taskModal.classList.add("show");

    }


    // =====================================
    // 8. DELETE TASK
    // =====================================

    function deleteTask(id) {

        const confirmation = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmation) return;

        tasks = tasks.filter(
            task => task.id !== id
        );

        saveTasks();

        renderTasks();

        updateStatistics();

    }


    // =====================================
    // 9. COMPLETE TASK
    // =====================================

    function toggleTask(id) {

        const task = tasks.find(
            item => item.id === id
        );

        if (!task) return;

        task.completed = !task.completed;

        saveTasks();

        renderTasks();

        updateStatistics();

    }


    // =====================================
    // 10. IMPORTANT TASK
    // =====================================

    function toggleImportant(id) {

        const task = tasks.find(
            item => item.id === id
        );

        if (!task) return;

        task.important = !task.important;

        saveTasks();

        renderTasks();

    }


    // =====================================
    // 11. DISPLAY TASKS
    // =====================================

    function renderTasks() {

        taskList.innerHTML = "";

        let filteredTasks = [...tasks];

        const today = getLocalDate();


        // VIEW FILTERS

        if (currentView === "today") {

            filteredTasks = filteredTasks.filter(
                task => task.dueDate === today
            );

        }

        else if (currentView === "upcoming") {

            filteredTasks = filteredTasks.filter(
                task =>
                    !task.completed &&
                    task.dueDate &&
                    task.dueDate > today
            );

        }

        else if (currentView === "important") {

            filteredTasks = filteredTasks.filter(
                task => task.important
            );

        }

        else if (currentView === "completed") {

            filteredTasks = filteredTasks.filter(
                task => task.completed
            );

        }


        // STATUS FILTERS

        if (currentFilter === "pending") {

            filteredTasks = filteredTasks.filter(
                task => !task.completed
            );

        }

        else if (currentFilter === "completed") {

            filteredTasks = filteredTasks.filter(
                task => task.completed
            );

        }


        // SEARCH

        if (searchText) {

            filteredTasks = filteredTasks.filter(task => {

                const searchableText = (

                    task.title + " " +
                    task.description + " " +
                    task.category

                ).toLowerCase();

                return searchableText.includes(searchText);

            });

        }


        // SORT TASKS

        if (sortTasks.value === "newest") {

            filteredTasks.sort(
                (a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
            );

        }

        else if (sortTasks.value === "oldest") {

            filteredTasks.sort(
                (a, b) =>
                    new Date(a.createdAt) - new Date(b.createdAt)
            );

        }

        else if (sortTasks.value === "priority") {

            const priorityOrder = {
                high: 1,
                medium: 2,
                low: 3
            };

            filteredTasks.sort(
                (a, b) =>
                    priorityOrder[a.priority] -
                    priorityOrder[b.priority]
            );

        }

        else if (sortTasks.value === "dueDate") {

            filteredTasks.sort((a, b) => {

                if (!a.dueDate) return 1;

                if (!b.dueDate) return -1;

                return a.dueDate.localeCompare(b.dueDate);

            });

        }


        // EMPTY STATE

        if (filteredTasks.length === 0) {

            const emptyMessage = document.createElement("div");

            emptyMessage.className = "empty-state";

            const icon = document.createElement("div");
            icon.className = "empty-icon";
            icon.textContent = "✓";

            const heading = document.createElement("h3");
            heading.textContent = "No tasks found!";

            const description = document.createElement("p");
            description.textContent =
                "Your tasks will appear here when available.";

            emptyMessage.append(
                icon,
                heading,
                description
            );

            taskList.appendChild(emptyMessage);

            return;

        }


        // CREATE TASK CARDS

        filteredTasks.forEach(task => {

            const card = document.createElement("div");

            card.className = "task-card";

            if (task.completed) {
                card.classList.add("completed");
            }


            // CHECKBOX

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";

            checkbox.className = "task-checkbox";

            checkbox.checked = task.completed;

            checkbox.setAttribute("aria-label", "Complete task");


            // TASK INFORMATION

            const info = document.createElement("div");

            info.className = "task-info";

            const heading = document.createElement("h3");

            heading.textContent = task.title;

            const description = document.createElement("p");

            description.textContent =
                task.description || "No description";


            // BADGES

            const meta = document.createElement("div");

            meta.className = "task-meta";

            const priorityBadge = document.createElement("span");

            priorityBadge.className =
                `task-badge priority-${task.priority}`;

            priorityBadge.textContent =
                task.priority.charAt(0).toUpperCase() +
                task.priority.slice(1) +
                " Priority";


            const categoryBadge = document.createElement("span");

            categoryBadge.className = "task-badge";

            categoryBadge.style.background = "var(--primary-light)";

            categoryBadge.style.color = "var(--primary)";

            categoryBadge.textContent = task.category;


            const dateBadge = document.createElement("span");

            dateBadge.className = "task-badge";

            dateBadge.style.background = "var(--background)";

            dateBadge.style.color = "var(--muted)";

            dateBadge.textContent = formatDate(task.dueDate);


            meta.append(
                priorityBadge,
                categoryBadge,
                dateBadge
            );


            // TASK ACTIONS

            const actions = document.createElement("div");

            actions.className = "task-actions";


            const importantButton = document.createElement("button");

            importantButton.type = "button";

            importantButton.textContent =
                task.important ? "★" : "☆";

            importantButton.title = "Toggle important";


            const editButton = document.createElement("button");

            editButton.type = "button";

            editButton.textContent = "✎";

            editButton.title = "Edit task";


            const deleteButton = document.createElement("button");

            deleteButton.type = "button";

            deleteButton.textContent = "×";

            deleteButton.title = "Delete task";


            actions.append(
                importantButton,
                editButton,
                deleteButton
            );


            info.append(
                heading,
                description,
                meta
            );


            card.append(
                checkbox,
                info,
                actions
            );


            // ADD TO PAGE

            taskList.appendChild(card);


            // EVENT LISTENERS

            checkbox.addEventListener("change", () => {

                toggleTask(task.id);

            });


            importantButton.addEventListener("click", () => {

                toggleImportant(task.id);

            });


            editButton.addEventListener("click", () => {

                editTask(task.id);

            });


            deleteButton.addEventListener("click", () => {

                deleteTask(task.id);

            });

        });

    }


    // =====================================
    // 12. DASHBOARD STATISTICS
    // =====================================

    function updateStatistics() {

        const total = tasks.length;

        const completed = tasks.filter(
            task => task.completed
        ).length;

        const pending = total - completed;

        const today = getLocalDate();

        const overdue = tasks.filter(
            task =>
                !task.completed &&
                task.dueDate &&
                task.dueDate < today
        ).length;


        totalTasksElement.textContent = total;

        completedTasksElement.textContent = completed;

        pendingTasksElement.textContent = pending;

        overdueTasksElement.textContent = overdue;


        // PROGRESS CALCULATION

        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);


        progressPercentage.textContent = percentage + "%";

        progressFill.style.width = percentage + "%";

    }


    // =====================================
    // 13. SEARCH TASKS
    // =====================================

    searchInput.addEventListener("input", () => {

        searchText = searchInput.value.trim().toLowerCase();

        renderTasks();

    });


    // =====================================
    // 14. FILTER TASKS
    // =====================================

    filterButtons.forEach(button => {

        button.addEventListener("click", () => {

            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            currentFilter = button.dataset.filter;

            renderTasks();

        });

    });


    // =====================================
    // 15. SORT TASKS
    // =====================================

    sortTasks.addEventListener("change", () => {

        renderTasks();

    });


    // =====================================
    // 16. NAVIGATION
    // =====================================

    const viewTitles = {

        dashboard: "Dashboard",
        all: "All Tasks",
        today: "My Day",
        upcoming: "Upcoming Tasks",
        important: "Important Tasks",
        completed: "Completed Tasks"

    };


    navLinks.forEach(link => {

        link.addEventListener("click", (event) => {

            event.preventDefault();

            navLinks.forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");

            currentView = link.dataset.view;

            pageTitle.textContent = viewTitles[currentView];

            taskSectionTitle.textContent =
                currentView === "dashboard"
                    ? "Your Tasks"
                    : viewTitles[currentView];


            // Reset status filter when changing sections

            currentFilter = "all";

            filterButtons.forEach(button => {

                button.classList.toggle(
                    "active",
                    button.dataset.filter === "all"
                );

            });


            renderTasks();

        });

    });


    // =====================================
    // 17. DARK MODE
    // =====================================

    function applyTheme(isDark) {

        document.body.classList.toggle("dark", isDark);

        const themeText = themeToggle.querySelector(
            "span:last-child"
        );

        themeText.textContent = isDark
            ? "Light Mode"
            : "Dark Mode";

    }


    const savedTheme = localStorage.getItem(
        "taskflow_theme"
    );

    applyTheme(savedTheme === "dark");


    themeToggle.addEventListener("click", () => {

        const isDark = !document.body.classList.contains("dark");

        applyTheme(isDark);

        localStorage.setItem(
            "taskflow_theme",
            isDark ? "dark" : "light"
        );

    });


    // =====================================
    // 18. INITIALIZE APPLICATION
    // =====================================

    function initializeApp() {

        renderTasks();

        updateStatistics();

        displayCurrentDate();

        console.log("TaskFlow initialized successfully!");

    }

    initializeApp();

});