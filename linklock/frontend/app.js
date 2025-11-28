const API_URL = window.location.origin.includes('localhost')
    ? 'http://localhost:3000/api'
    : '/api';

let currentChallengeType = 'question';

// Challenge type templates
const challengeTemplates = {
    question: `
        <div class="form-group">
            <label>Питання</label>
            <input type="text" id="challengeQuestion" placeholder="Як мене звуть?" required>
        </div>
        <div class="form-group">
            <label>Правильна відповідь</label>
            <input type="text" id="challengeAnswer" placeholder="Олексій" required>
        </div>
    `,

    math: `
        <div class="form-group">
            <label>Математична задача</label>
            <input type="text" id="challengeQuestion" placeholder="Скільки буде 15 × 8?" required>
        </div>
        <div class="form-group">
            <label>Правильна відповідь (число)</label>
            <input type="number" id="challengeAnswer" placeholder="120" required>
        </div>
    `,

    choice: `
        <div class="form-group">
            <label>Питання</label>
            <input type="text" id="challengeQuestion" placeholder="Який мій улюблений колір?" required>
        </div>
        <div class="form-group">
            <label>Варіанти відповідей</label>
            <div class="option-inputs">
                <div class="option-input">
                    <input type="radio" name="correct" value="0" id="opt0" checked>
                    <input type="text" id="option0" placeholder="Варіант 1" required>
                </div>
                <div class="option-input">
                    <input type="radio" name="correct" value="1" id="opt1">
                    <input type="text" id="option1" placeholder="Варіант 2" required>
                </div>
                <div class="option-input">
                    <input type="radio" name="correct" value="2" id="opt2">
                    <input type="text" id="option2" placeholder="Варіант 3" required>
                </div>
                <div class="option-input">
                    <input type="radio" name="correct" value="3" id="opt3">
                    <input type="text" id="option3" placeholder="Варіант 4" required>
                </div>
            </div>
            <small style="display: block; margin-top: 10px; color: #6b7280;">
                Відмітьте правильну відповідь
            </small>
        </div>
    `,

    riddle: `
        <div class="form-group">
            <label>Загадка</label>
            <textarea id="challengeQuestion" rows="3" placeholder="Взимку і літом одним кольором..." required></textarea>
        </div>
        <div class="form-group">
            <label>Правильна відповідь</label>
            <input type="text" id="challengeAnswer" placeholder="Ялинка" required>
        </div>
    `
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupChallengeTypes();
    renderChallengeForm();
    setupCreateButton();
    setupCopyButtons();
});

function setupChallengeTypes() {
    const buttons = document.querySelectorAll('.challenge-type');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentChallengeType = btn.dataset.type;
            renderChallengeForm();
        });
    });
}

function renderChallengeForm() {
    const form = document.getElementById('challengeForm');
    form.innerHTML = challengeTemplates[currentChallengeType];
}

function setupCreateButton() {
    document.getElementById('createBtn').addEventListener('click', createLink);
}

function setupCopyButtons() {
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('copy-btn')) {
            const targetId = e.target.dataset.target;
            const input = document.getElementById(targetId);
            input.select();
            document.execCommand('copy');

            const originalText = e.target.textContent;
            e.target.textContent = '✅ Скопійовано!';
            setTimeout(() => {
                e.target.textContent = originalText;
            }, 2000);
        }
    });

    document.getElementById('createAnother')?.addEventListener('click', () => {
        document.getElementById('result').style.display = 'none';
        document.getElementById('originalUrl').value = '';
        renderChallengeForm();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

async function createLink() {
    const originalUrl = document.getElementById('originalUrl').value.trim();

    if (!originalUrl) {
        showError('Будь ласка, введи посилання');
        return;
    }

    // Validate URL
    try {
        new URL(originalUrl);
    } catch (e) {
        showError('Невірний формат посилання');
        return;
    }

    const challengeData = collectChallengeData();

    if (!challengeData) {
        showError('Будь ласка, заповни всі поля челенджу');
        return;
    }

    const btn = document.getElementById('createBtn');
    btn.classList.add('loading');
    btn.textContent = '⏳ Створюю...';

    try {
        const response = await fetch(`${API_URL}/links`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                originalUrl,
                challengeType: currentChallengeType,
                challengeData
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Помилка створення');
        }

        showResult(data);
    } catch (error) {
        showError(error.message);
    } finally {
        btn.classList.remove('loading');
        btn.textContent = '🚀 Створити LinkLock';
    }
}

function collectChallengeData() {
    const question = document.getElementById('challengeQuestion')?.value.trim();

    if (!question) return null;

    switch (currentChallengeType) {
        case 'question':
        case 'math':
        case 'riddle': {
            const answer = document.getElementById('challengeAnswer')?.value.trim();
            if (!answer) return null;
            return { question, answer };
        }

        case 'choice': {
            const options = [];
            for (let i = 0; i < 4; i++) {
                const opt = document.getElementById(`option${i}`)?.value.trim();
                if (!opt) return null;
                options.push(opt);
            }
            const correctOption = parseInt(document.querySelector('input[name="correct"]:checked')?.value || '0');
            return { question, options, correctOption };
        }

        default:
            return null;
    }
}

function showResult(data) {
    const resultSection = document.getElementById('result');
    document.getElementById('shortUrl').value = data.unlockUrl;
    document.getElementById('statsUrl').value = `${window.location.origin}/stats.html?id=${data.id}`;

    resultSection.style.display = 'block';
    resultSection.scrollIntoView({ behavior: 'smooth' });
}

function showError(message) {
    const existing = document.querySelector('.error');
    if (existing) existing.remove();

    const error = document.createElement('div');
    error.className = 'error';
    error.textContent = `❌ ${message}`;

    const form = document.querySelector('.create-form');
    form.insertBefore(error, form.firstChild);

    setTimeout(() => error.remove(), 5000);
}
