# Real-Time Chat App

**Repository:** https://github.com/suryanshuverma0/chat-app

A simple real-time chat application built with:

- **Backend:** Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT authentication
- **Frontend:** React (Vite), Tailwind CSS, Socket.IO client

## Features

- User register and login (JWT authentication, passwords hashed with bcrypt)
- User CRUD with role-based authorization (`user` / `admin`)
  - Any logged-in user can view, update or delete **their own** account
  - Admin can list, create, update (change role) and delete **any** user
  - The first registered user automatically becomes `admin`
- Real-time chat with Socket.IO
  - `user_joined` / `user_left` events are shown live in the chat
  - `message` event adds new messages to the list live
  - `stats` event updates the counters live
- Chat history is saved in MongoDB and loaded when you open the chat
- Shows **total chat count** and **total users**

## Project Structure

```
chat-app/
├── backend/
│   ├── src/
│   │   ├── config/db.js            # MongoDB connection
│   │   ├── controllers/            # Route logic (auth, users, messages)
│   │   ├── middleware/auth.js      # JWT check + admin check
│   │   ├── models/                 # User and Message models
│   │   ├── routes/                 # Express routes
│   │   ├── socket/chatSocket.js    # Socket.IO events
│   │   └── index.js                # App entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/Navbar.jsx
│   │   ├── pages/                  # Login, Register, Chat, Users
│   │   ├── api.js                  # Axios instance
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

## Requirements

- Node.js 18 or newer
- MongoDB (local install or a MongoDB Atlas connection string)

## Setup

### 1. Clone the project

```bash
git clone https://github.com/suryanshuverma0/chat-app.git
cd chat-app
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # on Windows: copy .env.example .env
```

Edit `backend/.env` if needed:

| Variable         | Description                         | Example                                  |
| ---------------- | ----------------------------------- | ---------------------------------------- |
| `PORT`           | Port the API runs on                | `5000`                                   |
| `MONGO_URI`      | MongoDB connection string           | `mongodb://127.0.0.1:27017/chat_app`     |
| `JWT_SECRET`     | Secret key used to sign tokens      | `any_long_random_string`                 |
| `JWT_EXPIRES_IN` | How long a token is valid           | `7d`                                     |
| `CLIENT_URL`     | Frontend URL (for CORS)             | `http://localhost:5173`                  |

Start the server:

```bash
npm run dev     # with nodemon (auto restart)
# or
npm start
```

The API runs on `http://localhost:5000`.

### 3. Frontend

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm run dev
```

| Variable       | Description      | Example                 |
| -------------- | ---------------- | ----------------------- |
| `VITE_API_URL` | Backend URL      | `http://localhost:5000` |

Open `http://localhost:5173` in the browser.

### 4. Try it

1. Register a user (the first user becomes admin).
2. Open another browser (or an incognito window) and register a second user.
3. Send messages: they appear live in both windows, and the counters update.

## API Endpoints

All endpoints except register and login need the header `Authorization: Bearer <token>`.

### Auth

| Method | Endpoint             | Description          |
| ------ | -------------------- | -------------------- |
| POST   | `/api/auth/register` | Register a new user  |
| POST   | `/api/auth/login`    | Login, returns token |
| GET    | `/api/auth/me`       | Get logged-in user   |

### Users

| Method | Endpoint         | Access         | Description     |
| ------ | ---------------- | -------------- | --------------- |
| GET    | `/api/users`     | Admin          | List all users  |
| POST   | `/api/users`     | Admin          | Create a user   |
| GET    | `/api/users/:id` | Admin or self  | Get one user    |
| PUT    | `/api/users/:id` | Admin or self  | Update a user (only admin can change `role`) |
| DELETE | `/api/users/:id` | Admin or self  | Delete a user   |

### Chat

| Method | Endpoint        | Description                          |
| ------ | --------------- | ------------------------------------ |
| GET    | `/api/messages` | Last 50 messages (chat history)      |
| GET    | `/api/stats`    | `{ totalChats, totalUsers }`         |

## Socket.IO Events

The client connects with the JWT token: `io(API_URL, { auth: { token } })`.

| Event          | Direction        | Data                                  |
| -------------- | ---------------- | ------------------------------------- |
| `send_message` | client → server  | message text (string)                 |
| `message`      | server → clients | saved message object                  |
| `user_joined`  | server → clients | `{ name, time }`                      |
| `user_left`    | server → clients | `{ name, time }`                      |
| `stats`        | server → clients | `{ totalChats, totalUsers }`          |
