class PronunciationGame {
    constructor() {
        this.words = {
            easy: ["мама", "папа", "дом", "кот", "сок", "нос", "рот", "мяч"],
            medium: ["машина", "собака", "молоко", "окно", "солнце", "дерево", "цветок", "книга"],
            hard: ["корабль", "трамвай", "вертолёт", "снеговик", "цирк", "телефон", "компьютер", "бабочка"]
        };
        
        this.currentDifficulty = 'easy';
        this.currentWords = [];
        this.score = 0;
        this.currentRound = 0;
        this.totalRounds = 5;
        this.isListening = false;
        this.recognition = null;
        
        this.initializeSpeechRecognition();
    }

    initializeSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'ru-RU';
            this.recognition.maxAlternatives = 3;
            
            this.recognition.onstart = () => {
                this.isListening = true;
                this.updateStatus('Слушаю...', 'listening');
                document.getElementById('listenBtn').textContent = 'Стоп';
            };
            
            this.recognition.onend = () => {
                this.isListening = false;
                document.getElementById('listenBtn').textContent = 'Слушать';
            };
            
            this.recognition.onerror = (event) => {
                this.isListening = false;
                document.getElementById('listenBtn').textContent = 'Слушать';
                this.updateStatus('Ошибка микрофона. Попробуйте ещё раз.', 'error');
            };
        } else {
            alert('Ваш браузер не поддерживает распознавание речи. Пожалуйста, используйте Chrome или Edge.');
        }
    }

    startGame(difficulty) {
        this.currentDifficulty = difficulty;
        this.currentWords = [...this.words[difficulty]];
        this.score = 0;
        this.currentRound = 0;
        this.shuffleWords();
        this.updateScore();
        this.updateProgress();
        this.showNextWord();
    }

    shuffleWords() {
        for (let i = this.currentWords.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.currentWords[i], this.currentWords[j]] = [this.currentWords[j], this.currentWords[i]];
        }
    }

    showNextWord() {
        if (this.currentRound >= this.totalRounds) {
            this.endGame();
            return;
        }

        const currentWord = this.currentWords[this.currentRound];
        document.getElementById('currentWord').textContent = currentWord;
        this.updateWordImage(currentWord);
        this.updateStatus('Нажми "Слушать" и повтори слово', 'normal');
        this.updateProgress();
    }

    updateWordImage(word) {
        const wordImage = document.getElementById('wordImage');
        wordImage.textContent = word.charAt(0).toUpperCase();
        wordImage.style.animation = 'bounce 0.5s ease';
        setTimeout(() => {
            wordImage.style.animation = '';
        }, 500);
    }

    listenToSpeech() {
        if (!this.recognition) {
            this.updateStatus('Распознавание речи не поддерживается', 'error');
            return;
        }

        if (this.isListening) {
            this.recognition.stop();
            return;
        }

        try {
            this.recognition.start();
            
            this.recognition.onresult = (event) => {
                const spokenText = event.results[0][0].transcript.toLowerCase();
                this.checkPronunciation(spokenText);
            };
            
        } catch (error) {
            this.updateStatus('Ошибка при запуске микрофона', 'error');
        }
    }

    checkPronunciation(spokenText) {
        const targetWord = this.currentWords[this.currentRound].toLowerCase();
        const normalizedSpoken = spokenText.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();

        let feedback = '';
        let isCorrect = false;

        if (targetWord === normalizedSpoken) {
            feedback = 'Правильно! Ты молодец!';
            isCorrect = true;
            this.score++;
        } else if (this.isSimilar(targetWord, normalizedSpoken)) {
            feedback = `Хорошо!`;
            isCorrect = true;
            this.score++;
        } else {
            feedback = `Почти получилось! Попробуй ещё!`;
        }

        this.updateStatus(feedback, isCorrect ? 'success' : 'error');
        this.updateScore();

        if (isCorrect) {
            this.playSuccessSound();
            setTimeout(() => {
                this.currentRound++;
                this.showNextWord();
            }, 2000);
        }
    }

    isSimilar(target, spoken) {
        return spoken.includes(target) || target.includes(spoken) || 
               this.levenshteinDistance(target, spoken) <= 2;
    }

    levenshteinDistance(a, b) {
        const matrix = [];
        for (let i = 0; i <= b.length; i++) {
            matrix[i] = [i];
        }
        for (let j = 0; j <= a.length; j++) {
            matrix[0][j] = j;
        }
        for (let i = 1; i <= b.length; i++) {
            for (let j = 1; j <= a.length; j++) {
                if (b.charAt(i - 1) === a.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        return matrix[b.length][a.length];
    }

    repeatWord() {
        this.speakText(this.currentWords[this.currentRound]);
    }

    speakText(text) {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ru-RU';
            utterance.rate = 0.8;
            speechSynthesis.speak(utterance);
        } else {
            this.updateStatus('Озвучивание не поддерживается', 'error');
        }
    }

    skipWord() {
        this.updateStatus('Слово пропущено', 'error');
        setTimeout(() => {
            this.currentRound++;
            this.showNextWord();
        }, 1000);
    }

    playSuccessSound() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    updateStatus(message, type) {
        const statusElement = document.getElementById('status');
        statusElement.textContent = message;
        statusElement.className = 'status';
        
        if (type === 'listening') {
            statusElement.classList.add('status-listening');
        } else if (type === 'success') {
            statusElement.classList.add('status-success');
        } else if (type === 'error') {
            statusElement.classList.add('status-error');
        }
    }

    updateScore() {
        document.getElementById('score').textContent = this.score;
    }

    updateProgress() {
        const progressElement = document.getElementById('progress');
        progressElement.innerHTML = '';
        
        for (let i = 0; i < this.totalRounds; i++) {
            const dot = document.createElement('div');
            dot.className = 'progress-dot';
            
            if (i < this.currentRound) {
                dot.classList.add('completed');
            } else if (i === this.currentRound) {
                dot.classList.add('active');
            }
            
            progressElement.appendChild(dot);
        }
    }

    endGame() {
        const finalScore = this.score;
        const resultMessage = document.getElementById('resultMessage');
        
        let message = '';
        if (finalScore === 5) {
            message = ' Ты настоящий чемпион!';
        } else if (finalScore >= 3) {
            message = 'Так держать!';
        } else {
            message = ' Продолжай тренироваться!';
        }
        
        resultMessage.textContent = message;
        document.getElementById('finalScore').textContent = finalScore;
        
        showScreen('resultScreen');
    }
}


const game = new PronunciationGame();

function showScreen(screenId) {
    document.querySelectorAll('.game-screen').forEach(screen => {
        screen.style.display = 'none';
    });
    document.getElementById(screenId).style.display = 'block';
}

function startGame(difficulty) {
    game.startGame(difficulty);
    showScreen('gameScreen');
}

function showDifficultyScreen() {
    showScreen('difficultyScreen');
}

function listenToSpeech() {
    game.listenToSpeech();
}

function repeatWord() {
    game.repeatWord();
}

function skipWord() {
    game.skipWord();
}

window.onload = function() {
    showDifficultyScreen();
    
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(function(stream) {
                console.log('Микрофон доступен');
            })
            .catch(function(err) {
                console.log('Ошибка доступа к микрофона:', err);
                alert('Не удалось получить доступ к микрофону. Проверьте разрешения браузера.');
            });
    }
};