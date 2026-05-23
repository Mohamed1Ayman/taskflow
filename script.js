
        // ========== DOM ELEMENTS ==========
        const taskInput = document.getElementById('taskInput');
        const addBtn = document.getElementById('addBtn');
        const tasksList = document.getElementById('tasksList');
        const totalTasks = document.getElementById('totalTasks');
        const doneTasks = document.getElementById('doneTasks');
        const remainingText = document.getElementById('remainingText');
        const resetBtn = document.getElementById('resetBtn');
        const clearDoneBtn = document.getElementById('clearDoneBtn');
        const filterBtns = document.querySelectorAll('.filter-btn');

        // ========== STATE ==========
        let tasks = JSON.parse(localStorage.getItem('taskflow_tasks')) || [];
        let currentFilter = 'all';

        // ========== FUNCTIONS ==========
        function saveTasks() {
            localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
        }

        function formatTime(timestamp) {
            const date = new Date(timestamp);
            const now = new Date();
            const diff = now - date;
            
            if (diff < 60000) return 'Just now';
            if (diff < 3600000) return Math.floor(diff / 60000) + ' minutes ago';
            if (diff < 86400000) return Math.floor(diff / 3600000) + ' hours ago';
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }

        function addTask(text) {
            const task = {
                id: Date.now(),
                text: text.trim(),
                done: false,
                createdAt: Date.now()
            };
            tasks.unshift(task);
            saveTasks();
            renderTasks();
            taskInput.value = '';
            taskInput.focus();
        }

        function toggleTask(id) {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.done = !task.done;
                saveTasks();
                renderTasks();
            }
        }

        function deleteTask(id) {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
        }

        function resetAllTasks() {
            if (tasks.length === 0) return;
            if (confirm('Are you sure you want to delete ALL tasks? This cannot be undone.')) {
                tasks = [];
                saveTasks();
                renderTasks();
            }
        }

        function clearDoneTasks() {
            const doneCount = tasks.filter(t => t.done).length;
            if (doneCount === 0) return;
            tasks = tasks.filter(t => !t.done);
            saveTasks();
            renderTasks();
        }

        function getFilteredTasks() {
            if (currentFilter === 'active') return tasks.filter(t => !t.done);
            if (currentFilter === 'done') return tasks.filter(t => t.done);
            return tasks;
        }

        function renderTasks() {
            const filteredTasks = getFilteredTasks();
            
            // Update stats
            const doneCount = tasks.filter(t => t.done).length;
            totalTasks.textContent = tasks.length;
            doneTasks.textContent = doneCount;
            remainingText.textContent = `${tasks.length - doneCount} tasks remaining`;

            // Render tasks
            if (filteredTasks.length === 0) {
                let message = 'No tasks yet';
                let subMessage = 'Add your first task above';
                let icon = 'fa-clipboard';
                
                if (currentFilter === 'done') {
                    message = 'No completed tasks';
                    subMessage = 'Complete some tasks to see them here';
                    icon = 'fa-circle-check';
                } else if (currentFilter === 'active') {
                    message = 'No active tasks';
                    subMessage = 'All tasks are completed!';
                    icon = 'fa-party-horn';
                }
                
                tasksList.innerHTML = `
                    <div class="empty-state">
                        <i class="fa-regular ${icon}"></i>
                        <p>${message}</p>
                        <span>${subMessage}</span>
                    </div>
                `;
                return;
            }

            tasksList.innerHTML = filteredTasks.map(task => `
                <div class="task-item ${task.done ? 'done' : ''}" data-id="${task.id}">
                    <div class="checkbox">
                        ${task.done ? '<i class="fa-solid fa-check"></i>' : ''}
                    </div>
                    <span class="task-text">${task.text}</span>
                    <span class="task-time">${formatTime(task.createdAt)}</span>
                    <button class="delete-task" title="Delete task">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `).join('');

            // Add event listeners
            document.querySelectorAll('.task-item').forEach(item => {
                const id = parseInt(item.dataset.id);
                
                // Toggle on click (except delete button)
                item.addEventListener('click', function(e) {
                    if (!e.target.closest('.delete-task')) {
                        toggleTask(id);
                    }
                });
                
                // Delete button
                item.querySelector('.delete-task').addEventListener('click', function(e) {
                    e.stopPropagation();
                    deleteTask(id);
                });
            });
        }

        // ========== EVENT LISTENERS ==========
        addBtn.addEventListener('click', () => {
            const text = taskInput.value.trim();
            if (text) addTask(text);
        });

        taskInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const text = taskInput.value.trim();
                if (text) addTask(text);
            }
        });

        resetBtn.addEventListener('click', resetAllTasks);
        clearDoneBtn.addEventListener('click', clearDoneTasks);

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });

        // ========== INITIAL RENDER ==========
        renderTasks();
        taskInput.focus();
    