/**
 * Todo App - 任务管理应用
 * Features: 添加、完成、删除、筛选、本地存储
 */

class TodoApp {
    constructor() {
        this.todos = [];
        this.filter = 'all'; // all, active, completed
        this.init();
    }

    // 初始化应用
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.loadFromStorage();
        this.render();
    }

    // 缓存 DOM 元素
    cacheDOM() {
        this.todoInput = document.getElementById('todo-input');
        this.addBtn = document.getElementById('add-btn');
        this.todoList = document.getElementById('todo-list');
        this.emptyState = document.getElementById('empty-state');
        this.taskCount = document.getElementById('task-count');
        this.clearCompletedBtn = document.getElementById('clear-completed');
        this.filterBtns = document.querySelectorAll('.filter-btn');
    }

    // 绑定事件
    bindEvents() {
        // 添加任务
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 筛选按钮
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setFilter(btn.dataset.filter);
                this.updateFilterButtons();
            });
        });

        // 清除已完成
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());

        // 委托事件处理任务列表
        this.todoList.addEventListener('click', (e) => {
            const todoItem = e.target.closest('.todo-item');
            if (!todoItem) return;

            const id = parseInt(todoItem.dataset.id);

            // 复选框点击
            if (e.target.classList.contains('todo-checkbox')) {
                this.toggleTodo(id);
            }

            // 删除按钮点击
            if (e.target.closest('.delete-btn')) {
                this.deleteTodo(id, todoItem);
            }
        });
    }

    // 生成唯一 ID
    generateId() {
        return Date.now();
    }

    // 添加任务
    addTodo() {
        const text = this.todoInput.value.trim();

        if (!text) {
            // 空输入时添加抖动动画
            this.todoInput.parentElement.style.animation = 'shake 0.4s ease';
            setTimeout(() => {
                this.todoInput.parentElement.style.animation = '';
            }, 400);
            return;
        }

        const todo = {
            id: this.generateId(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.todoInput.value = '';
        this.saveToStorage();
        this.render();
    }

    // 切换任务完成状态
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
        }
    }

    // 删除任务
    deleteTodo(id, element) {
        // 添加删除动画
        element.classList.add('removing');

        // 动画结束后从数据移除
        setTimeout(() => {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveToStorage();
            this.render();
        }, 300);
    }

    // 设置筛选条件
    setFilter(filter) {
        this.filter = filter;
        this.render();
    }

    // 更新筛选按钮状态
    updateFilterButtons() {
        this.filterBtns.forEach(btn => {
            if (btn.dataset.filter === this.filter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // 清除已完成任务
    clearCompleted() {
        const completedItems = this.todoList.querySelectorAll('.todo-item.completed');

        // 添加删除动画
        completedItems.forEach(item => item.classList.add('removing'));

        setTimeout(() => {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveToStorage();
            this.render();
        }, 300);
    }

    // 获取筛选后的任务列表
    getFilteredTodos() {
        switch (this.filter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    // 渲染任务列表
    render() {
        const filteredTodos = this.getFilteredTodos();

        // 切换空状态显示
        if (filteredTodos.length === 0) {
            this.todoList.innerHTML = '';
            this.emptyState.classList.remove('hidden');
        } else {
            this.emptyState.classList.add('hidden');
            this.todoList.innerHTML = filteredTodos.map(todo => this.createTodoHTML(todo)).join('');
        }

        // 更新任务计数
        const activeCount = this.todos.filter(t => !t.completed).length;
        const totalCount = this.todos.length;
        const completedCount = totalCount - activeCount;

        if (this.filter === 'completed') {
            this.taskCount.textContent = `${filteredTodos.length} 个已完成任务`;
        } else if (this.filter === 'active') {
            this.taskCount.textContent = `${filteredTodos.length} 个进行中任务`;
        } else {
            this.taskCount.textContent = `${activeCount} 个待办任务`;
        }

        // 显示/隐藏清除已完成按钮
        this.clearCompletedBtn.style.display = completedCount > 0 ? 'block' : 'none';
    }

    // 创建任务 HTML
    createTodoHTML(todo) {
        return `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input
                    type="checkbox"
                    class="todo-checkbox"
                    ${todo.completed ? 'checked' : ''}
                    aria-label="标记任务完成"
                >
                <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                <button class="delete-btn" aria-label="删除任务">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </li>
        `;
    }

    // HTML 转义，防止 XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 保存到本地存储
    saveToStorage() {
        try {
            localStorage.setItem('todo-app-data', JSON.stringify(this.todos));
        } catch (e) {
            console.warn('无法保存到本地存储:', e);
        }
    }

    // 从本地存储加载
    loadFromStorage() {
        try {
            const data = localStorage.getItem('todo-app-data');
            if (data) {
                this.todos = JSON.parse(data);
            }
        } catch (e) {
            console.warn('无法从本地存储加载:', e);
            this.todos = [];
        }
    }
}

// 添加 CSS 动画关键帧
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        50% { transform: translateX(5px); }
        75% { transform: translateX(-5px); }
    }
`;
document.head.appendChild(style);

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
