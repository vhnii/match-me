# 🎯 Match Me

**Match Me** is a **web application** designed to help users find and connect with others based on **shared interests, hobbies, and preferences**. The app includes features like **user registration, profile setup, connections, messaging, and recommendations**.

## 🚀 Technologies Used

### 🔹 Frontend
- **JavaScript**
- **React**
- **Axios**
- **CSS**

### 🔹 Backend
- **Go**
- **Gorilla Mux**
- **PostgreSQL**
- **JWT** for authentication
- **WebSockets** for real-time messaging

---

## 🛠 Getting Started

### ✅ Prerequisites
Ensure you have the following installed:
- [**Node.js**](https://nodejs.org/) and npm
- [**Go**](https://go.dev/)
- [**PostgreSQL**](https://www.postgresql.org/)

### 📥 Installation

#### 1️⃣ Clone the repository
```sh
git clone https://gitea.kood.tech/olavikuum/match-me.git
cd match-me
```

#### 2️⃣ Set up the backend
Navigate to the backend directory:
```sh
cd cmd/main
```

- **Create a .env file and add the following environment variables:**
```sh
DB_PASSWORD=kartul
JWT_SECRET_KEY=kartul
```
- **Initialize the database and start the backend:**
```sh
go run main.go
```

#### 3️⃣ Set up the frontend
- **Navigate to the frontend directory:**
```sh
cd app/src
```
- **Install the dependencies:**
```sh
npm install
```
- **Start the development server:**
```sh 
npm run dev
```
#### 4️⃣ Access the website
Once the frontend server is running, open your browser and visit:

```sh
http://localhost:5173
```

## 📌 Usage

1️⃣ **Register a new user:**  
Go to the **registration page** and create an account.

2️⃣ **Log in:**  
Use the **login page** to authenticate.

3️⃣ **Set up your profile:**  
Provide details about your **interests, hobbies, and preferences**.

4️⃣ **Connect with others:**  
Browse **recommendations** and send connection requests.

5️⃣ **Chat in real-time:**  
Use the **chat feature** to communicate with your connections.

---

## 📡 API Endpoints

### 🔹 User Management
- `POST /register` ➝ Register a new user
- `POST /login` ➝ Log in a user
- `POST /logout` ➝ Log out a user

### 🔹 Profile Management
- `POST /setup-profile` ➝ Set up user profile
- `POST /update-profile` ➝ Update user profile
- `GET /users/{id}/profile` ➝ Get user profile

### 🔹 Connections
- `GET /connections` ➝ Get all connections
- `POST /connections/accept` ➝ Accept a connection
- `POST /connections/reject` ➝ Reject a connection
- `POST /connections/disconnect` ➝ Disconnect a user

### 🔹 Messaging
- `GET /messages` ➝ Get messages

### 🔹 Recommendations
- `GET /recommendations` ➝ Get user recommendations

