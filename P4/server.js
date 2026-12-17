const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

const nicknames = new Map();
const typingUsers = new Set();

app.use((_req, res, next) => {
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; " +
        "script-src 'self' https://cdn.socket.io; " +
        "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; " +
        "img-src 'self' data: blob:; " +
        "font-src 'self' https://cdnjs.cloudflare.com; " +
        "connect-src 'self' ws://localhost:3000 wss://localhost:3000; " +
        "frame-src 'none'; object-src 'none'"
    );
    next();
});

app.get('/favicon.ico', (_req, res) => res.status(204).end());
app.use(express.static('public'));

const commandHandlers = {
    '/help': () => `Comandos disponibles: ${Object.keys(commandHandlers).join(', ')}`,
    '/list': () => `Usuarios conectados: ${nicknames.size}`,
    '/hello': () => '¡Hola!',
    '/date': () => `Fecha actual: ${new Date().toLocaleString()}`,
    '/happy': () => '😊🎉 ¡Estoy feliz! ¡Vamos a celebrarlo! 🎊😄',
    '/gato': () => {
        const cats = ['😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾'];
        const pick = cats[Math.floor(Math.random() * cats.length)];
        return `${pick} ¡Miau! Aquí tienes un gato aleatorio: ${pick}`;
    },
    '/dado': () => {
        const dice = Math.floor(Math.random() * 6) + 1;
        const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
        return `🎲 Tiraste el dado y salió: ${dice} ${faces[dice - 1]}`;
    },
    '/fiesta': () => '🎊🎉🎈 ¡FIESTA! 🎈🎉🎊\n¡Todos a bailar! 💃🕺\n┏(＾0＾)┛┗(＾0＾)┓',
    '/amor': () => {
        const love = Math.floor(Math.random() * 101);
        return `💖 El nivel de amor en este chat es del ${love}% ${love > 50 ? '❤️' : '💔'}`;
    }
};

function broadcastUserState() {
    io.emit('userList', Array.from(nicknames.values()));
    io.emit('updateUsers', nicknames.size);
}

io.on('connection', (socket) => {
    socket.emit('updateUsers', nicknames.size);

    socket.on('setNickname', (rawNickname) => {
        const nickname = String(rawNickname || '').trim().slice(0, 20);
        if (!nickname) return;

        nicknames.set(socket.id, nickname);
        socket.emit('message', {
            type: 'system',
            text: `👋 Bienvenid@ ${nickname}!`
        });
        socket.broadcast.emit('message', {
            type: 'system',
            text: `🔔 ${nickname} se ha unido al chat`
        });
        broadcastUserState();
    });

    socket.on('typing', () => {
        const nickname = nicknames.get(socket.id);
        if (nickname && !typingUsers.has(nickname)) {
            typingUsers.add(nickname);
            socket.broadcast.emit('typingUpdate', Array.from(typingUsers));
        }
    });

    socket.on('stopTyping', () => {
        const nickname = nicknames.get(socket.id);
        if (nickname && typingUsers.delete(nickname)) {
            socket.broadcast.emit('typingUpdate', Array.from(typingUsers));
        }
    });

    socket.on('chatMessage', (rawMessage) => {
        const message = String(rawMessage || '').trim();
        if (!message) return;

        const nickname = nicknames.get(socket.id) || 'Anónimo';

        if (message.startsWith('/')) {
            const key = message.toLowerCase();
            const handler = commandHandlers[key];
            const response = handler ? handler() : '❌ Comando no reconocido. Usa /help';
            socket.emit('message', {
                type: 'system',
                text: response
            });
            return;
        }

        io.emit('message', {
            type: 'chat',
            sender: nickname,
            text: message,
            timestamp: Date.now()
        });
    });

    socket.on('disconnect', () => {
        const nickname = nicknames.get(socket.id);
        if (!nickname) return;

        nicknames.delete(socket.id);
        if (typingUsers.delete(nickname)) {
            io.emit('typingUpdate', Array.from(typingUsers));
        }

        io.emit('message', {
            type: 'system',
            text: `🚪 ${nickname} ha salido del chat`
        });
        broadcastUserState();
    });
});
function startServer(port = PORT) {
    return new Promise((resolve) => {
        server.listen(port, () => {
            console.log(`Server listening on http://localhost:${port}`);
            resolve(server);
        });
    });
}

if (require.main === module) {
    startServer();
}

module.exports = { startServer };

