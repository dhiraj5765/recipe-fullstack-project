# Recipe Full-Stack Project

This project is a full-stack recipe application with a Node.js backend and a React frontend.

## How to Run This Project

### Backend (`recipe-api`)
1.  Navigate into the `recipe-api` folder: `cd recipe-api`
2.  Install dependencies: `npm install`
3.  Start the server: `node index.js`

### Frontend (`recipe-ui`)
1.  Navigate into the `recipe-ui` folder: `cd recipe-ui`
2.  Install dependencies: `npm install`
3.  Start the application: `npm start`

---

## API Testing Examples

### 1. Get All Recipes
* **Request:** `GET http://localhost:3000/api/recipes?page=1&limit=5`

### 2. Search Recipes
* **Request:** `GET http://localhost:3000/api/recipes/search?cuisine=Indian`