const socket = io();
const chat = document.getElementById('chat');
const messageInput = document.getElementById('message');
const nicknameInput = document.getElementById('nickname');
const nicknameContainer = document.getElementById('nickname-container');
const typingStatus = document.getElementById('typing-status');
const onlineUsersElement = document.getElementById('online-users');
const userListElement = document.getElementById('user-list');
const userListContainer = document.getElementById('user-list-container');
const inputContainer = document.querySelector('.input-container');
const setNicknameBtn = document.getElementById('btn-set-nickname');
const sendBtn = document.getElementById('btn-send');

let userNickname = '';
let typingTimeout;

function setNickname() {
    const nickname = nicknameInput.value.trim();
    if (!nickname) {
        alert('Por favor, ingresa un nickname.');
        return;
    }

    socket.emit('setNickname', nickname);
    userNickname = nickname;
    nicknameContainer.style.display = 'none';
    chat.style.display = 'block';
    inputContainer.style.display = 'flex';
    userListContainer.style.display = 'block';
    messageInput.focus();
}

function sendMessage() {
    const msg = messageInput.value.trim();
    if (!msg) return;

    socket.emit('chatMessage', msg);
    messageInput.value = '';
    messageInput.focus();
    socket.emit('stopTyping');
}

function formatTime(timestamp) {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

setNicknameBtn.addEventListener('click', setNickname);
sendBtn.addEventListener('click', sendMessage);

nicknameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') setNickname();
});

messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
});

messageInput.addEventListener('input', () => {
    if (messageInput.value.trim()) {
        socket.emit('typing');
        clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
            socket.emit('stopTyping');
        }, 2000);
    } else {
        socket.emit('stopTyping');
    }
});

socket.on('message', (msg) => {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message';

    if (msg.sender === userNickname) {
        messageDiv.classList.add('message-outgoing');
    } else {
        messageDiv.classList.add('message-incoming');
        const senderName = document.createElement('div');
        senderName.textContent = msg.sender || 'Server';
        senderName.className = 'sender-name';
        messageDiv.appendChild(senderName);
    }

    const messageText = document.createElement('div');
    messageText.textContent = msg.text || msg;
    messageDiv.appendChild(messageText);

    if (msg.timestamp) {
        const timeEl = document.createElement('div');
        timeEl.className = 'message-time';
        timeEl.textContent = formatTime(msg.timestamp);
        messageDiv.appendChild(timeEl);
    }

    chat.appendChild(messageDiv);
    chat.scrollTop = chat.scrollHeight;
});

socket.on('typingUpdate', (users) => {
    if (!users.length) {
        typingStatus.textContent = '';
        return;
    }

    if (users.length === 1) {
        typingStatus.textContent = `${users[0]} está escribiendo...`;
        return;
    }

    typingStatus.textContent = `${users.join(', ')} están escribiendo...`;
});

socket.on('updateUsers', (count) => {
    onlineUsersElement.textContent = `Usuarios: ${count}`;
});

socket.on('userList', (users) => {
    userListElement.innerHTML = '';
    users.forEach((user) => {
        const li = document.createElement('li');
        li.textContent = user;
        userListElement.appendChild(li);
    });
});

window.addEventListener('load', () => {
    nicknameInput.focus();
});
