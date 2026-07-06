# TaskFlow — Smart Task Manager (Vanilla HTML/CSS/JS)

TaskFlow is a production-ready, highly interactive Task Manager web application built with a modern glassmorphic look, support for dark/light modes, user account registration/logins, and full task catalog configurations. 

This version runs entirely in the browser using HTML, Vanilla CSS, Tailwind CSS (via CDN), Lucide Icons, and LocalStorage for state persistence. It does not require Node.js, Vite, or any other compilation framework.

---

## 🚀 Key Features

### 🔐 Authentication Simulation
* **User Signup & Login**: Responsive visual pages with verification.
* **Authentication Guard**: Shields workspace views from unauthorized users.
* **LocalStorage State**: Persists registered users and active session logins inside the browser.

### 📋 Task Management (CRUD)
* **Add / Edit Tasks**: Modal form inputs supporting title validation.
* **Filters & Sorters**: Dynamic dropdown triggers checking statuses, priorities, and custom sort priorities.
* **Search Sieve**: Real-time query searches on titles or description content.
* **Pagination Control**: Splits massive lists into smaller pages.

### 📊 Dashboard Analytics & Premium UI
* **Completion Indicator**: Animated progress bar detailing overall completed tasks metrics.
* **Responsive Layouts**: Fixed collapsible mobile sidebar menu drawers.
* **Alert Notifications**: Custom slide-in stackable toast notifications.
* **Light / Dark Theme Toggle**: Transitions stylesheets from clear white layouts to dark colors.

---

## 📂 Project Structure

```
task-manager/
├── index.html       # Visual HTML structures, layouts, navigation drawers, and dialog overlays.
├── style.css        # Animations keyframes, scrollbars styling, glass banners, and notification progress.
├── script.js        # Core state manager, mock seeder database, routing controllers, forms, and render logic.
└── README.md        # Documentation and guidelines.
```

---

## 🛠️ Running the Application

1. **Option A (Browser Direct)**:
   * Simply double-click `index.html` to run the application in any web browser.

2. **Option B (VS Code Live Server)**:
   * Right-click `index.html` in VS Code and select **Open with Live Server**.
   * The app will spin up on `http://127.0.0.1:5500/index.html`.

---

## 💡 Dummy Login Credentials

You can register a new account on the **Register** view, or use the database seeder by creating a new account to view prefilled mock tasks.
