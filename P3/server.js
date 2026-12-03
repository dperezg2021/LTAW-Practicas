const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const PORT = process.env.PORT || 3000;

const connectedUsers = new Map();
const typingUsers = new Set();

app.disable('x-powered-by');

app.use((req, res, next) => {
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline'; " +
        "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; " +
        "img-src 'self' data: blob:; " +
        "font-src 'self' https://cdnjs.cloudflare.com; " +
        "connect-src 'self' ws: wss:; " +
        "frame-src 'none'; object-src 'none'"
    );
    next();
});

app.get('/favicon.ico', (req, res) => res.status(204).end());
app.use(express.static('public'));

const server = http.createServer(app);
const io = new Server(server);

function getFormattedTime() {
    return new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

function broadcastRoomState() {
    const userList = Array.from(connectedUsers.values());
    io.emit('userList', userList);
    io.emit('updateUsers', connectedUsers.size);
}

function isNicknameTaken(nickname) {
    const normalized = nickname.toLowerCase();
    for (const existing of connectedUsers.values()) {
        if (existing.toLowerCase() === normalized) {
            return true;
        }
    }
    return false;
}

function processCommand(rawCommand, nickname) {
    const command = rawCommand.trim().toLowerCase();

    switch (command) {
        case '/help':
            return {
                isPublic: false,
                text: 'Comandos disponibles: /help, /list, /hello, /date, /happy, /gato, /dado, /fiesta, /amor'
            };
        case '/list':
            return {
                isPublic: false,
                text: `👥 Usuarios activos (${connectedUsers.size}): ${Array.from(connectedUsers.values()).join(', ')}`
            };
        case '/hello':
            return {
                isPublic: true,
                text: `👋 ¡${nickname} saluda a todos!`
            };
        case '/date':
            return {
                isPublic: false,
                text: `📅 Fecha actual: ${new Date().toLocaleString('es-ES')}`
            };
        case '/happy':
            return {
                isPublic: true,
                text: `😊🎉 ¡${nickname} está muy feliz! ¡Vamos a celebrarlo! 🎊😄`
            };
        case '/gato': {
            const cats = ['😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾'];
            const randomCat = cats[Math.floor(Math.random() * cats.length)];
            return {
                isPublic: true,
                text: `${randomCat} ${nickname} invocó un gato aleatorio: ${randomCat}`
            };
        }
        case '/dado': {
            const diceValue = Math.floor(Math.random() * 6) + 1;
            const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
            return {
                isPublic: true,
                text: `🎲 ${nickname} tiró el dado y salió: ${diceValue} ${diceFaces[diceValue - 1]}`
            };
        }
        case '/fiesta':
            return {
                isPublic: true,
                text: `🎊🎉🎈 ¡${nickname} armó la FIESTA! 🎈🎉🎊\n¡Todos a bailar! 💃🕺\n┏(＾0＾)┛┗(＾0＾)┓`
            };
        case '/amor': {
            const lovePercentage = Math.floor(Math.random() * 101);
            return {
                isPublic: true,
                text: `💖 El nivel de amor de ${nickname} hoy es del ${lovePercentage}% ${lovePercentage > 50 ? '❤️' : '💔'}`
            };
        }
        default:
            return {
                isPublic: false,
                text: '❌ Comando no reconocido. Usa /help'
            };
    }
}

io.on('connection', (socket) => {
    socket.emit('updateUsers', connectedUsers.size);

    socket.on('setNickname', (rawNickname) => {
        if (typeof rawNickname !== 'string') return;

        const nickname = rawNickname.trim().slice(0, 20);

        if (nickname.length < 2) {
            socket.emit('nicknameError', 'El nickname debe tener al menos 2 caracteres.');
            return;
        }

        if (isNicknameTaken(nickname)) {
            socket.emit('nicknameError', 'Ese nickname ya está en uso. Elige otro.');
            return;
        }

        connectedUsers.set(socket.id, nickname);
        socket.emit('nicknameAccepted', nickname);

        socket.emit('message', {
            type: 'system',
            text: `👋 ¡Bienvenid@ ${nickname}!`,
            timestamp: getFormattedTime()
        });

        socket.broadcast.emit('message', {
            type: 'system',
            text: `🔔 ${nickname} se ha unido al chat`,
            timestamp: getFormattedTime()
        });

        broadcastRoomState();
    });

    socket.on('typing', () => {
        const nickname = connectedUsers.get(socket.id);
        if (nickname && !typingUsers.has(socket.id)) {
            typingUsers.add(socket.id);
            socket.broadcast.emit('userTyping', nickname);
        }
    });

    socket.on('stopTyping', () => {
        const nickname = connectedUsers.get(socket.id);
        if (nickname && typingUsers.has(socket.id)) {
            typingUsers.delete(socket.id);
            socket.broadcast.emit('userStopTyping', nickname);
        }
    });

    socket.on('chatMessage', (rawMessage) => {
        const nickname = connectedUsers.get(socket.id);
        if (!nickname || typeof rawMessage !== 'string') return;

        const message = rawMessage.trim().slice(0, 500);
        if (!message) return;

        if (message.startsWith('/')) {
            const result = processCommand(message, nickname);
            const payload = {
                type: 'system',
                text: result.text,
                timestamp: getFormattedTime()
            };

            if (result.isPublic) {
                io.emit('message', payload);
            } else {
                socket.emit('message', payload);
            }
            return;
        }

        io.emit('message', {
            type: 'chat',
            sender: nickname,
            text: message,
            timestamp: getFormattedTime()
        });
    });

    socket.on('disconnect', () => {
        const nickname = connectedUsers.get(socket.id);
        if (!nickname) return;

        connectedUsers.delete(socket.id);

        if (typingUsers.has(socket.id)) {
            typingUsers.delete(socket.id);
            socket.broadcast.emit('userStopTyping', nickname);
        }

        io.emit('message', {
            type: 'system',
            text: `🚪 ${nickname} ha salido del chat`,
            timestamp: getFormattedTime()
        });

        broadcastRoomState();
    });
});

server.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
