document.addEventListener('DOMContentLoaded', () => {
    const selectedProductsEl = document.getElementById('productos-seleccionados');
    const orderForm = document.getElementById('pedido-form');
    const successMsg = document.getElementById('mensaje-exito');

    if (!StoreState.getUser()) {
        window.location.href = 'login.html';
        return;
    }

    const cart = StoreState.getCart();

    if (selectedProductsEl) {
        if (cart.length === 0) {
            selectedProductsEl.innerHTML = '<p>No has seleccionado ningún producto.</p>';
        } else {
            const itemsHtml = cart.map(item => `
                <div class="resumen-item">
                    <p><strong>Producto:</strong> ${item.nombre}</p>
                    <p><strong>Precio:</strong> ${item.precio.toFixed(2)}€</p>
                    <p><strong>Cantidad:</strong> ${item.cantidad}</p>
                    <p><strong>Subtotal:</strong> ${(item.precio * item.cantidad).toFixed(2)}€</p>
                    <hr>
                </div>
            `).join('');

            const total = cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
            selectedProductsEl.innerHTML = `${itemsHtml}<p><strong>Total del pedido:</strong> ${total.toFixed(2)}€</p>`;
        }
    }

    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();

            if (StoreState.getCart().length === 0) {
                alert('El carrito está vacío.');
                return;
            }

            const nombre = document.getElementById('nombre').value.trim();
            const direccion = document.getElementById('direccion').value.trim();
            const tarjeta = document.getElementById('tarjeta').value.trim();

            if (!nombre || !direccion || !tarjeta) {
                alert('Por favor, complete todos los campos.');
                return;
            }

            StoreState.clearCart();

            if (successMsg) {
                successMsg.style.display = 'block';
            }

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 3000);
        });
    }
});
