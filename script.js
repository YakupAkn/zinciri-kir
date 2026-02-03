// --- AYARLAR VE SABİTLER ---
const languages = ['tr', 'en', 'ku', 'sa', 'pt', 'kr', 'jp', 'it', 'ir', 'in', 'fr', 'cn', 'de', 'es'];
const TARGET_DAYS = 28;
let dailyTasksData = null; // Görevleri tutacak değişken

const quotes = [
    "Şu an beynin seni kandırıyor. Bu sadece geçici bir kimyasal fırtına, birazdan dinecek.",
    "Biliyorum, şu an çok zor geliyor. Ama 5 dakika sonra 'iyi ki yapmadım' diyeceksin.",
    "Bu duygu bir misafir gibi; geldi, biraz oturacak ve gidecek. Kovmana gerek yok, sadece izle.",
    "Eski sen, bu tuzağa düşerdi. Ama sen artık o kişi değilsin. Değişimi şu an yaşıyorsun.",
    "Şu anki acı, karakterinin güçlenme sancısıdır. Gurur duy kendinle.",
    "Bir anlık sahte bir rahatlama için, yarın sabahki o müthiş özgüvenini satma.",
    "Derin bir nefes al... Burnundan girsin, karnını şişirsin. Bak, hala hayattasın ve kontrol sende.",
    "Zayıf değilsin. Sadece insansın ve şu an terbiye oluyorsun. Bu sürecin tadını çıkar.",
    "Yarın uyandığında 'başardım' demenin vereceği o büyük hazzı hayal et.",
    "Sadece şu anı atlat. Yarını düşünme. Sadece şu önündeki 10 dakikayı kazan."
];
let startDate = null;
let isCountDown = false;

document.addEventListener('DOMContentLoaded', () => {
    const savedLang = localStorage.getItem('zinciriKir_lang') || (navigator.language ? navigator.language.slice(0, 2) : 'tr') || 'tr';
    loadLanguage(savedLang);
    fetch('tasks.json')
        .then(response => response.json())
        .then(data => {
            dailyTasksData = data;
            if (localStorage.getItem('zinciriKir_startDate')) {
                updateDailyTask();
            }
        })
        .catch(err => console.error("Görevler yüklenemedi:", err));
    initTheme();
    if (localStorage.getItem('zinciriKir_startDate')) {
        renderCounter();
    }
});

function updateDailyTask() {
    if (!dailyTasksData || !localStorage.getItem('zinciriKir_startDate')) return;
    const startDate = parseInt(localStorage.getItem('zinciriKir_startDate'));
    const savedHabit = localStorage.getItem('zinciriKir_habit') || 'Genel';
    const now = new Date().getTime();
    const diffInMs = now - startDate;
    const dayIndex = Math.floor(diffInMs / (1000 * 60 * 60 * 24)) + 1;
    const taskCard = document.getElementById('dailyTaskCard');
    const taskText = document.getElementById('dailyTaskText');
    if (!taskCard || !taskText) return;
    if (dayIndex > 28) {
        taskCard.classList.add('hidden');
        return;
    }
    let task = "Bugün serbest gün.";
    if (dailyTasksData[savedHabit] && dailyTasksData[savedHabit][dayIndex]) {
        task = dailyTasksData[savedHabit][dayIndex];
    } 
    else if (dailyTasksData["Genel"] && dailyTasksData["Genel"][dayIndex]) {
        task = dailyTasksData["Genel"][dayIndex];
    }
    taskCard.classList.remove('hidden');
    taskText.innerHTML = `<span class="text-indigo-600 font-bold mr-1">${dayIndex}. Gün:</span> ${task}`;
}

function applyTheme(theme) {
    const htmlEl = document.documentElement;
    const checkbox = document.getElementById('themeToggle');

    if (theme === 'dark') {
        htmlEl.classList.add('dark');
        if (checkbox) checkbox.checked = true;
        localStorage.setItem('zinciriKir_theme', 'dark');
    } else {
        htmlEl.classList.remove('dark');
        if (checkbox) checkbox.checked = false;
        localStorage.setItem('zinciriKir_theme', 'light');
    }
}

function toggleTheme(checkbox) {
    applyTheme(checkbox && checkbox.checked ? 'dark' : 'light');
}

function initTheme() {
    const saved = localStorage.getItem('zinciriKir_theme');
    if (saved) {
        applyTheme(saved);
    } else {
        // prefer user's OS preference if available
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyTheme(prefersDark ? 'dark' : 'light');
    }
}

// LANG: load and persist selection, also support settings select id
async function loadLanguage(langCode) {
    try {
        const response = await fetch(`./lang/${langCode}.json`);
        if (!response.ok) {
            console.warn(`Dil dosyası bulunamadı: ${langCode}`);
            return;
        }
        const translations = await response.json();
        window.translations = translations;
        // persist choice
        localStorage.setItem('zinciriKir_lang', langCode);
        // update selects if present
        const settingsSelect = document.getElementById('settingsLangSelect');
        if (settingsSelect) settingsSelect.value = langCode;
        const otherSelect = document.getElementById('languageSelect');
        if (otherSelect) otherSelect.value = langCode;

        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[key]) {
                element.innerText = translations[key];
            }
        });
        document.querySelectorAll('[data-i18n-title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            if (translations[key]) element.title = translations[key];
        });

        // Update static attributes like download button title
        const downloadBtn = document.getElementById('downloadBtn');
        if (downloadBtn && translations['download_button_title']) downloadBtn.title = translations['download_button_title'];

    } catch (error) {
        console.error("Dil yükleme hatası:", error);
    }
}

function verileriKaydet() {
    const radioBtn = document.querySelector('input[name="bagimlilik"]:checked');
    if (!radioBtn) {
        alert((window.translations && window.translations['alert_select_reason']) || "Lütfen bir neden seçin.");
        return;
    }
    const habitBtn = document.querySelector('input[name="aliskanlik"]:checked');
    const selectedHabit = habitBtn ? habitBtn.value : "Genel"; // Varsayılan değer
    const timeInput = document.getElementById('startTime').value;
    let finalStartDate;
    if (timeInput) {
        finalStartDate = new Date(timeInput).getTime();
    } else {
        finalStartDate = new Date().getTime();
    }
    if (finalStartDate > new Date().getTime()) {
        alert("Gelecekte bir başlangıç tarihi seçemezsiniz!");
        return;
    }
    const izinDurumu = document.getElementById('izinCheckbox').checked;
    const selectedAddiction = radioBtn.value;
    localStorage.setItem('zinciriKir_anonimIzin', izinDurumu);
    localStorage.setItem('zinciriKir_startDate', finalStartDate); // Artık seçilen zamanı kaydediyor
    localStorage.setItem('zinciriKir_addiction', selectedAddiction);
    localStorage.setItem('zinciriKir_habit', selectedHabit);
    startDate = finalStartDate; 
    renderCounter();
}

let updateInterval = null;
function renderCounter() {
    const savedDate = localStorage.getItem('zinciriKir_startDate');
    if (!savedDate) return;
    const setupCard = document.getElementById('setupCard');
    const counterScreen = document.getElementById('counterScreen');
    if (setupCard) setupCard.classList.add('hidden');
    if (counterScreen) counterScreen.classList.remove('hidden');
    if (updateInterval) clearInterval(updateInterval);
    updateDisplay();
    updateInterval = setInterval(updateDisplay, 1000);
}


function updateDisplay() {
    const now = new Date().getTime();
    const startStr = localStorage.getItem('zinciriKir_startDate');
    if (!startStr) return;
    const start = parseInt(startStr);
    const diffInMs = now - start;
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const mainCounter = document.getElementById('mainCounter');
    const counterLabel = document.getElementById('counterLabel');
    const title = document.getElementById('activeAddictionTitle');
    const t = window.translations || {};
    if (title) {
        title.innerText = localStorage.getItem('zinciriKir_addiction') || t['activeAddictionTitle'] || 'Bağımlılık';
    }
    if (mainCounter) {
        if (isCountDown) {
            const remaining = TARGET_DAYS - diffInDays;
            mainCounter.innerText = remaining > 0 ? remaining : 0;
            if (counterLabel) counterLabel.innerText = t['counter_remaining'] || 'HEDEFE KALAN';
        } else {
            mainCounter.innerText = diffInDays;
            if (counterLabel) counterLabel.innerText = t['counter_days'] || 'GÜN OLDU';
        }
    }
    updateProgressCircle(diffInDays);
    if (diffInDays >= TARGET_DAYS) {
        if (updateInterval) clearInterval(updateInterval);
        showCelebration();
    }
}

function updateProgressCircle(currentDay) {
    const circle = document.querySelector('.progress-ring__circle');
    if (!circle) return;
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    let percent = (currentDay / TARGET_DAYS) * 100;
    if (percent > 100) percent = 100;
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}
function toggleCounterMode() {
    isCountDown = !isCountDown;
    updateDisplay();
}
function toggleModal(modalID) {
    const modal = document.getElementById(modalID);
    if (modal) modal.classList.toggle('hidden');
}
let breathingInterval;
function acilDurum() {
    const modal = document.getElementById('panicModal');
    const instruction = document.getElementById('panicInstruction');
    const quoteElement = document.getElementById('panicQuote');
    quoteElement.innerText = quotes[Math.floor(Math.random() * quotes.length)];
    const struggles = JSON.parse(localStorage.getItem('zinciriKir_struggles') || '[]');
    const todayStr = new Date().toDateString();
    if (!struggles.includes(todayStr)) {
        struggles.push(todayStr);
        localStorage.setItem('zinciriKir_struggles', JSON.stringify(struggles));
    }
    modal.classList.remove('hidden');
    const startBreathing = () => {
        instruction.innerText = (window.translations && window.translations['breath_in']) || "NEFES AL";
        instruction.style.transform = "scale(1.2)";
        if (navigator.vibrate) {
            navigator.vibrate([100, 200, 100, 200, 100]);
        }
        setTimeout(() => {
            if (!modal.classList.contains('hidden')) {
                instruction.innerText = (window.translations && window.translations['breath_out']) || "NEFES VER";
                instruction.style.transform = "scale(1.0)";
                if (navigator.vibrate) {
                    navigator.vibrate(1000);
                }
            }
        }, 4000);
    };
    startBreathing();
    breathingInterval = setInterval(startBreathing, 8000);
}
function sakinlestim() {
    const modal = document.getElementById('panicModal');
    modal.classList.add('hidden');
    clearInterval(breathingInterval);
    if (navigator.vibrate) navigator.vibrate(0);
}

function pesEt() {
    const t = window.translations || {};
    const confirmMsg = t['confirm_giveup'] || "Gerçekten pes mi ediyorsun? Tüm emeklerin silinecek.";
    if (confirm(confirmMsg)) {
        const start = parseInt(localStorage.getItem('zinciriKir_startDate'));
        const daysLost = Math.floor((new Date().getTime() - start) / (1000 * 60 * 60 * 24)) || 0;
        const shameTitle = t['shame_title'] || 'ELVEDA.';
        const shameSub = t['shame_sub'] || 'Az önce her şeyi yıktın.';
        const shameScroll = t['shame_scroll_hint'] || 'Aşağı kaydır ve neyi mahvettiğini gör';
        const shameSectionTitle = t['shame_section_title'] || 'Çöpe Giden Emek';
        const shameNothing = t['shame_nothing'] || 'Koca Bir Hiç.';
        const shameTextTemplate = t['shame_utt_text'] || 'Tam {days} gündür verdiğin o onurlu mücadeleyi, sadece birkaç dakikalık bir zayıflığa kurban ettin.';
        const shameText = shameTextTemplate.replace('{days}', daysLost);
        const shameRestart = t['shame_restart_button'] || 'UTANÇLA YENİDEN BAŞLA';
        const shameDeletedNote = t['shame_deleted_note'] || 'Veriler kalıcı olarak silindi.';
        const shameOverlay = document.createElement('div');
        shameOverlay.id = 'shameOverlay';
        shameOverlay.className = 'fixed inset-0 z-[100] bg-black overflow-y-auto snap-y snap-mandatory scroll-smooth';
        shameOverlay.innerHTML = `
            <section class="h-screen w-full snap-start flex flex-col items-center justify-center p-8 bg-black text-center relative overflow-hidden">
            <div class="absolute inset-0 bg-red-900/20 animate-pulse"></div>
            <h1 class="text-7xl font-black text-red-600 mb-4 z-10">${shameTitle}</h1>
            <p class="text-gray-400 text-xl z-10">${shameSub}</p>
            <div class="mt-20 animate-bounce text-gray-600 z-10">
                <p class="text-sm uppercase tracking-widest">${shameScroll}</p>
                <svg class="w-6 h-6 mx-auto mt-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 14l-7 7-7-7m14-8l-7 7-7-7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </div>
            </section>
            <section class="h-screen w-full snap-start flex flex-col items-center justify-center p-8 bg-neutral-900 text-center relative">
            <h2 class="text-gray-500 text-2xl mb-8 uppercase tracking-widest">${shameSectionTitle}</h2>
            <div class="text-[12rem] font-black text-white leading-none mb-4">${daysLost}</div>
            <p class="text-red-500 text-3xl font-bold italic uppercase">${shameNothing}</p>
            <p class="text-gray-400 mt-6 max-w-xs leading-relaxed">
                ${shameText}
            </p>
            </section>
            <section class="h-screen w-full snap-start flex flex-col items-center justify-center p-8 bg-red-950 text-center relative">
            <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
            <h2 class="text-4xl font-bold text-white mb-12">Yine başladığın o karanlık noktadasın.</h2>
            <div class="space-y-6 w-full max-w-xs">
                <p class="text-red-200 text-lg mb-8 italic text-left border-l-4 border-red-500 pl-4">
                "En büyük zafer hiç düşmemek değil, her düştüğünde kalkabilmektir." derler... Ama bu kaçıncı düşüşün?
                </p>
                <button onclick="sifirlaVeYenile()" class="w-full bg-white text-black font-black py-5 rounded-full text-xl hover:bg-red-100 transition shadow-[0_0_30px_rgba(255,255,255,0.3)] active:scale-95">
                ${shameRestart}
                </button>
                <p class="text-red-400/50 text-xs uppercase tracking-tighter">${shameDeletedNote}</p>
            </div>
            </section>
        `;
        document.body.appendChild(shameOverlay);
        document.body.style.overflow = 'hidden';
        if (navigator.vibrate) {
            navigator.vibrate([500, 200, 500, 200, 1000]);
        }
    }
}

function sifirlaVeYenile() {
    localStorage.removeItem('zinciriKir_startDate');
    localStorage.removeItem('zinciriKir_addiction');
    localStorage.removeItem('zinciriKir_gonderildi');
    location.reload();
}
// Uygulamayı geliştirmek için kullanabiliceğim tuş kombinasyonu
document.addEventListener('keydown', (e) => {
    // Ctrl + Shift + Y kombinasyonu
    if (e.ctrlKey && e.shiftKey && e.code === 'KeyY') {
        e.preventDefault();
        console.warn("Geliştirici mod: Tüm veriler siliniyor...");
        localStorage.removeItem('zinciriKir_startDate');
        localStorage.removeItem('zinciriKir_addiction');
        localStorage.removeItem('zinciriKir_gonderildi');
        alert((window.translations && window.translations['alert_dev_reset']) || "Sistem Sıfırlandı (Dev Mode)");
        location.reload();
    }
});
let deferredPrompt;
const downloadBtn = document.getElementById('downloadBtn');
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (downloadBtn) downloadBtn.style.display = 'block';
});

async function handleDownload() {
    if (!deferredPrompt) {
        console.log("Uygulama zaten yüklü veya tarayıcı desteklemiyor.");
        return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`Kullanıcı tercihi: ${outcome}`);
    deferredPrompt = null;
    if (outcome === 'accepted') {
        if (downloadBtn) downloadBtn.style.display = 'none';
    }
}

window.addEventListener('DOMContentLoaded', () => {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
        if (downloadBtn) downloadBtn.style.display = 'none';
    }
});

window.addEventListener('appinstalled', () => {
    console.log('Uygulama başarıyla yüklendi!');
    deferredPrompt = null;
    if (downloadBtn) downloadBtn.style.display = 'none';
});

document.addEventListener('DOMContentLoaded', () => {
    const translationBtn = document.getElementById('translationBtn');
    if (!translationBtn) return;
    translationBtn.addEventListener('click', (e) => {
        const repo = translationBtn.getAttribute('data-github') || '';
        if (!repo || repo.trim() === '') {
            e.preventDefault();
            return;
        }
    });
});
function showOfflineToast() {
    const toast = document.getElementById('offlineToast');
    if (!toast) return;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link) {
        const href = link.getAttribute('href');
        if (href && (href.startsWith('http') || href.startsWith('https'))) {
            if (!navigator.onLine) {
                e.preventDefault();
                showOfflineToast();
            }
        }
    }
});

window.addEventListener('offline', showOfflineToast);

function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    const modal = document.getElementById('calendarModal');
    if (!grid || !modal) return;
    modal.classList.remove('hidden');
    grid.innerHTML = '';
    const startDateMs = parseInt(localStorage.getItem('zinciriKir_startDate'));
    if (!startDateMs) {
        grid.innerHTML = '<p class="col-span-7 text-center text-gray-500">Henüz bir yolculuk başlamadı.</p>';
        return;
    }const habitBadge = document.getElementById('targetHabitName');
    const habitIcon = document.getElementById('targetHabitIcon');
    const savedHabit = localStorage.getItem('zinciriKir_habit') || 'Yenilenme';
    const habitIcons = {
        'Kitap': '📚',
        'Spor': '💪',
        'Yürüyüş': '🚶‍♂️',
        'Genel': '🌱',
        'Yenilenme': '✨'
    };
    if(habitBadge && habitIcon) {
        habitBadge.textContent = "HEDEF: " + savedHabit.toUpperCase();
        habitIcon.textContent = habitIcons[savedHabit] || '🌱';
    }
    const startDate = new Date(startDateMs);
    const struggles = JSON.parse(localStorage.getItem('zinciriKir_struggles') || '[]');
    const now = new Date();
    const diffInMs = now - startDate;
    const currentDayIndex = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    for (let i = 0; i < TARGET_DAYS; i++) {
        const dayDate = new Date(startDateMs + (i * 24 * 60 * 60 * 1000));
        const dayDateStr = dayDate.toDateString();
        const isPast = i < currentDayIndex;
        const isToday = i === currentDayIndex;
        let cellClass = "aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-bold transition-all border-2 ";
        let content = `<span class="text-xs opacity-50">G${i + 1}</span>`;
        if (i === 0) {
            cellClass += "bg-indigo-100 border-indigo-200 text-indigo-700";
            content = "🏁";
        }
        else if (i === TARGET_DAYS - 1) {
            if (isPast || isToday) {
                cellClass += "bg-gradient-to-br from-yellow-100 to-orange-100 border-orange-300 text-orange-600 shadow-md";
                content = "🏆";
            } else {
                cellClass += "bg-gray-50 border-gray-100 text-gray-300";
                content = "🏁";
            }
        }
        else if (struggles.includes(dayDateStr)) {
            cellClass += "bg-yellow-100 border-yellow-300 text-yellow-700 shadow-sm";
            content = "⚠️";
        }
        else if (isPast) {
            cellClass += "bg-green-100 border-green-300 text-green-700 shadow-sm";
            content = "✓";
        }
        else if (isToday) {
            cellClass += "bg-blue-600 border-blue-600 text-white shadow-lg scale-110 ring-2 ring-blue-200";
            content = i + 1;
        }
        else {
            cellClass += "bg-gray-50 border-gray-100 text-gray-300";
            content = i + 1;
        }
        const cell = document.createElement('div');
        cell.className = cellClass;
        cell.innerHTML = content;
        grid.appendChild(cell);
    }
}

async function showCelebration() {
    const highestId = window.setTimeout(() => {
        for (let i = highestId; i >= 0; i--) window.clearInterval(i);
    }, 0);
    const startDateMs = parseInt(localStorage.getItem('zinciriKir_startDate'));
    const struggles = JSON.parse(localStorage.getItem('zinciriKir_struggles') || '[]');
    const addiction = localStorage.getItem('zinciriKir_addiction') || 'Bağımlılık';
    const preConsent = localStorage.getItem('zinciriKir_anonimIzin') === 'true';
    const startDate = new Date(startDateMs).toLocaleDateString('tr-TR');
    const struggleCount = struggles.length;
    let statusMessageHTML = '';
    if (preConsent) {
        statusMessageHTML = `
            <div id="globalStatus" class="bg-gray-800/80 p-6 rounded-3xl border border-gray-700 mb-6 w-full animate-pulse">
                <p class="text-yellow-400 font-bold text-lg">⏳ Küresel zafer işleniyor...</p>
                <p class="text-gray-400 text-xs mt-2">Başlangıçta verdiğin söz üzerine isimsiz olarak kaydediliyorsun.</p>
            </div>
        `;
    } else {
        statusMessageHTML = `
            <div class="bg-gray-800/80 p-6 rounded-3xl border border-gray-700 mb-6 w-full">
                <p class="text-gray-300 font-medium">Bu zafer senin kişisel sırrın.</p>
                <p class="text-gray-500 text-xs mt-2">Gizlilik tercihine saygı duyuldu.</p>
            </div>
        `;
    }
    const wrapHTML = `
    <div id="wrappedOverlay" class="fixed inset-0 z-[100] bg-black text-white overflow-y-auto snap-y snap-mandatory scroll-smooth font-sans">
        <section onclick="scrollToNext(1)" class="snap-section h-screen w-full flex flex-col items-center justify-center p-6 text-center bg-indigo-900 cursor-pointer">
            <h1 class="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-yellow-500 mb-4 uppercase">Başardın!</h1>
            <p class="text-xl text-indigo-200">28 Günlük Yolculuğun Özeti</p>
            <p class="mt-20 text-xs opacity-40 animate-bounce uppercase tracking-widest">Devam etmek için dokun</p>
        </section>
        <section id="scene-1" onclick="scrollToNext(2)" class="snap-section h-screen w-full flex flex-col items-center justify-center p-6 text-center bg-gray-900 cursor-pointer">
            <h2 class="text-2xl font-bold mb-8 text-blue-400">${addiction} Maceran Bitti.</h2>
            <div class="grid grid-cols-1 gap-6 w-full max-w-sm">
                <div class="bg-gray-800 p-8 rounded-3xl border border-gray-700">
                    <div class="text-6xl font-black text-white mb-2">${struggleCount}</div>
                    <div class="text-gray-400 text-sm uppercase">Kez "Yapamıyorum" Dedin</div>
                </div>
                <div class="bg-gray-800 p-6 rounded-3xl border border-gray-700">
                    <div class="text-xl font-bold text-green-400 mb-1">${startDate}</div>
                    <div class="text-gray-400 text-xs uppercase tracking-tighter">Sözünü Tuttuğun O Gün</div>
                </div>
            </div>
        </section>
        <section id="scene-2" class="snap-section h-screen w-full flex flex-col items-center justify-center p-6 text-center bg-black">
            <div class="z-10 w-full max-w-md flex flex-col items-center">
                <h2 class="text-4xl font-bold text-white mb-6">İzini Bırak</h2> 
                ${statusMessageHTML}
                <button onclick="sifirlaVeYenile()" class="w-full bg-indigo-600 text-white font-black py-4 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.5)] active:scale-95 transition-transform hover:bg-indigo-500">
                    YENİ BİR BAŞLANGIÇ YAP
                </button>
            </div>
        </section>
    </div>
    `;

    document.body.insertAdjacentHTML('beforeend', wrapHTML);
    document.body.style.overflow = 'hidden';
    if (preConsent && !localStorage.getItem('zinciriKir_gonderildi')) {
        const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxMvkCcUsmhyWqo-o5FYPuPZuPdEPInjD9FubThBGTj0d0CpXx_bDioWvg1aytcAcsJ/exec";
        try {
            const response = await fetch(GOOGLE_SCRIPT_URL + "?action=up");
            const data = await response.json();
            const statusEl = document.getElementById('globalStatus');
            if (statusEl) {
                statusEl.classList.remove('animate-pulse');
                statusEl.innerHTML = `
                    <div class="text-5xl font-black text-green-500 mb-2">${data.count}</div>
                    <p class="text-white font-bold uppercase tracking-widest text-xs">KİŞİ ZİNCİRİ KIRDI</p>
                    <p class="text-green-200/50 text-[10px] mt-2">Sen de artık onlardan birisin.</p>
                `;
                localStorage.setItem('zinciriKir_gonderildi', 'true');
            }
        } catch (error) {
            console.error("API Hatası:", error);
            const statusEl = document.getElementById('globalStatus');
            if (statusEl) {
                statusEl.classList.remove('animate-pulse');
                statusEl.innerHTML = `<p class="text-red-400 text-sm">Bağlantı hatası oluştu, ancak kalbimizde şampiyonsun.</p>`;
            }
        }
    }
}

function scrollToNext(sceneIndex) {
    const overlay = document.getElementById('wrappedOverlay');
    const sections = overlay.querySelectorAll('section');
    if (sections[sceneIndex]) {
        sections[sceneIndex].scrollIntoView({ behavior: 'smooth' });
    }
}


// veri yedekleme ve geri yükleme
function verileriYedekle() {
    const data = {
        startDate: localStorage.getItem('zinciriKir_startDate'),
        addiction: localStorage.getItem('zinciriKir_addiction'),
        struggles: localStorage.getItem('zinciriKir_struggles'),
        theme: localStorage.getItem('zinciriKir_theme'),
        lang: localStorage.getItem('zinciriKir_lang'),
        anonimIzin: localStorage.getItem('zinciriKir_anonimIzin') // İzni de yedekle
    };
    if (!data.startDate) {
        alert("Henüz yedeklenecek bir veri yok.");
        return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "zinciri_kir_yedek_" + new Date().toISOString().slice(0, 10) + ".json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
}
function yedegiYukle(input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const data = JSON.parse(e.target.result);
            if (data.startDate) localStorage.setItem('zinciriKir_startDate', data.startDate);
            if (data.addiction) localStorage.setItem('zinciriKir_addiction', data.addiction);
            if (data.struggles) localStorage.setItem('zinciriKir_struggles', data.struggles);
            if (data.theme) localStorage.setItem('zinciriKir_theme', data.theme);
            if (data.lang) localStorage.setItem('zinciriKir_lang', data.lang);
            if (data.anonimIzin) localStorage.setItem('zinciriKir_anonimIzin', data.anonimIzin);
            alert("Yedek başarıyla yüklendi! Sayfa yenileniyor...");
            location.reload();
        } catch (err) {
            alert("Hatalı veya bozuk yedek dosyası.");
            console.error(err);
        }
    };
    reader.readAsText(file);
}
function togglePrivacy() {
    const title = document.getElementById('activeAddictionTitle');
    title.classList.toggle('blur-md');
    title.classList.toggle('select-none');
}