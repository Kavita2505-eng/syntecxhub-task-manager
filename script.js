// State Manager
let state = {
  users: JSON.parse(localStorage.getItem('tf_users')) || [],
  currentUser: JSON.parse(localStorage.getItem('tf_currentUser')) || null,
  tasks: JSON.parse(localStorage.getItem('tf_tasks')) || [],
  activePage: 'dashboard',
  darkMode: JSON.parse(localStorage.getItem('tf_darkMode')) || true,
  filters: {
    search: '',
    status: '',
    priority: '',
    sort: 'newest',
    page: 1,
    limit: 6
  },
  deleteTaskId: null
};

// Mock tasks to seed if database is empty
const INITIAL_SEED_TASKS = [
  {
    _id: 'task-1',
    title: 'Design TaskFlow System Architecture',
    description: 'Sketch out database schemas, routing flowcharts, API endpoints list, and glassmorphic user flows.',
    priority: 'High',
    status: 'Completed',
    category: 'Design',
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString().split('T')[0], // 2 days from now
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    userId: 'mock-user-id'
  },
  {
    _id: 'task-2',
    title: 'Configure Node.js + Express Server',
    description: 'Set up app routing folders, middleware error handlers, CORS credentials config, and mongoose db connectors.',
    priority: 'Medium',
    status: 'In Progress',
    category: 'Backend',
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4).toISOString().split('T')[0],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    userId: 'mock-user-id'
  },
  {
    _id: 'task-3',
    title: 'Develop Glassmorphism Auth Pages',
    description: 'Code registration and login panels using Tailwind styling, responsive grids, and input validation layers.',
    priority: 'High',
    status: 'Pending',
    category: 'Frontend',
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 1).toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    userId: 'mock-user-id'
  },
  {
    _id: 'task-4',
    title: 'Publish Documentation & Walkthrough',
    description: 'Summarize installation guidelines, run scripts, folder directories list, and API schemas table.',
    priority: 'Low',
    status: 'Pending',
    category: 'Docs',
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    userId: 'mock-user-id'
  }
];

// Document Ready Bootstrap
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initDatabase();
  initEventListeners();
  checkAuth();
});

// Theme Management
function initTheme() {
  const html = document.documentElement;
  if (state.darkMode) {
    html.classList.add('dark');
    document.getElementById('sun-icon').classList.remove('hidden');
    document.getElementById('moon-icon').classList.add('hidden');
  } else {
    html.classList.remove('dark');
    document.getElementById('sun-icon').classList.add('hidden');
    document.getElementById('moon-icon').classList.remove('hidden');
  }
}

function toggleTheme() {
  state.darkMode = !state.darkMode;
  localStorage.setItem('tf_darkMode', JSON.stringify(state.darkMode));
  initTheme();
  showToast('Theme updated successfully', 'success');
}

// Database Seeder
function initDatabase() {
  if (state.tasks.length === 0) {
    state.tasks = INITIAL_SEED_TASKS;
    localStorage.setItem('tf_tasks', JSON.stringify(state.tasks));
  }
}

// Event Listeners Setup
function initEventListeners() {
  // Theme Toggle Button
  document.getElementById('theme-toggle-btn').addEventListener('click', toggleTheme);

  // Auth Forms
  document.getElementById('login-form').addEventListener('submit', handleLogin);
  document.getElementById('register-form').addEventListener('submit', handleRegister);

  // App Header & Drawer controls
  document.getElementById('logout-btn').addEventListener('click', handleLogout);
  
  // Mobile menu drawers
  const menuBtn = document.getElementById('menu-btn');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const appSidebar = document.getElementById('app-sidebar');

  const toggleSidebar = (show) => {
    if (show) {
      appSidebar.classList.remove('-translate-x-full');
      sidebarOverlay.classList.remove('hidden');
    } else {
      appSidebar.classList.add('-translate-x-full');
      sidebarOverlay.classList.add('hidden');
    }
  };

  menuBtn.addEventListener('click', () => toggleSidebar(true));
  sidebarOverlay.addEventListener('click', () => toggleSidebar(false));

  // Filters Event Hooks
  document.getElementById('task-search').addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    state.filters.page = 1;
    renderTasksList();
  });

  document.getElementById('filter-status').addEventListener('change', (e) => {
    state.filters.status = e.target.value;
    state.filters.page = 1;
    renderTasksList();
  });

  document.getElementById('filter-priority').addEventListener('change', (e) => {
    state.filters.priority = e.target.value;
    state.filters.page = 1;
    renderTasksList();
  });

  document.getElementById('filter-sort').addEventListener('change', (e) => {
    state.filters.sort = e.target.value;
    state.filters.page = 1;
    renderTasksList();
  });

  document.getElementById('btn-clear-filters').addEventListener('click', () => {
    document.getElementById('task-search').value = '';
    document.getElementById('filter-status').value = '';
    document.getElementById('filter-priority').value = '';
    document.getElementById('filter-sort').value = 'newest';

    state.filters = {
      search: '',
      status: '',
      priority: '',
      sort: 'newest',
      page: 1,
      limit: 6
    };
    renderTasksList();
    showToast('Filters cleared', 'info');
  });

  // Task CRUD Form Submit
  document.getElementById('task-form').addEventListener('submit', handleTaskFormSubmit);

  // Pagination buttons
  document.getElementById('pagination-prev').addEventListener('click', () => {
    if (state.filters.page > 1) {
      state.filters.page--;
      renderTasksList();
    }
  });

  document.getElementById('pagination-next').addEventListener('click', () => {
    const totalPages = Math.ceil(getFilteredTasks().length / state.filters.limit);
    if (state.filters.page < totalPages) {
      state.filters.page++;
      renderTasksList();
    }
  });

  // Details actions
  document.getElementById('details-edit-btn').addEventListener('click', () => {
    const taskId = document.getElementById('details-edit-btn').getAttribute('data-id');
    const task = state.tasks.find(t => t._id === taskId);
    closeDetailsModal();
    if (task) openTaskModal('edit', task);
  });

  document.getElementById('details-delete-btn').addEventListener('click', () => {
    const taskId = document.getElementById('details-delete-btn').getAttribute('data-id');
    closeDetailsModal();
    openDeleteModal(taskId);
  });

  // Delete Confirm button
  document.getElementById('delete-confirm-btn').addEventListener('click', () => {
    if (state.deleteTaskId) {
      state.tasks = state.tasks.filter(t => t._id !== state.deleteTaskId);
      localStorage.setItem('tf_tasks', JSON.stringify(state.tasks));
      closeDeleteModal();
      showToast('Task deleted successfully', 'success');
      
      // Re-render
      if (state.activePage === 'dashboard') {
        renderDashboard();
      } else {
        renderTasksList();
      }
    }
  });
}

// Authentication Handlers
function checkAuth() {
  const authScreen = document.getElementById('auth-screen');
  const appScreen = document.getElementById('app-screen');

  if (state.currentUser) {
    authScreen.classList.add('hidden');
    appScreen.classList.remove('hidden');
    
    // Bind profile text
    document.getElementById('user-display-name').textContent = state.currentUser.name;
    document.getElementById('user-display-email').textContent = state.currentUser.email;
    document.getElementById('sidebar-user-name').textContent = state.currentUser.name;
    document.getElementById('sidebar-user-email').textContent = state.currentUser.email;
    
    const initials = state.currentUser.name.charAt(0).toUpperCase();
    document.getElementById('user-avatar').textContent = initials;
    document.getElementById('sidebar-user-avatar').textContent = initials;

    // Load page view
    switchPageView(state.activePage);
  } else {
    authScreen.classList.remove('hidden');
    appScreen.classList.add('hidden');
    switchAuthView('login');
  }
  lucide.createIcons();
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  const user = state.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user || user.password !== password) {
    showToast('Invalid email or password', 'error');
    return;
  }

  state.currentUser = { id: user.id, name: user.name, email: user.email };
  localStorage.setItem('tf_currentUser', JSON.stringify(state.currentUser));

  // Map dummy tasks to newly signed in user
  state.tasks = state.tasks.map(t => {
    if (t.userId === 'mock-user-id') t.userId = user.id;
    return t;
  });
  localStorage.setItem('tf_tasks', JSON.stringify(state.tasks));

  showToast(`Welcome back, ${user.name}!`, 'success');
  checkAuth();

  // Reset inputs
  document.getElementById('login-form').reset();
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const confirm = document.getElementById('register-confirm').value;

  if (password.length < 6) {
    showToast('Password must be at least 6 characters', 'error');
    return;
  }

  if (password !== confirm) {
    showToast('Passwords do not match', 'error');
    return;
  }

  const userExists = state.users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (userExists) {
    showToast('User with this email already exists', 'error');
    return;
  }

  const newUser = {
    id: 'user-' + Date.now(),
    name,
    email,
    password
  };

  state.users.push(newUser);
  localStorage.setItem('tf_users', JSON.stringify(state.users));

  state.currentUser = { id: newUser.id, name: newUser.name, email: newUser.email };
  localStorage.setItem('tf_currentUser', JSON.stringify(state.currentUser));

  showToast(`Account created successfully! Welcome, ${name}`, 'success');
  checkAuth();

  // Reset inputs
  document.getElementById('register-form').reset();
}

function handleLogout() {
  state.currentUser = null;
  localStorage.removeItem('tf_currentUser');
  showToast('Logged out successfully', 'info');
  checkAuth();
}

// UI Helpers
function switchAuthView(view) {
  const loginCard = document.getElementById('login-card');
  const registerCard = document.getElementById('register-card');
  if (view === 'login') {
    loginCard.classList.remove('hidden');
    registerCard.classList.add('hidden');
  } else {
    loginCard.classList.add('hidden');
    registerCard.classList.remove('hidden');
  }
}

function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  const icon = input.nextElementSibling.querySelector('.password-toggle-icon');
  if (input.type === 'password') {
    input.type = 'text';
    icon.setAttribute('data-lucide', 'eye-off');
  } else {
    input.type = 'password';
    icon.setAttribute('data-lucide', 'eye');
  }
  lucide.createIcons();
}

function switchPageView(page) {
  state.activePage = page;
  
  const dashboardView = document.getElementById('dashboard-view');
  const tasksView = document.getElementById('tasks-view');

  const navDashboard = document.getElementById('nav-dashboard');
  const navTasks = document.getElementById('nav-tasks');

  // Close mobile sidebar overlay if open
  document.getElementById('app-sidebar').classList.add('-translate-x-full');
  document.getElementById('sidebar-overlay').classList.add('hidden');

  if (page === 'dashboard') {
    dashboardView.classList.remove('hidden');
    tasksView.classList.add('hidden');
    
    // Highlight Nav tabs
    navDashboard.className = 'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 bg-primary-600 text-white shadow-md shadow-primary-500/10';
    navTasks.className = 'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 text-slate-500 hover:text-slate-700 dark:text-dark-400 dark:hover:text-dark-200 hover:bg-slate-50 dark:hover:bg-dark-800/40';

    renderDashboard();
  } else {
    dashboardView.classList.add('hidden');
    tasksView.classList.remove('hidden');

    navDashboard.className = 'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 text-slate-500 hover:text-slate-700 dark:text-dark-400 dark:hover:text-dark-200 hover:bg-slate-50 dark:hover:bg-dark-800/40';
    navTasks.className = 'w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 bg-primary-600 text-white shadow-md shadow-primary-500/10';

    renderTasksList();
  }
  lucide.createIcons();
}

// Dashboard Page Renderer
function renderDashboard() {
  // Bind greeting hour
  const hour = new Date().getHours();
  let greet = 'Good morning';
  if (hour >= 12 && hour < 18) greet = 'Good afternoon';
  else if (hour >= 18) greet = 'Good evening';
  document.getElementById('dashboard-greeting').textContent = greet;
  document.getElementById('dashboard-user-name-title').textContent = state.currentUser ? state.currentUser.name : 'User';

  const userTasks = state.tasks.filter(t => t.userId === state.currentUser.id);
  const total = userTasks.length;
  const completed = userTasks.filter(t => t.status === 'Completed').length;
  const pending = userTasks.filter(t => t.status === 'Pending').length;
  const progress = userTasks.filter(t => t.status === 'In Progress').length;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-completed').textContent = completed;
  document.getElementById('stat-pending').textContent = pending;
  document.getElementById('stat-progress').textContent = progress;

  // Completion percent calculation
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  document.getElementById('dashboard-progress-percent').textContent = `${percent}%`;
  document.getElementById('dashboard-progress-bar').style.width = `${percent}%`;

  // Render top 3 recent tasks
  const recentGrid = document.getElementById('recent-tasks-grid');
  const recentEmpty = document.getElementById('recent-empty-state');
  
  const sortedRecent = [...userTasks]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  recentGrid.innerHTML = '';

  if (sortedRecent.length === 0) {
    recentGrid.classList.add('hidden');
    recentEmpty.classList.remove('hidden');
    recentEmpty.innerHTML = `
      <div class="text-center py-12 bg-white dark:bg-dark-900 border border-slate-200/60 dark:border-dark-800/80 rounded-2xl p-6 shadow-sm">
        <p class="text-sm text-slate-500 dark:text-dark-400">No active tasks in your list.</p>
        <button onclick="openTaskModal('add')" class="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i>
          <span>Create Task</span>
        </button>
      </div>
    `;
  } else {
    recentGrid.classList.remove('hidden');
    recentEmpty.classList.add('hidden');

    sortedRecent.forEach(task => {
      recentGrid.appendChild(createTaskCardElement(task));
    });
  }
  lucide.createIcons();
}

// Tasks List Renderer
function renderTasksList() {
  const userTasks = getFilteredTasks();
  const tasksGrid = document.getElementById('tasks-grid');
  const emptyState = document.getElementById('tasks-empty-state');
  
  // Total Counter badge
  document.getElementById('tasks-count-badge').textContent = userTasks.length;

  // Pagination setups
  const totalPages = Math.max(1, Math.ceil(userTasks.length / state.filters.limit));
  if (state.filters.page > totalPages) state.filters.page = totalPages;

  const startIdx = (state.filters.page - 1) * state.filters.limit;
  const endIdx = startIdx + state.filters.limit;
  const paginatedTasks = userTasks.slice(startIdx, endIdx);

  tasksGrid.innerHTML = '';

  if (paginatedTasks.length === 0) {
    tasksGrid.classList.add('hidden');
    emptyState.classList.remove('hidden');
    document.getElementById('pagination-bar').classList.add('hidden');
  } else {
    tasksGrid.classList.remove('hidden');
    emptyState.classList.add('hidden');
    document.getElementById('pagination-bar').classList.remove('hidden');

    paginatedTasks.forEach(task => {
      tasksGrid.appendChild(createTaskCardElement(task));
    });

    renderPaginationControls(totalPages);
  }
  lucide.createIcons();
}

function getFilteredTasks() {
  let userTasks = state.tasks.filter(t => t.userId === state.currentUser.id);

  // Filter Search Query
  if (state.filters.search) {
    const q = state.filters.search.toLowerCase();
    userTasks = userTasks.filter(t => 
      t.title.toLowerCase().includes(q) || 
      (t.description && t.description.toLowerCase().includes(q))
    );
  }

  // Filter Status
  if (state.filters.status) {
    userTasks = userTasks.filter(t => t.status === state.filters.status);
  }

  // Filter Priority
  if (state.filters.priority) {
    userTasks = userTasks.filter(t => t.priority === state.filters.priority);
  }

  // Sorter
  userTasks.sort((a, b) => {
    if (state.filters.sort === 'newest') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (state.filters.sort === 'oldest') {
      return new Date(a.createdAt) - new Date(b.createdAt);
    } else if (state.filters.sort === 'due-asc') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    } else if (state.filters.sort === 'due-desc') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(b.dueDate) - new Date(a.dueDate);
    }
    return 0;
  });

  return userTasks;
}

// Dynamic Element builder for TaskCard
function createTaskCardElement(task) {
  const card = document.createElement('div');
  
  const priorities = {
    Low: { border: 'border-l-emerald-500', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/10' },
    Medium: { border: 'border-l-amber-500', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-100 dark:border-amber-900/10' },
    High: { border: 'border-l-rose-500', badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border-rose-100 dark:border-rose-900/10' }
  };

  const statuses = {
    Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
    'In Progress': 'bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300',
    Completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
  };

  const priorityMeta = priorities[task.priority] || priorities.Medium;
  const statusClass = statuses[task.status] || 'bg-slate-100 text-slate-800';

  const formattedDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }) : 'No due date';

  // Check overdue (exclude completed)
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed';

  card.className = `group flex flex-col justify-between p-5 bg-white dark:bg-dark-900 border-l-4 ${priorityMeta.border} border border-slate-200/60 dark:border-dark-800/80 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300`;
  card.innerHTML = `
    <div>
      <div class="flex justify-between items-center mb-3">
        <span class="px-2.5 py-0.5 text-xs font-bold rounded-lg border ${priorityMeta.badge}">${task.priority}</span>
        <span class="px-2.5 py-0.5 text-xs font-bold rounded-lg ${statusClass}">${task.status}</span>
      </div>
      <h4 class="text-base font-bold text-slate-800 dark:text-dark-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 cursor-pointer transition-colors line-clamp-1 mb-2 task-title-trigger">${task.title}</h4>
      <p class="text-sm text-slate-500 dark:text-dark-400 line-clamp-2 leading-relaxed mb-4">${task.description || 'No description provided.'}</p>
    </div>
    <div class="flex flex-col gap-2.5 pt-4 border-t border-slate-100 dark:border-dark-800/60">
      <div class="flex justify-between items-center text-xs text-slate-400 dark:text-dark-400">
        <div class="flex items-center gap-1.5 ${isOverdue ? 'text-red-500 font-semibold' : ''}">
          <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
          <span>${isOverdue ? 'Overdue: ' + formattedDate : formattedDate}</span>
        </div>
        <div class="flex items-center gap-1 max-w-[120px]">
          <i data-lucide="tag" class="w-3.5 h-3.5"></i>
          <span class="truncate">${task.category || 'General'}</span>
        </div>
      </div>
      <div class="flex justify-end gap-1.5 pt-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
        <button title="View details" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-dark-200 hover:bg-slate-50 dark:hover:bg-dark-800/40 active:scale-95 transition-all btn-view-trigger">
          <i data-lucide="eye" class="w-4 h-4"></i>
        </button>
        <button title="Edit task" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-dark-200 hover:bg-slate-50 dark:hover:bg-dark-800/40 active:scale-95 transition-all btn-edit-trigger">
          <i data-lucide="edit-3" class="w-4 h-4"></i>
        </button>
        <button title="Delete task" class="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 active:scale-95 transition-all btn-delete-trigger">
          <i data-lucide="trash" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `;

  // Attach button triggers to triggers
  card.querySelector('.task-title-trigger').addEventListener('click', () => openDetailsModal(task));
  card.querySelector('.btn-view-trigger').addEventListener('click', () => openDetailsModal(task));
  card.querySelector('.btn-edit-trigger').addEventListener('click', () => openTaskModal('edit', task));
  card.querySelector('.btn-delete-trigger').addEventListener('click', () => openDeleteModal(task._id));

  return card;
}

// Pagination Renderer
function renderPaginationControls(totalPages) {
  document.getElementById('pagination-status').textContent = `Page ${state.filters.page} of ${totalPages}`;
  
  const prevBtn = document.getElementById('pagination-prev');
  const nextBtn = document.getElementById('pagination-next');
  const pageContainer = document.getElementById('pagination-pages');

  prevBtn.disabled = state.filters.page === 1;
  nextBtn.disabled = state.filters.page === totalPages;

  pageContainer.innerHTML = '';

  const maxVisible = 3;
  let start = Math.max(1, state.filters.page - 1);
  let end = Math.min(totalPages, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    const isCurrent = i === state.filters.page;
    const btn = document.createElement('button');
    btn.className = `min-w-[36px] h-9 px-3 text-sm font-bold rounded-xl transition-all active:scale-95 ${
      isCurrent 
        ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10' 
        : 'border border-slate-200 dark:border-dark-800 text-slate-500 dark:text-dark-400 hover:bg-slate-50 dark:hover:bg-dark-800/40'
    }`;
    btn.textContent = i;
    btn.addEventListener('click', () => {
      state.filters.page = i;
      renderTasksList();
    });
    pageContainer.appendChild(btn);
  }
}

// Modal Handlers
function openTaskModal(mode, task = null) {
  const modal = document.getElementById('task-modal');
  const title = document.getElementById('task-modal-title');
  const form = document.getElementById('task-form');

  form.reset();
  document.getElementById('task-form-id').value = '';

  if (mode === 'add') {
    title.textContent = 'Create New Task';
  } else {
    title.textContent = 'Edit Task';
    document.getElementById('task-form-id').value = task._id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-description').value = task.description || '';
    document.getElementById('task-priority').value = task.priority;
    document.getElementById('task-status').value = task.status;
    document.getElementById('task-due-date').value = task.dueDate || '';
    document.getElementById('task-category').value = task.category || '';
  }

  modal.classList.remove('hidden');
  setTimeout(() => modal.classList.add('active'), 10);
  lucide.createIcons();
}

function closeTaskModal() {
  const modal = document.getElementById('task-modal');
  modal.classList.remove('active');
  setTimeout(() => modal.classList.add('hidden'), 300);
}

function handleTaskFormSubmit(e) {
  e.preventDefault();
  
  const id = document.getElementById('task-form-id').value;
  const title = document.getElementById('task-title').value.trim();
  const description = document.getElementById('task-description').value.trim();
  const priority = document.getElementById('task-priority').value;
  const status = document.getElementById('task-status').value;
  const dueDate = document.getElementById('task-due-date').value;
  const category = document.getElementById('task-category').value.trim() || 'General';

  if (id) {
    // Update Mode
    state.tasks = state.tasks.map(t => {
      if (t._id === id) {
        return {
          ...t,
          title,
          description,
          priority,
          status,
          dueDate,
          category,
          updatedAt: new Date().toISOString()
        };
      }
      return t;
    });
    showToast('Task updated successfully', 'success');
  } else {
    // Create Mode
    const newTask = {
      _id: 'task-' + Date.now(),
      title,
      description,
      priority,
      status,
      dueDate,
      category,
      createdAt: new Date().toISOString(),
      userId: state.currentUser.id
    };
    state.tasks.push(newTask);
    showToast('Task created successfully', 'success');
  }

  localStorage.setItem('tf_tasks', JSON.stringify(state.tasks));
  closeTaskModal();
  
  if (state.activePage === 'dashboard') {
    renderDashboard();
  } else {
    renderTasksList();
  }
}

function openDetailsModal(task) {
  const modal = document.getElementById('details-modal');
  
  document.getElementById('details-title').textContent = task.title;
  document.getElementById('details-description').textContent = task.description || 'No description provided.';
  document.getElementById('details-category').textContent = task.category || 'General';
  
  const formattedDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }) : 'No due date';
  document.getElementById('details-due-date').textContent = formattedDate;

  // Render Badges
  const priorities = {
    Low: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/10',
    Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-100 dark:border-amber-900/10',
    High: 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border-rose-100 dark:border-rose-900/10'
  };

  const statuses = {
    Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-900/10',
    'In Progress': 'bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300 border-sky-200 dark:border-sky-900/10',
    Completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/10'
  };

  const pBadge = document.getElementById('details-priority');
  pBadge.className = `px-2.5 py-0.5 text-xs font-bold rounded-lg border ${priorities[task.priority]}`;
  pBadge.textContent = task.priority;

  const sBadge = document.getElementById('details-status');
  sBadge.className = `px-2.5 py-0.5 text-xs font-bold rounded-lg border ${statuses[task.status]}`;
  sBadge.textContent = task.status;

  // Bind IDs to edit/delete details actions
  document.getElementById('details-edit-btn').setAttribute('data-id', task._id);
  document.getElementById('details-delete-btn').setAttribute('data-id', task._id);

  modal.classList.remove('hidden');
  setTimeout(() => modal.classList.add('active'), 10);
  lucide.createIcons();
}

function closeDetailsModal() {
  const modal = document.getElementById('details-modal');
  modal.classList.remove('active');
  setTimeout(() => modal.classList.add('hidden'), 300);
}

function openDeleteModal(taskId) {
  state.deleteTaskId = taskId;
  const modal = document.getElementById('delete-modal');
  modal.classList.remove('hidden');
  setTimeout(() => modal.classList.add('active'), 10);
  lucide.createIcons();
}

function closeDeleteModal() {
  const modal = document.getElementById('delete-modal');
  modal.classList.remove('active');
  setTimeout(() => modal.classList.add('hidden'), 300);
  state.deleteTaskId = null;
}

// Toast alerts System
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const duration = 3000;

  const icons = {
    success: { name: 'check-circle2', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' },
    error: { name: 'alert-circle', color: 'text-red-500 bg-red-50 dark:bg-red-950/20' },
    info: { name: 'info', color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/20' }
  };

  const progressColors = {
    success: 'bg-emerald-500',
    error: 'bg-red-500',
    info: 'bg-blue-500'
  };

  const meta = icons[type] || icons.success;
  const pColor = progressColors[type] || progressColors.success;

  toast.className = 'toast-alert flex items-start gap-3 p-4 w-72 relative overflow-hidden transition-all';
  toast.style.setProperty('--toast-dur', `${duration}ms`);
  toast.innerHTML = `
    <div class="p-1 rounded-lg ${meta.color}">
      <i data-lucide="${meta.name}" class="w-5 h-5"></i>
    </div>
    <div class="flex-1">
      <p class="text-xs font-bold text-slate-800 dark:text-dark-100">${message}</p>
    </div>
    <!-- progress line -->
    <div class="absolute bottom-0 left-0 h-[3px] toast-progress ${pColor}"></div>
  `;

  container.appendChild(toast);
  lucide.createIcons();

  // Dismiss Toast
  setTimeout(() => {
    toast.style.transform = 'translateX(120%)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
