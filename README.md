# One-to-One Video Calling Web Application

A real-time one-to-one video calling web application built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)**. The application enables users to communicate through live video and audio calls using WebRTC and Socket.IO.

## 🚀 Features

- **One-to-One Video Calling:** Enables real-time video communication between two users.
- **Real-Time Communication:** Uses Socket.IO for real-time signaling.
- **Peer-to-Peer Connection:** Uses WebRTC to establish direct connections between users.
- **Audio and Video Streaming:** Supports live audio and video transmission.
- **Call Management:** Handles call initiation, incoming calls, and call termination.
- **User Connection Management:** Manages socket connections and user disconnections.
- **Responsive UI:** Provides a user-friendly interface across different screen sizes.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Node.js | Backend runtime |
| Express.js | Backend API and server |
| MongoDB | Database |
| Socket.IO | Real-time signaling |
| WebRTC | Peer-to-peer audio/video communication |
| JavaScript | Application development |

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/MantashaImran/video-call-app.git
```

### 2. Navigate to the Project

```bash
cd video-call-app
```

### 3. Install Dependencies

Install frontend dependencies:

```bash
cd client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the server directory.

```env
PORT=5001
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
```

### 5. Start the Backend

```bash
npm run dev
```

Backend runs at:

`http://localhost:5001`

### 6. Start the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔄 How It Works

1. Users access the application through the React frontend.
2. Socket.IO establishes real-time communication with the backend.
3. One user initiates a video call with another user.
4. The backend facilitates WebRTC signaling by exchanging SDP offers, answers, and ICE candidates.
5. WebRTC establishes a peer-to-peer connection.
6. Audio and video streams are transmitted between users.
7. Users can terminate calls, and connection resources are cleaned up.

## 🧠 Key Technologies

- **MERN Stack:** Provides the frontend, backend, and database architecture.
- **Socket.IO:** Handles real-time signaling and communication events.
- **WebRTC:** Enables peer-to-peer audio and video communication.
- **MongoDB:** Stores application data.
- **Express.js:** Handles backend APIs and server-side operations.

## 🚀 Future Enhancements

- Group video calling.
- Screen sharing.
- In-call messaging.
- Call history.
- User authentication and authorization.
- Call notifications.
- TURN server integration for improved connectivity across different networks.

## 👩‍💻 Author

**Mantasha Imran**

Software Engineer | MERN Stack Developer

GitHub: [MantashaImran](https://github.com/MantashaImran)
