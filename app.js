// --- НАСТРОЙКИ ---
const defaultSettings = {
    name: "Солдат",
    start: "2026-05-14",
    end: "2027-05-16",
    accent: "#5B8DEF",
    wallpaper: "",
    lastNotifiedDate: "",
    holidays: [
        { date: "2026-05-14", name: "Призыв" },
        { date: "2027-05-16", name: "ДЕМБЕЛЬ!" }
    ],
    phrases: [
        "Любовь стоит того, чтобы ждать! ❤️",
        "С каждым днем ты ближе к дому! 🏠",
        "Ты справляешься отлично, мы гордимся тобой! 💪",
        "Осталось совсем немного, держись! ✊",
        "Сердце ждет встречи! 💖",
        "Твоя служба — это подвиг. Спасибо тебе! 🎖️"
    ]
};

let settings = JSON.parse(localStorage.getItem('demobSettings')) || defaultSettings;

// --- ИНИЦИАЛИЗАЦИЯ ---
function init() {
    // Применяем тему
    document.documentElement.style.setProperty('--accent', settings.accent);
    if (settings.wallpaper) document.getElementById('bg-layer').style.backgroundImage = `url(${settings.wallpaper})`;
    
    // Заполняем формы
    document.getElementById('setName').value = settings.name;
    document.getElementById('setStart').value = settings.start;
    document.getElementById('setEnd').value = settings.end;
    document.getElementById('setAccent').value = settings.accent;
    document.getElementById('uiName').innerText = settings.name;
    
    buildTimerCards();
    renderHolidays();
    updateTimers();
    checkDailyNotification();
    
    setInterval(updateTimers, 1000);
}

// --- ЛОГИКА ТАБОВ ---
function switchTab(tabId, element) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.getElementById('tab-' + tabId).classList.add('active');
    element.classList.add('active');
}

// --- ТАЙМЕРЫ ---
function updateTimers() {
    const now = new Date().getTime();
    const start = new Date(settings.start).getTime();
    const end = new Date(settings.end).getTime();

    let total = end - start;
    let elapsed = now - start;
    let remaining = end - now;

    if (elapsed < 0) elapsed = 0;
    if (remaining < 0) remaining = 0;

    const progress = Math.min((elapsed / total) * 100, 100);

    // Главная
    document.getElementById('uiDays').innerText = Math.ceil(remaining / (1000 * 60 * 60 * 24));
    document.getElementById('uiProgress').style.width = progress + "%";
    document.getElementById('uiPercent').innerText = progress.toFixed(2) + "% пройдено";
    document.getElementById('uiHours').innerText = Math.floor(remaining / (1000 * 60 * 60));
    document.getElementById('uiMinutes').innerText = Math.floor(remaining / (1000 * 60));
    document.getElementById('uiSeconds').innerText = Math.floor(remaining / 1000);
    document.getElementById('uiWeeks').innerText = Math.floor(remaining / (1000 * 60 * 60 * 24 * 7));

    // Вкладка Таймеры
    updateGrid('remainingGrid', remaining);
    updateGrid('elapsedGrid', elapsed);
    updateGrid('totalGrid', total, true);
}

function updateGrid(gridId, timeMs, isTotal = false) {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    
    const sec = Math.floor(timeMs / 1000);
    const min = Math.floor(timeMs / (1000 * 60));
    const hrs = Math.floor(timeMs / (1000 * 60 * 60));
    const days = Math.floor(timeMs / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30.4375);

    const labels = isTotal ? 
        ['Секунд', 'Минут', 'Часов', 'Дней', 'Недель', 'Месяцев'] : 
        ['Секунд', 'Минут', 'Часов', 'Дней', 'Недель', 'Месяцев'];
        
    const values = [sec, min, hrs, days, weeks, months];

    if (grid.children.length === 0) {
        for (let i = 0; i < 6; i++) {
            grid.innerHTML += `<div class="stat-card"><div class="stat-value" id="${gridId}-${i}">0</div><div class="stat-label">${labels[i]}</div></div>`;
        }
    }
    
    for (let i = 0; i < 6; i++) {
        document.getElementById(`${gridId}-${i}`).innerText = values[i].toLocaleString('ru-RU');
    }
}

function buildTimerCards() {
    updateGrid('remainingGrid', 0);
    updateGrid('elapsedGrid', 0);
    updateGrid('totalGrid', 0, true);
}

// --- КАЛЕНДАРЬ (ПРАЗДНИКИ) ---
function addHoliday() {
    const date = document.getElementById('holidayDate').value;
    const name = document.getElementById('holidayName').value;
    if (!date || !name) return alert("Заполните дату и название!");

    settings.holidays.push({ date, name });
    settings.holidays.sort((a, b) => new Date(a.date) - new Date(b.date));
    saveData();
    
    document.getElementById('holidayName').value = '';
    renderHolidays();
}

function renderHolidays() {
    const list = document.getElementById('holidayList');
    list.innerHTML = '';
    settings.holidays.forEach((h, index) => {
        list.innerHTML += `
            <div class="holiday-item">
                <div class="holiday-info">
                    <b>${new Date(h.date).toLocaleDateString('ru-RU')}</b>
                    <span>${h.name}</span>
                </div>
                <button onclick="removeHoliday(${index})" style="width: auto; padding: 8px 12px; background: #f44336; font-size: 12px;">Удалить</button>
            </div>
        `;
    });
}

function removeHoliday(index) {
    settings.holidays.splice(index, 1);
    saveData();
    renderHolidays();
}

// --- НАСТРОЙКИ ---
function saveSettings() {
    settings.name = document.getElementById('setName').value;
    settings.start = document.getElementById('setStart').value;
    settings.end = document.getElementById('setEnd').value;
    settings.accent = document.getElementById('setAccent').value;
    
    const wpInput = document.getElementById('setWallpaper');
    if (wpInput.files && wpInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            settings.wallpaper = e.target.result;
            finishSave();
        };
        reader.readAsDataURL(wpInput.files[0]);
    } else {
        finishSave();
    }
}

function finishSave() {
    saveData();
    document.documentElement.style.setProperty('--accent', settings.accent);
    document.getElementById('uiName').innerText = settings.name;
    if (settings.wallpaper) document.getElementById('bg-layer').style.backgroundImage = `url(${settings.wallpaper})`;
    
    alert("Настройки сохранены!");
    switchTab('main', document.querySelector('.nav-item'));
}

function saveData() {
    localStorage.setItem('demobSettings', JSON.stringify(settings));
}

// --- РАСКРАСКА (CANVAS) ---
const canvas = document.getElementById('drawingCanvas');
const ctx = canvas.getContext('2d');
let isDrawing = false, lastX = 0, lastY = 0;

function resizeCanvas() {
    const container = canvas.parentElement;
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}
window.addEventListener('resize', resizeCanvas);

document.getElementById('imageLoader').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = document.getElementById('bgImage');
            img.src = event.target.result;
            resizeCanvas();
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        };
        reader.readAsDataURL(file);
    }
});

function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    let x, y;
    if (e.touches) {
        x = e.touches[0].clientX - rect.left;
        y = e.touches[0].clientY - rect.top;
    } else {
        x = e.clientX - rect.left;
        y = e.clientY - rect.top;
    }
    return { x, y };
}

function startDrawing(e) { e.preventDefault(); isDrawing = true; const pos = getPos(e); lastX = pos.x; lastY = pos.y; }
function draw(e) {
    if (!isDrawing) return;
    e.preventDefault();
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = document.getElementById('brushColor').value;
    ctx.lineWidth = document.getElementById('brushSize').value;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastX = pos.x;
    lastY = pos.y;
}
function stopDrawing() { isDrawing = false; }
function clearCanvas() { ctx.clearRect(0, 0, canvas.width, canvas.height); }

canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);
canvas.addEventListener('touchstart', startDrawing, {passive: false});
canvas.addEventListener('touchmove', draw, {passive: false});
canvas.addEventListener('touchend', stopDrawing);

// --- УВЕДОМЛЕНИЯ (МОТИВАЦИЯ) ---
function checkDailyNotification() {
    const today = new Date().toDateString();
    if (settings.lastNotifiedDate !== today) {
        // Выбираем случайную фразу
        const phrase = settings.phrases[Math.floor(Math.random() * settings.phrases.length)];
        
        // Показываем на главном экране
        document.getElementById('uiPhrase').innerText = phrase;
        
        // Пытаемся показать системное уведомление (работает если добавлено на экран Домой)
        if ("Notification" in window) {
            if (Notification.permission === "granted") {
                new Notification("Дембельский календарь", { body: phrase });
            } else if (Notification.permission !== "denied") {
                Notification.requestPermission().then(permission => {
                    if (permission === "granted") new Notification("Дембельский календарь", { body: phrase });
                });
            }
        }
        
        settings.lastNotifiedDate = today;
        saveData();
    } else {
        // Если уведомление уже было сегодня, просто ставим случайную фразу на главную
        document.getElementById('uiPhrase').innerText = settings.phrases[Math.floor(Math.random() * settings.phrases.length)];
    }
}

// Запуск при загрузке
window.onload = () => {
    init();
    setTimeout(resizeCanvas, 200);
};