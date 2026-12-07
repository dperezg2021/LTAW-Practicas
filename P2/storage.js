const StoreState = {
    USER_KEY: 'store_user',
    CART_KEY: 'store_cart',

    getUser() {
        return localStorage.getItem(this.USER_KEY);
    },

    setUser(username) {
        localStorage.setItem(this.USER_KEY, username);
    },

    logout() {
        localStorage.removeItem(this.USER_KEY);
        localStorage.removeItem(this.CART_KEY);
    },

    getCart() {
        try {
            return JSON.parse(localStorage.getItem(this.CART_KEY)) || [];
        } catch {
            return [];
        }
    },

    saveCart(cart) {
        localStorage.setItem(this.CART_KEY, JSON.stringify(cart));
    },

    clearCart() {
        localStorage.removeItem(this.CART_KEY);
    }
};
