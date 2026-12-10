# Real-Time Web Chat

Real-time web chat application built with **Node.js**, **Express**, and **Socket.IO**. It allows multiple users to connect simultaneously, choose a unique nickname, see who is typing live, and interact using dynamic commands.

## Main Features

* **Instant Messaging:** Real-time bidirectional communication using WebSockets (`Socket.IO`).
* **User Management:**
  * Unique nickname validation (between 2 and 20 characters, case-insensitive).
  * Real-time counter and sidebar list of connected users.
  * System notifications when a user joins or leaves the room.
* **Typing Indicator:** Displays in real time which users are currently composing a message (`"Usuario está escribiendo..."`).
* **Basic Security:** Implementation of Content Security Policy (CSP) headers and removal of the server signature (`x-powered-by`).
* **Interactive Commands (`/command`):** Support for private commands (visible only to the sender) and public commands (visible to the entire room).

## Available Commands

Type any of these commands into the message input bar:

| Command | Visibility | Description |
| :--- | :--- | :--- |
| `/help` | Private | Displays the list of available commands. |
| `/list` | Private | Shows the number and names of active users. |
| `/date` | Private | Displays the current server date and time. |
| `/hello` | Public | Sends a general greeting to the entire room. |
| `/happy` | Public | Shares a celebration message. |
| `/gato` | Public | Summons a random cat icon. |
| `/dado` | Public | Rolls a virtual 6-sided die (`1` to `6`). |
| `/fiesta` | Public | Sends a party message with ASCII art. |
| `/amor` | Public | Calculates a random love percentage (`0%` to `100%`). |

## Installation and Usage

### Prerequisites

* [Node.js](https://nodejs.org/) (version 14 or higher recommended)
* `npm` (included with Node.js)

### Steps to Run Locally

1. **Clone or download the repository** and navigate to the project folder:
   ```bash
   cd chat-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open the application in your browser:**
   Go to `http://localhost:3000` (you can open multiple tabs to simulate different users).

> **Note on folder structure:** The server serves static files from the `public/` directory. Make sure `index.html`, `styles.css`, and `chat.ico` are located inside that folder.

## Project Structure

```text
chat-app/
├── public/
│   ├── index.html      # User interface and Socket.IO client logic
│   ├── styles.css      # Application styles
│   └── chat.ico        # Browser tab icon (optional)
├── server.js           # Express server, socket management, and command logic
├── package.json        # Project metadata and dependencies
└── README.md           # Documentation
```