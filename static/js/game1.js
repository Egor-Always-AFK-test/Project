document.addEventListener('DOMContentLoaded', () => {
    // Элементы DOM
    const gameBoard = document.getElementById('gameBoard');
    const pairsElement = document.getElementById('pairs');
    const restartBtn = document.getElementById('restartBtn');
    const newGameBtn = document.getElementById('newGameBtn');
    const message = document.getElementById('message');
    const finalLevelElement = document.getElementById('finalLevel');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const levelButtons = document.querySelectorAll('.level-btn');
    const currentLevelElement = document.getElementById('currentLevel');
    
    // Переменные игры
    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let currentLevel = 1;
    let totalPairs = 3; 
    
    // Иконки для карточек 
    const allIcons = [
        '⭐', '🐶', '🐱', '🐼', '🦊', '🐯', '🦁', '🐮',
        '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆',
        '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛',
        '🦋', '🐌', '🐞', '🐜', '🦂', '🦀', '🐙', '🐬',
        '🐳', '🦈', '🐊', '🦕', '🌍', '🌕', '🌈', '☂️',
        '⚽', '🏀', '🎾', '🎲', '🎮', '🎸', '🎹', '🎨'
    ];
    
    // Инициализация игры
    function initGame() {
        // Сброс переменных
        cards = [];
        flippedCards = [];
        matchedPairs = 0;
        
        updateUI();
        message.classList.remove('show');
        gameBoard.innerHTML = '';
        const iconsForLevel = getIconsForLevel(currentLevel);
        
        // Создание перемешанных карточек
        const shuffledIcons = [...iconsForLevel].sort(() => Math.random() - 0.5);
        // количество карт 
        let columns;
        if (currentLevel === 1) {
            columns = 3; // 3 пары = 6 карточек 
        } else if (currentLevel === 2) {
            columns = 4; // 6 пар = 12 карточек 
        } else {
            columns = 4; // 9 пар = 18 карточек 
        }
        gameBoard.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
        
        // Создание карточек
        shuffledIcons.forEach((icon, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.dataset.icon = icon;
            card.dataset.index = index;
            
            const cardFront = document.createElement('div');
            cardFront.className = 'card-front';
            cardFront.textContent = icon;
            
            const cardBack = document.createElement('div');
            cardBack.className = 'card-back';
            cardBack.textContent = '?';
            
            card.appendChild(cardFront);
            card.appendChild(cardBack);
            
            card.addEventListener('click', () => flipCard(card));
            
            gameBoard.appendChild(card);
            cards.push({
                element: card,
                icon: icon,
                flipped: false,
                matched: false
            });
        });
    }
    function getIconsForLevel(level) {
        let pairsCount;
        
        if (level === 1) {
            pairsCount = 3;
        } else if (level === 2) {
            pairsCount = 6;
        } else {
            pairsCount = 9;
        }
        
        // нужное количество иконок из общего списка
        const selectedIcons = allIcons.slice(0, pairsCount);
        
        //  пары 
        const iconsForPairs = [];
        selectedIcons.forEach(icon => {
            iconsForPairs.push(icon, icon);
        });
        
        return iconsForPairs;
    }
    
    // Функция переворота карточки
    function flipCard(cardElement) {
        const cardIndex = parseInt(cardElement.dataset.index);
        const card = cards[cardIndex];
        
        // Если карточка уже перевернута или совпала, или уже перевернуто 2 карточки, выходим
        if (card.flipped || card.matched || flippedCards.length >= 2) {
            return;
        }
        
        // Переворачиваем карточку
        cardElement.classList.add('flipped');
        card.flipped = true;
        flippedCards.push(card);
        
        // Если перевернуто 2 карточки
        if (flippedCards.length === 2) {
            // Проверяем совпадение
            if (flippedCards[0].icon === flippedCards[1].icon) {
                // Карточки совпали
                setTimeout(() => {
                    flippedCards[0].matched = true;
                    flippedCards[1].matched = true;
                    flippedCards[0].element.classList.add('matched');
                    flippedCards[1].element.classList.add('matched');
                    
                    flippedCards = [];
                    matchedPairs++;
                    
                    updateUI();
                    
                    // завершена ли игра
                    if (matchedPairs === totalPairs) {
                        endGame();
                    }
                }, 500);
            } else {
                // Карточки не совпали
                setTimeout(() => {
                    flippedCards[0].element.classList.remove('flipped');
                    flippedCards[1].element.classList.remove('flipped');
                    
                    flippedCards[0].flipped = false;
                    flippedCards[1].flipped = false;
                    
                    flippedCards = [];
                }, 1000);
            }
        }
    }
    function updateUI() {
        pairsElement.textContent = `${matchedPairs}/${totalPairs}`;
        currentLevelElement.textContent = currentLevel;
    }
    
    // Завершение игры
    function endGame() {
        // Показываем сообщение о победе
        finalLevelElement.textContent = currentLevel;
        
        // Задержка перед показом сообщения, чтобы последние карточки успели перевернуться
        setTimeout(() => {
            message.classList.add('show');
        }, 500);
    }
    
    // Изменение уровня игры
    function changeLevel(level) {
        currentLevel = level;

        levelButtons.forEach(btn => {
            if (parseInt(btn.dataset.level) === level) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // количество пар для уровня
        if (level === 1) {
            totalPairs = 3;
        } else if (level === 2) {
            totalPairs = 6;
        } else {
            totalPairs = 9;
        }
        initGame();
    }
    
    // Обработчики событий
    restartBtn.addEventListener('click', initGame);
    newGameBtn.addEventListener('click', () => {
        // перемешиваем карточки для новой игры
        initGame();
    });
    playAgainBtn.addEventListener('click', () => {
        message.classList.remove('show');
        initGame();
    });

    levelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            changeLevel(parseInt(btn.dataset.level));
        });
    });

    initGame();
});