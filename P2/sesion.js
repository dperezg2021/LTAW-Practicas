document.addEventListener('DOMContentLoaded', () => {
    const currentUser = StoreState.getUser();
    const userNameEl = document.getElementById('user-name');
    const connectedBlock = document.getElementById('usuario-conectado');
    const loginBtn = document.getElementById('login-btn');

    if (currentUser) {
        if (userNameEl) userNameEl.textContent = currentUser;
        if (connectedBlock) connectedBlock.style.display = 'block';
        if (loginBtn) loginBtn.style.display = 'none';
    } else {
        if (connectedBlock) connectedBlock.style.display = 'none';
        if (loginBtn) loginBtn.style.display = 'inline-block';
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('usuario').value.trim();
            const password = document.getElementById('password').value;
            const errorMsg = document.getElementById('mensaje-error');

            try {
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();

                if (!response.ok) {
                    if (errorMsg) {
                        errorMsg.textContent = data.error || 'Credenciales incorrectas';
                        errorMsg.style.display = 'block';
                    }
                    return;
                }

                StoreState.setUser(data.username);
                window.location.href = 'index.html';
            } catch {
                if (errorMsg) {
                    errorMsg.textContent = 'Error de conexión con el servidor.';
                    errorMsg.style.display = 'block';
                }
            }
        });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            StoreState.logout();
            window.location.href = 'index.html';
        });
    }
});
