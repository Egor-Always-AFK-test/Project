
const gameData = [
    { image: "🍎", word: "ЯБЛОКО" },
    { image: "🐱", word: "КОТ" },
    { image: "🚗", word: "МАШИНА" },
    { image: "🏠", word: "ДОМ" },
    { image: "🌳", word: "ДЕРЕВО" },
    { image: "☀️", word: "СОЛНЦЕ" },
    { image: "🌸", word: "ЦВЕТОК" },
    { image: "📚", word: "КНИГА" },
    { image: "🐶", word: "СОБАКА" },
    { image: "🍕", word: "ПИЦЦА" },
    { image: "✏️", word: "КАРАНДАШ" },
    { image: "⏰", word: "ЧАСЫ" },
    { image: "🍦", word: "МОРОЖЕНОЕ" },
    { image: "⚽", word: "МЯЧ" },
    { image: "📱", word: "ТЕЛЕФОН" },
    { image: "🎈", word: "ШАРИК" },
    { image: "🍰", word: "ТОРТ" },
    { image: "🚲", word: "ВЕЛОСИПЕД" },
    { image: "🛁", word: "ВАННА" },
    { image: "🔑", word: "КЛЮЧ" }
];

// уровни сложности
const levels = {
    easy: {
        name: "Лёгкий",
        pairs: 3,
        gridClass: "easy"
    },
    medium: {
        name: "Средний",
        pairs: 6,
        gridClass: "medium"
    },
    hard: {
        name: "Сложный",
        pairs: 10,
        gridClass: "hard"
    }
};


const picturesGrid = document.getElementById('pictures-grid');
const wordsGrid = document.getElementById('words-grid');
const resetBtn = document.getElementById('reset-btn');
const scoreElement = document.querySelector('.score');
const progressElement = document.querySelector('.progress');
const levelInfoElement = document.querySelector('.level-info');
const winMessage = document.getElementById('win-message');
const overlay = document.getElementById('overlay');
const finalScoreElement = document.getElementById('final-score');
const playAgainBtn = document.getElementById('play-again-btn');
const levelButtons = document.querySelectorAll('.level-btn');

//переменные
let score = 0;
let matchedPairs = 0;
let gameStarted = false;
let selectedPicture = null;
let selectedWord = null;
let currentLevel = 'easy';
let totalPairs = levels[currentLevel].pairs;

// Выбор уровня сложности
levelButtons.forEach(button => {
    button.addEventListener('click', () => {
        levelButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentLevel = button.dataset.level;
        startGame();
    });
});

function startGame() {
    score = 0;
    matchedPairs = 0;
    selectedPicture = null;
    selectedWord = null;
    totalPairs = levels[currentLevel].pairs;

    scoreElement.textContent = score;
    progressElement.textContent = `0/${totalPairs}`;
    levelInfoElement.textContent = levels[currentLevel].name;


    picturesGrid.className = `cards-grid ${levels[currentLevel].gridClass}`;
    wordsGrid.className = `cards-grid ${levels[currentLevel].gridClass}`;

    // Создание карточек
    createCards();

    gameStarted = true;
}

function createCards() {
    picturesGrid.innerHTML = '';
    wordsGrid.innerHTML = '';
    const shuffledData = [...gameData].sort(() => Math.random() - 0.5).slice(0, totalPairs);
    const shuffledPictures = [...shuffledData].sort(() => Math.random() - 0.5);
    const shuffledWords = shuffledData.map(item => item.word).sort(() => Math.random() - 0.5);
    shuffledPictures.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'picture-card';
        card.dataset.index = index;
        card.dataset.word = item.word;

        const emoji = document.createElement('div');
        emoji.className = 'emoji-display';
        emoji.textContent = item.image;

        card.appendChild(emoji);
        card.addEventListener('click', () => selectPicture(card));
        picturesGrid.appendChild(card);
    });
    shuffledWords.forEach((word, index) => {
        const card = document.createElement('div');
        card.className = 'word-card';
        card.dataset.index = index;
        card.dataset.word = word;

        const wordSpan = document.createElement('span');
        wordSpan.textContent = word;

        card.appendChild(wordSpan);
        card.addEventListener('click', () => selectWord(card));
        wordsGrid.appendChild(card);
    });
}

function selectPicture(card) {
    if (!gameStarted || card.classList.contains('matched')) return;
    if (selectedPicture && selectedPicture !== card) {
        selectedPicture.classList.remove('selected');
    }

    card.classList.add('selected');
    selectedPicture = card;
    if (selectedWord) {
        checkMatch();
    }
}
function selectWord(card) {
    if (!gameStarted || card.classList.contains('matched')) return;
    // Сброс предыдущего выбора, если выбрано другое слово
    if (selectedWord && selectedWord !== card) {
        selectedWord.classList.remove('selected');
    }
    card.classList.add('selected');
    selectedWord = card;
    // Проверка на совпадение
    if (selectedPicture) {
        checkMatch();
    }
}
function checkMatch() {
    if (!selectedPicture || !selectedWord) return;

    const pictureWord = selectedPicture.dataset.word;
    const wordWord = selectedWord.dataset.word;

    if (pictureWord === wordWord) {

        selectedPicture.classList.remove('selected');
        selectedPicture.classList.add('correct', 'matched');
        selectedWord.classList.remove('selected');
        selectedWord.classList.add('correct', 'matched');

        score += 10;
        scoreElement.textContent = score;
        matchedPairs++;
        progressElement.textContent = `${matchedPairs}/${totalPairs}`;
        if (matchedPairs === totalPairs) {
            endGame();
        }
    } else {
        selectedPicture.classList.remove('selected');
        selectedPicture.classList.add('incorrect');
        selectedWord.classList.remove('selected');
        selectedWord.classList.add('incorrect');
        setTimeout(() => {
            selectedPicture.classList.remove('incorrect');
            selectedWord.classList.remove('incorrect');
        }, 800);

        score = Math.max(0, score - 2);
        scoreElement.textContent = score;
    }
    selectedPicture = null;
    selectedWord = null;
}

// Завершение игры
function endGame() {
    gameStarted = false;

    // Обновление сообщения
    finalScoreElement.textContent = score;

    // Показать сообщение о победе
    showMessage(winMessage);
}

// Показать сообщение
function showMessage(messageElement) {
    overlay.classList.add('show');
    messageElement.classList.add('show');
}

// Скрыть сообщение
function hideMessages() {
    overlay.classList.remove('show');
    winMessage.classList.remove('show');
}

resetBtn.addEventListener('click', () => {
    hideMessages();
    startGame();
});

playAgainBtn.addEventListener('click', () => {
    hideMessages();
    startGame();
});

//при загрузке страницы
window.addEventListener('DOMContentLoaded', () => {
    startGame();
});