document.addEventListener('DOMContentLoaded', () => {
    const cartList = document.getElementById('lista-carrito');
    const cartTotalEl = document.getElementById('total-carrito');
    const clearCartBtn = document.getElementById('vaciar-carrito');
    const checkoutBtn = document.getElementById('finalizar-compra');
    const addedToast = document.getElementById('mensaje-anadido');

    function showAuthAlert() {
        alert('Necesitas iniciar sesión para agregar productos al carrito.');
        window.location.href = 'login.html';
    }

    function addToCart(button) {
        if (!StoreState.getUser()) {
            showAuthAlert();
            return;
        }

        const name = button.dataset.nombre;
        const price = parseFloat(button.dataset.precio);
        const stock = parseInt(button.dataset.stock, 10) || 99;

        if (!name || Number.isNaN(price)) return;

        const cart = StoreState.getCart();
        const existingItem = cart.find(item => item.nombre === name);

        if (existingItem) {
            if (existingItem.cantidad >= stock) {
                alert('No hay más stock disponible para este producto.');
                return;
            }
            existingItem.cantidad += 1;
        } else {
            cart.push({ nombre: name, precio: price, cantidad: 1, stock });
        }

        StoreState.saveCart(cart);

        if (addedToast) {
            addedToast.style.display = 'block';
            setTimeout(() => {
                addedToast.style.display = 'none';
            }, 2000);
        }

        renderCart();
    }

    function renderCart() {
        if (!cartList) return;

        const cart = StoreState.getCart();
        cartList.innerHTML = '';
        let total = 0;

        cart.forEach((item, index) => {
            const subtotal = item.precio * item.cantidad;
            total += subtotal;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.nombre}</td>
                <td>${item.precio.toFixed(2)}€</td>
                <td>
                    <input type="number" value="${item.cantidad}" min="1" max="${item.stock || 99}" data-index="${index}" class="cantidad">
                </td>
                <td>${subtotal.toFixed(2)}€</td>
                <td>
                    <button type="button" class="eliminar" data-index="${index}">Eliminar</button>
                </td>
            `;
            cartList.appendChild(row);
        });

        if (cartTotalEl) {
            cartTotalEl.textContent = `${total.toFixed(2)}€`;
        }
    }

    document.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.agregar-carrito');
        if (addBtn) {
            e.preventDefault();
            addToCart(addBtn);
        }
    });

    if (cartList) {
        cartList.addEventListener('input', (e) => {
            if (!e.target.classList.contains('cantidad')) return;

            const index = Number(e.target.dataset.index);
            const newQty = parseInt(e.target.value, 10);
            const cart = StoreState.getCart();

            if (newQty > 0 && cart[index]) {
                cart[index].cantidad = Math.min(newQty, cart[index].stock || 99);
                StoreState.saveCart(cart);
                renderCart();
            }
        });

        cartList.addEventListener('click', (e) => {
            if (!e.target.classList.contains('eliminar')) return;

            const index = Number(e.target.dataset.index);
            const cart = StoreState.getCart();
            cart.splice(index, 1);
            StoreState.saveCart(cart);
            renderCart();
        });

        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', () => {
                StoreState.clearCart();
                renderCart();
            });
        }

        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (StoreState.getCart().length === 0) {
                    alert('Tu carrito está vacío.');
                    return;
                }
                window.location.href = 'pedido.html';
            });
        }

        renderCart();
    }
});
