 🏨 Hotel Management System

A web-based Hotel Management System developed to simplify hotel operations through an intuitive dashboard. The application allows users to manage hotel details, upload images, maintain hotel information, and monitor bookings and revenue efficiently.

📌 Project Overview

The Hotel Management System is a full-stack web application designed to make hotel management easier and more organized. It provides a user-friendly interface for managing hotel information, including hotel names, descriptions, locations, pricing, and images.

The system also provides dashboard features to track bookings and revenue.

🚀 Features

- **Dashboard:** View hotel statistics, bookings, and revenue.
- **Hotel Management:** Add, view, update, and delete hotel details.
- **Image Upload:** Upload and manage hotel images.
- **Hotel Information:** Maintain hotel names, descriptions, prices, and locations.
- **Booking Management:** Manage hotel booking information.
- **Revenue Tracking:** Monitor booking revenue through the dashboard.
- **Responsive UI:** Simple and user-friendly interface.

🛠️ Technologies Used

### Frontend
- React.js
- HTML5
- CSS3
- JavaScript
- Redux Toolkit
- Axios

### Backend
- Node.js
- Express.js
- REST API

### Database
- PostgreSQL
- pg (Node.js PostgreSQL client)

### Development Tools
- Visual Studio Code
- Git & GitHub
- Vite
- npm

 📂 Project Structure

```text
Hotel-Management-System/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── routes/
│   ├── controllers/
│   ├── config/
│   ├── uploads/
│   ├── package.json
│   └── ...
│
└── README.md
```

*Note: The folder structure may vary depending on the final project implementation.*

## ⚙️ Installation and Setup

Prerequisites

Make sure the following are installed:

- Node.js
- npm
- PostgreSQL
- Git

 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Setup Backend

```bash
cd backend
npm install
```

Configure your database connection using the backend environment variables.

Create a PostgreSQL database named:

```text
hotel_management
```

Add the required database credentials to your backend `.env` file.

Start the backend:

```bash
npm start
```

Backend server:

```text
http://localhost:5000
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend application:

```text
http://localhost:3000
```

🗄️ Database

The application uses PostgreSQL to store and manage hotel-related information.

Database name: `hotel_management`

The database manages hotel details, booking information, and other application data.

🔄 Application Workflow

1. The user accesses the application through the React frontend.
2. The frontend communicates with the backend using Axios.
3. Express.js handles API requests and application logic.
4. PostgreSQL stores and retrieves application data.
5. The backend sends responses to the frontend.
6. The dashboard displays updated hotel information, bookings, and revenue.

🎯 Project Objective

The main objective of this project is to develop a simple and efficient hotel management solution using modern full-stack web technologies. It demonstrates frontend development, backend API integration, database connectivity, CRUD operations, and application development.

👨‍💻 Developer

Adithya R

Full Stack Web Development Project

---

⭐ If you find this project useful, feel free to explore the repository!
