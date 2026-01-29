// --- AYARLAR VE SABİTLER ---
const languages = ['tr', 'en', 'ku', 'sa', 'pt', 'kr', 'jp', 'it', 'ir', 'in', 'fr', 'cn', 'de', 'es'];
const TARGET_DAYS = 28; // Hedef (Çemberin tamamı)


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
    loadLanguage('tr'); 
    if (localStorage.getItem('zinciriKir_startDate')) {
        renderCounter();
    }
});

async function loadLanguage(langCode) {
    try {
        const response = await fetch(`./lang/${langCode}.json`);
        if (!response.ok) {
            console.warn(`Dil dosyası bulunamadı: ${langCode}`);
            return;
        }
        const translations = await response.json();
        window.translations = translations;
        const selectBox = document.getElementById('languageSelect');
        if (selectBox) selectBox.value = langCode;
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
    const izinDurumu = document.getElementById('izinCheckbox').checked;
    localStorage.setItem('zinciriKir_anonimIzin', izinDurumu);
    const selectedAddiction = radioBtn.value;
    startDate = new Date().getTime();
    localStorage.setItem('zinciriKir_startDate', startDate);
    localStorage.setItem('zinciriKir_addiction', selectedAddiction);
    renderCounter();
}

function renderCounter() {
    const savedDate = localStorage.getItem('zinciriKir_startDate');
    if (!savedDate) return;
    const setupCard = document.getElementById('setupCard');
    const counterScreen = document.getElementById('counterScreen');
    if (setupCard) setupCard.classList.add('hidden');
    if (counterScreen) counterScreen.classList.remove('hidden');
    updateDisplay();
    setInterval(updateDisplay, 1000); 
}

function updateDisplay() {
    const now = new Date().getTime();
    const start = parseInt(localStorage.getItem('zinciriKir_startDate'));
    const diffInMs = now - start;
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const mainCounter = document.getElementById('mainCounter');
    const counterLabel = document.getElementById('counterLabel');
    const title = document.getElementById('activeAddictionTitle');
        if (title) title.innerText = localStorage.getItem('zinciriKir_addiction') || (window.translations && window.translations['activeAddictionTitle']) || 'Bağımlılık';
    if (isCountDown) {
        const remaining = TARGET_DAYS - diffInDays;
        mainCounter.innerText = remaining > 0 ? remaining : 0;
        if (counterLabel) counterLabel.innerText = (window.translations && window.translations['counter_remaining']) || 'HEDEFE KALAN';
    } else {
        mainCounter.innerText = diffInDays;
        if (counterLabel) counterLabel.innerText = (window.translations && window.translations['counter_days']) || 'GÜN OLDU';
    }
    updateProgressCircle(diffInDays);
    if (diffInDays >= TARGET_DAYS) {
        showCelebration();
        basariyiKureselKaydet();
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


function showCelebration() {
    const mainScreen = document.getElementById('counterScreen');
    if (!mainScreen) return;

    mainScreen.innerHTML = `
        <div class="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 animate-fade-in">
            <div class="text-6xl mb-6">🏆</div>
            <h1 class="text-4xl font-black text-white mb-4 tracking-tight">ZİNCİRİ KIRMADIN!</h1>
            <p class="text-indigo-200 text-lg mb-8 leading-relaxed">
                Tam 28 gün boyunca iradene sahip çıktın. <br> Artık daha güçlü birisin.
            </p>
            <div class="flex flex-col gap-4 w-full max-w-xs">
                <button onclick="handleDownload()" class="bg-indigo-500 text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-indigo-400 transition">
                    Başarı Sertifikasını İndir
                </button>
                <button onclick="sifirlaVeYenile()" class="bg-white/10 text-white py-3 rounded-2xl hover:bg-white/20 transition text-sm">
                    Yeni Bir Hedef Başlat
                </button>
            </div>
        </div>
    `;

}

function baslangicKaydet() {
    const izinVerildi = document.getElementById('izinCheckbox').checked;
    localStorage.setItem('zinciriKir_anonimIzin', izinVerildi);
}

async function basariyiKureselKaydet() {
    if (localStorage.getItem('zinciriKir_gonderildi')) return;
    const izinDurumu = localStorage.getItem('zinciriKir_anonimIzin') === 'true';
    const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxMvkCcUsmhyWqo-o5FYPuPZuPdEPInjD9FubThBGTj0d0CpXx_bDioWvg1aytcAcsJ/exec"; 
    if (izinDurumu && navigator.onLine) {
        try {
            const response = await fetch(GOOGLE_SCRIPT_URL + "?action=up");
            const data = await response.json();
            console.log("+1 olarak kaydedildi.");
            console.log("Toplam Başaran Sayısı: " + data.count);
            localStorage.setItem('zinciriKir_gonderildi', 'true');
        } catch (error) {
            console.error("Bağlantı hatası:", error);
        }
    }
}

function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    const modal = document.getElementById('calendarModal');
    if (!grid || !modal) return;

    modal.classList.remove('hidden');
    grid.innerHTML = ''; // Temizle

    const startDateMs = parseInt(localStorage.getItem('zinciriKir_startDate'));
    if (!startDateMs) {
        grid.innerHTML = '<p class="col-span-7 text-center text-gray-500">Henüz bir yolculuk başlamadı.</p>';
        return;
    }

    const startDate = new Date(startDateMs);
    const struggles = JSON.parse(localStorage.getItem('zinciriKir_struggles') || '[]');
    const now = new Date();
    
    // Bugünün kaçıncı gün olduğunu hesapla
    const diffInMs = now - startDate;
    const currentDayIndex = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    // 28 Günü Döngüye Sok
    for (let i = 0; i < TARGET_DAYS; i++) {
        // Bu kutucuğun temsil ettiği tarih
        const dayDate = new Date(startDateMs + (i * 24 * 60 * 60 * 1000));
        const dayDateStr = dayDate.toDateString();
        const isPast = i < currentDayIndex;
        const isToday = i === currentDayIndex;
        
        let cellClass = "aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-bold transition-all border-2 ";
        let content = `<span class="text-xs opacity-50">G${i+1}</span>`;

        // --- RENKLENDİRME MANTIĞI ---

        // 1. BAŞLANGIÇ GÜNÜ (Bayrak)
        if (i === 0) {
            cellClass += "bg-indigo-100 border-indigo-200 text-indigo-700";
            content = "🏁"; 
        }
        // 2. BİTİŞ GÜNÜ (Kupa/Bayrak)
        else if (i === TARGET_DAYS - 1) {
             // Eğer bitişe ulaşıldıysa parlak yap, yoksa soluk
            if (isPast || isToday) {
                 cellClass += "bg-gradient-to-br from-yellow-100 to-orange-100 border-orange-300 text-orange-600 shadow-md";
                 content = "🏆";
            } else {
                 cellClass += "bg-gray-50 border-gray-100 text-gray-300";
                 content = "🏁";
            }
        }
        // 3. ZORLANILAN GÜNLER (Sarı - Yapamıyorum denilen günler)
        else if (struggles.includes(dayDateStr)) {
            cellClass += "bg-yellow-100 border-yellow-300 text-yellow-700 shadow-sm";
            content = "⚠️"; // Veya ünlem, veya gün sayısı
        }
        // 4. BAŞARILI GEÇEN GÜNLER (Yeşil)
        else if (isPast) {
            cellClass += "bg-green-100 border-green-300 text-green-700 shadow-sm";
            content = "✓";
        }
        // 5. BUGÜN (Mavi - Aktif)
        else if (isToday) {
            cellClass += "bg-blue-600 border-blue-600 text-white shadow-lg scale-110 ring-2 ring-blue-200";
            content = i + 1;
        }
        // 6. GELECEK GÜNLER (Gri)
        else {
            cellClass += "bg-gray-50 border-gray-100 text-gray-300";
            content = i + 1;
        }

        // HTML'i oluştur
        const cell = document.createElement('div');
        cell.className = cellClass;
        cell.innerHTML = content;
        grid.appendChild(cell);
    }
}