# Listify — Shopping List Manager

A full-stack app with **Django REST Framework** backend and **React** frontend.

## Project Structure

```
shopping_backend/          ← Django project
├── shopping_backend/
│   ├── settings.py
│   └── urls.py
└── lists/
    ├── models.py          ← ShoppingList + ShoppingItem
    ├── serializers.py
    ├── views.py           ← ViewSets with custom actions
    └── urls.py            ← Nested REST routes

ShoppingListApp.jsx        ← React frontend (single file)
```

## API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/lists/` | List all shopping lists |
| POST | `/api/lists/` | Create a new list |
| GET | `/api/lists/{id}/` | Get list with all items |
| PATCH | `/api/lists/{id}/` | Update list |
| DELETE | `/api/lists/{id}/` | Delete list |
| POST | `/api/lists/{id}/clear_completed/` | Remove completed items |
| POST | `/api/lists/{id}/toggle_all/` | Mark all items done/undone |
| GET | `/api/lists/{id}/items/` | List items in a list |
| POST | `/api/lists/{id}/items/` | Add item to list |
| PATCH | `/api/lists/{id}/items/{id}/` | Update item (toggle, rename) |
| DELETE | `/api/lists/{id}/items/{id}/` | Remove item |

## Backend Setup

```bash
pip install django djangorestframework django-cors-headers drf-nested-routers

django-admin startproject shopping_backend
cd shopping_backend
python manage.py startapp lists

# (copy the models, serializers, views, urls into lists/)

python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

## Frontend Setup

```bash
# In a React project (Vite, CRA, etc.)
# Install nothing extra — uses only built-in React hooks + fetch API

# Drop ShoppingListApp.jsx into src/
# Import and render in App.jsx or main.jsx
```

With Vite:
```bash
npm create vite@latest frontend -- --template react
cd frontend
# copy ShoppingListApp.jsx to src/App.jsx
npm run dev
```

## Key Features

- **Multiple lists** with color labels and progress tracking
- **Nested items** with quantity, unit, and notes
- **Toggle / batch actions** — check all, clear completed
- **Inline editing** — double-click any item to rename
- **Filter** items by status (all / active / done)
- **Real-time progress** rings and bars per list

## Models

```python
ShoppingList
  name, color (#hex), created_at, updated_at
  → items (FK)

ShoppingItem
  list, name, quantity, unit, note
  completed (bool), priority (int)
```
