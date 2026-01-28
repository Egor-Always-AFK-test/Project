function isUserLoggedIn() {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        if (cookie.trim().startsWith('user_id=')) {
            return true;
        }
    }
    return false;
}

// эта функуию проверяет, залогинен ли пользователь 