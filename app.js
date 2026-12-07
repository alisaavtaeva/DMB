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

// Состояния для интерактива
let progressViewIndex = 0; // 0: linear, 1: circular, 2: heart
let timerUnitIndex = 0;    // 0: days, 1: weeks, 2: months, 3: hours, 4: mins, 5: secs
const timerUnits = [
    { label: "дней осталось", divisor: 1000 * 60 * 60 * 24 },
    { label: "недель осталось", divisor: 1000 * 60 * 60 * 24 * 7 },
    { label: "месяцев осталось", divisor: 1000 * 60 * 60 * 24 * 30.4375 },
    { label: "часов осталось", divisor: 1000 * 60 * 60 },
    { label: "минут осталось", divisor: 1000 * 60 },
    { label: "секунд осталось", divisor: 1000 }
];

// Календарь
let currentCalendarDate = new Date(); 

// --- ИНИЦИАЛИЗАЦИЯ ---
function init() {
    document.documentElement.style.setProperty('--accent', settings.accent);
    if (settings.wallpaper) document.getElementById('bg-layer').style.backgroundImage = `url(${settings.wallpaper})`;
    
    document.getElementById('setName').value = settings.name;
    document.getElementById('setStart').value = settings.start;
    document.getElementById('setEnd').value = settings.end;
    document.getElementById('setAccent').value = settings.accent;
    document.getElementById('uiName').innerText = settings.name;
    
    // Устанавливаем текущий месяц календаря на сегодня (или на дату призыва, если сегодня раньше)
    const now = new Date();
    const start = new Date(settings.start);
    if (now < start) currentCalendarDate = start;

    updateAll();
    renderCalendar();
    checkDailyNotification();
    
    setInterval(updateAll, 1000);
}

// --- НАВИГАЦИЯ ---
function switchTab(tabId, element) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.getElementById('tab-' + tabId).classList.add('active');
    element.classList.add('active');
    if(tabId === 'calendar') renderCalendar();
}

// --- ИНТЕРАКТИВНЫЙ ТАЙМЕР ---
function cycleTimerUnit() {
    timerUnitIndex = (timerUnitIndex + 1) % timerUnits.length;
    updateAll(); // Мгновенное обновление
    // Анимация пульсации
    const box = document.querySelector('.timer-value');
    box.style.animation = 'none';
    box.offsetHeight; /* trigger reflow */
    box.style.animation = 'pop 0.3s';
}

// --- ИНТЕРАКТИВНЫЙ ПРОГРЕСС ---
function cycleProgressView() {
    document.querySelectorAll('.progress-view').forEach(el => el.classList.remove('active'));
    progressViewIndex = (progressViewIndex + 1) % 3;
    
    if (progressViewIndex === 0) document.getElementById('view-linear').classList.add('active');
    if (progressViewIndex === 1) document.getElementById('view-circular').classList.add('active');
    if (progressViewIndex === 2) document.getElementById('view-heart').classList.add('active');
    
    updateAll(); // Мгновенный пересчет для нового вида
}

// --- ОБНОВЛЕНИЕ ВРЕМЕНИ ---
function updateAll() {
    const now = new Date().getTime();
    const start = new Date(settings.start).getTime();
    const end = new Date(settings.end).getTime();

    let total = end - start;
    let elapsed = now - start;
    let remaining = end - now;

    if (elapsed < 0) elapsed = 0;
    if (remaining < 0) remaining = 0;

    let progress = Math.min((elapsed / total) * 100, 100);
    if (isNaN(progress)) progress = 0;

    // 1. Обновление большого таймера
    const unit = timerUnits[timerUnitIndex];
    const val = Math.floor(remaining / unit.divisor);
    document.getElementById('uiTimerValue').innerText = val.toLocaleString('ru-RU');
    document.getElementById('uiTimerLabel').innerText = unit.label;

    // 2. Обновление линейного
    document.getElementById('uiProgressBar').style.width = progress + "%";
    document.getElementById('uiPercentText').innerText = progress.toFixed(1) + "%";

    // 3. Обновление кругового
    document.getElementById('uiCircularText').innerText = progress.toFixed(1) + "%";
    // Используем conic-gradient для заливки
    document.getElementById('uiCircularFill').style.background = 
        `conic-gradient(var(--accent) ${progress}%, transparent ${progress}%)`;

    // 4. Обновление сердечка
    document.getElementById('uiHeartFill').style.strokeDashoffset = 100 - progress;
    document.getElementById('uiHeartText').innerText = progress.toFixed(1) + "%";
}

// --- КАЛЕНДАРЬ ---
function changeMonth(direction) {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction);
    renderCalendar();
}

function renderCalendar() {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    const monthNames = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
    document.getElementById('calendarMonthYear').innerText = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    
    // В JS 0 - это Вс, 1 - Пн. Нам надо сдвинуть, чтобы Пн был 0
    let startDayOfWeek = firstDay.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6; 

    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';

    // Пустые клетки перед началом месяца
    for (let i = 0; i < startDayOfWeek; i++) {
        grid.innerHTML += `<div class="calendar-day empty"></div>`;
    }

    const startMs = new Date(settings.start).setHours(0,0,0,0);
    const endMs = new Date(settings.end).setHours(0,0,0,0);
    const todayMs = new Date().setHours(0,0,0,0);

    // Дни месяца
    for (let d = 1; d <= daysInMonth; d++) {
        const thisDate = new Date(year, month, d);
        const thisMs = thisDate.getTime();
        
        // Форматируем дату для сравнения с праздниками (YYYY-MM-DD)
        const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
        
        const holiday = settings.holidays.find(h => h.date === dateStr);
        
        let classes = 'calendar-day';
        if (thisMs === todayMs) classes += ' is-today';
        if (holiday) classes += ' has-event';
        if (thisMs < startMs || thisMs > endMs) classes += ' out-of-service';

        grid.innerHTML += `<div class="${classes}" title="${holiday ? holiday.name : ''}">${d}</div>`;
    }
}

// --- ДОБАВЛЕНИЕ ПРАЗДНИКА ---
function addHoliday() {
    const date = document.getElementById('holidayDate').value;
    const name = document.getElementById('holidayName').value;
    if (!date || !name) return alert("Заполните дату и название!");

    settings.holidays.push({ date, name });
    settings.holidays.sort((a, b) => new Date(a.date) - new Date(b.date));
    saveData();
    
    document.getElementById('holidayName').value = '';
    renderCalendar(); // Перерисовываем, чтобы появилось выделение
    alert("Событие добавлено в календарь!");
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
    
    updateAll();
    renderCalendar();
    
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

// --- УВЕДОМЛЕНИЯ ---
function checkDailyNotification() {
    const today = new Date().toDateString();
    if (settings.lastNotifiedDate !== today) {
        const phrase = settings.phrases[Math.floor(Math.random() * settings.phrases.length)];
        document.getElementById('uiPhrase').innerText = phrase;
        
        if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Дембельский календарь", { body: phrase });
        } else if ("Notification" in window && Notification.permission !== "denied") {
            Notification.requestPermission().then(permission => {
                if (permission === "granted") new Notification("Дембельский календарь", { body: phrase });
            });
        }
        settings.lastNotifiedDate = today;
        saveData();
    } else {
        document.getElementById('uiPhrase').innerText = settings.phrases[Math.floor(Math.random() * settings.phrases.length)];
    }
}

// Запуск
window.onload = () => {
    init();
    setTimeout(resizeCanvas, 200);
};
