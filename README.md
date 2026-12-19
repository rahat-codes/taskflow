# TaskFlow

A lightweight, responsive to-do app built with HTML, CSS, and vanilla JavaScript. Tasks are stored in your browser using LocalStorage; no account, backend, or package installation is required.

## Run locally

Open `index.html` in a modern browser, or open the project folder in VS Code and use Live Server. The app uses system font fallbacks and makes no external network requests.

## Features

- Add tasks with the button or Enter; blank entries are ignored.
- Complete, edit, or confirm deletion of tasks.
- Filter the list by all, active, or completed tasks.
- See total, completed, remaining, and completion percentage at a glance.
- Save changes immediately to browser LocalStorage and restore them on reload.
- Responsive layout with keyboard focus styles and reduced-motion support.

## Data and limitations

Tasks are kept in the current browser profile on the current device and are not synchronized between browsers or devices. Clearing site data removes saved tasks. If browser storage is blocked or full, the app displays a warning and keeps changes in memory until the tab is closed. Deleting a task requires confirmation.
