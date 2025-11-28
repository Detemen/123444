const API_URL = window.location.origin.includes('localhost')
    ? 'http://localhost:3000/api'
    : '/api';

let linkId = null;
let linkData = null;
let startTime = Date.now();
let timerInterval = null;
let attempts = 0;
let selectedChoice = null;

document.addEventListener('DOMContentLoaded', async () => {
    // Get link ID from URL
    const params = new URLSearchParams(window.location.search);
    linkId = params.get('id');

    if (!linkId) {
        showError('Невірне посилання');
        return;
    }

    await loadChallenge();
    startTimer();
});

async function loadChallenge() {
    try {
        const response = await fetch(`${API_URL}/links/${linkId}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Посилання не знайдено');
        }

        linkData = data;
        renderChallenge();
    } catch (error) {
        showError(error.message);
    }
}

function renderChallenge() {
    const content = document.getElementById('challengeContent');
    const { challengeType, challengeData } = linkData;

    let html = `<div class="question">${challengeData.question}</div>`;

    switch (challengeType) {
        case 'question':
        case 'riddle':
            html += `
                <div class="answer-input">
                    <input type="text" id="answerInput" placeholder="Твоя відповідь..." autocomplete="off">
                </div>
                <button class="submit-btn" onclick="submitAnswer()">🔓 Розблокувати</button>
            `;
            break;

        case 'math':
            html += `
                <div class="answer-input">
                    <input type="number" id="answerInput" placeholder="Твоя відповідь..." autocomplete="off">
                </div>
                <button class="submit-btn" onclick="submitAnswer()">🔓 Розблокувати</button>
            `;
            break;

        case 'choice':
            html += '<div class="choices">';
            challengeData.options.forEach((option, index) => {
                html += `
                    <button class="choice-btn" onclick="selectChoice(${index})">
                        ${String.fromCharCode(65 + index)}. ${option}
                    </button>
                `;
            });
            html += '</div>';
            html += '<button class="submit-btn" onclick="submitAnswer()" disabled id="submitBtn">Обери варіант</button>';
            break;
    }

    content.innerHTML = html;

    // Add enter key listener for text inputs
    const input = document.getElementById('answerInput');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                submitAnswer();
            }
        });
        input.focus();
    }
}

function selectChoice(index) {
    selectedChoice = index;

    // Update UI
    document.querySelectorAll('.choice-btn').forEach((btn, i) => {
        if (i === index) {
            btn.classList.add('selected');
        } else {
            btn.classList.remove('selected');
        }
    });

    // Enable submit button
    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = '🔓 Розблокувати';
    }
}

async function submitAnswer() {
    let answer;

    if (linkData.challengeType === 'choice') {
        if (selectedChoice === null) {
            showHint('Обери один з варіантів');
            return;
        }
        answer = selectedChoice;
    } else {
        const input = document.getElementById('answerInput');
        answer = input?.value.trim();

        if (!answer) {
            showHint('Введи відповідь');
            return;
        }
    }

    attempts++;
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);

    const submitBtn = document.querySelector('.submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Перевіряю...';

    try {
        const response = await fetch(`${API_URL}/links/${linkId}/unlock`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                answer,
                timeSpent
            })
        });

        const data = await response.json();

        if (data.success) {
            showSuccess(data.originalUrl, timeSpent);
        } else {
            showIncorrect();
            submitBtn.disabled = false;
            submitBtn.textContent = '🔓 Спробувати ще раз';
        }
    } catch (error) {
        showError(error.message);
        submitBtn.disabled = false;
        submitBtn.textContent = '🔓 Розблокувати';
    }
}

function showSuccess(url, timeSpent) {
    stopTimer();

    const box = document.getElementById('unlockBox');
    box.innerHTML = `
        <div class="success-message">
            <div style="font-size: 4rem; margin-bottom: 20px;">🎉</div>
            <h3>Вітаємо! Ти розгадав!</h3>
            <p style="margin-bottom: 20px;">
                ⏱️ Час: ${timeSpent}с | 🎯 Спроб: ${attempts}
            </p>
            <a href="${url}" class="redirect-btn" target="_blank">
                🚀 Перейти за посиланням
            </a>
            <p style="margin-top: 30px; opacity: 0.8; font-size: 0.9rem;">
                Переадресація через <span id="countdown">5</span>...
            </p>
        </div>
    `;

    // Countdown redirect
    let countdown = 5;
    const countdownEl = document.getElementById('countdown');
    const interval = setInterval(() => {
        countdown--;
        if (countdownEl) countdownEl.textContent = countdown;
        if (countdown <= 0) {
            clearInterval(interval);
            window.location.href = url;
        }
    }, 1000);
}

function showIncorrect() {
    const counter = document.getElementById('attemptsCounter');
    counter.innerHTML = `❌ Неправильно! Спроба ${attempts}`;
    counter.style.color = 'var(--danger)';

    // Shake animation
    const box = document.getElementById('unlockBox');
    box.style.animation = 'shake 0.5s';
    setTimeout(() => {
        box.style.animation = '';
    }, 500);

    // Clear input
    const input = document.getElementById('answerInput');
    if (input) {
        input.value = '';
        input.focus();
    }

    // Reset choice
    if (linkData.challengeType === 'choice') {
        document.querySelectorAll('.choice-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        selectedChoice = null;
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Обери варіант';
        }
    }
}

function showError(message) {
    const box = document.getElementById('unlockBox');
    box.innerHTML = `
        <div class="error" style="text-align: center;">
            <div style="font-size: 4rem; margin-bottom: 20px;">❌</div>
            <h3>Помилка</h3>
            <p>${message}</p>
            <a href="/" style="color: white; text-decoration: underline; margin-top: 20px; display: inline-block;">
                Повернутись на головну
            </a>
        </div>
    `;
}

function showHint(message) {
    const existing = document.querySelector('.hint');
    if (existing) existing.remove();

    const hint = document.createElement('div');
    hint.className = 'hint';
    hint.textContent = message;

    const content = document.getElementById('challengeContent');
    content.appendChild(hint);

    setTimeout(() => hint.remove(), 3000);
}

function startTimer() {
    const timerEl = document.getElementById('timer');
    timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        if (timerEl) timerEl.textContent = elapsed;
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
    }
}
