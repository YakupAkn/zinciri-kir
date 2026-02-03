import numpy as np
import time
import random

# --- 1. ORTAM AYARLARI ---
# 6 Odalı bir dünya: 0=Başlangıç, 3=Çukur (Ölüm), 5=Hazine (Hedef)
# Hareketler: 0=Sol, 1=Sağ
dunya_uzunlugu = 6
ajan_konumu = 0 

# Q-Tablosu: Yapay Zekanın "Beyni". 
# Satırlar: Bulunduğu oda (State)
# Sütunlar: Yapacağı hareket (Action - Sol/Sağ)
# Başlangıçta her şey 0. Yani beyni bomboş.
q_tablosu = np.zeros((dunya_uzunlugu, 2)) 

# --- 2. HİPERPARAMETRELER (AI'nın Karakteri) ---
ogrenme_orani = 0.1      # (Alpha) Yeni bilgiyi ne kadar ciddiye alsın?
gelecek_onemi = 0.9      # (Gamma) Gelecekteki ödülü ne kadar önemsesin?
merak_orani = 0.1        # (Epsilon) Ne kadar rastgele deneme yapsın? (Kaşiflik)

# Ödül Sistemi
ODUL_HAZINE = 100
CEZA_CUKUR = -100
CEZA_ADIM = -1   # Her adımda küçük bir ceza veriyoruz ki en kısa yolu bulsun (tembellik yapsın)

def hareket_et(mevcut_konum, hareket):
    """
    Bu fonksiyon fiziği simüle eder.
    0: Sola git, 1: Sağa git
    """
    yeni_konum = mevcut_konum
    if hareket == 0: # Sola git
        yeni_konum = max(0, mevcut_konum - 1) # 0'dan aşağı düşemez
    elif hareket == 1: # Sağa git
        yeni_konum = min(dunya_uzunlugu - 1, mevcut_konum + 1)
    
    return yeni_konum

def odul_al(konum):
    """AI'ya puan veya ceza verir"""
    if konum == 5:      return ODUL_HAZINE  # Hazine!
    elif konum == 3:    return CEZA_CUKUR   # Çukur!
    else:               return CEZA_ADIM    # Boş oda (vakit kaybı)

# --- 3. EĞİTİM DÖNGÜSÜ (TRAINING) ---
print("🧠 Beyin eğitiliyor... Lütfen bekleyin.")

toplam_bolum = 500 # 500 kere oynatacağız

for bolum in range(toplam_bolum):
    durum = 0 # Her bölüm başlangıç noktasından başlar
    bitti_mi = False
    
    while not bitti_mi:
        # A. Eylem Seç (Keşfet mi? Bildiğini Oku mu?)
        if random.uniform(0, 1) < merak_orani:
            eylem = random.choice([0, 1]) # Rastgele bir şey dene (Merak)
        else:
            eylem = np.argmax(q_tablosu[durum]) # Bildiğin en iyi hareketi yap (Mantık)

        # B. Hareketi Yap ve Sonucu Gör
        yeni_durum = hareket_et(durum, eylem)
        odul = odul_al(yeni_durum)

        # C. BELLMAN DENKLEMİ (Öğrenme Formülü)
        # Matematiksel olarak: Eski bildiğim + Öğrenme Oranı * (Sürpriz - Eski Bildiğim)
        # Bu satır, AI'nın "Aha! Burası kötüymüş" veya "Burası iyiymiş" dediği yerdir.
        eski_bilgi = q_tablosu[durum, eylem]
        gelecekteki_en_iyi = np.max(q_tablosu[yeni_durum])
        
        yeni_bilgi = (1 - ogrenme_orani) * eski_bilgi + \
                     ogrenme_orani * (odul + gelecek_onemi * gelecekteki_en_iyi)
        
        q_tablosu[durum, eylem] = yeni_bilgi # Beyni güncelle

        durum = yeni_durum

        # Oyun bitti mi? (Hazine veya Çukur)
        if durum == 5 or durum == 3:
            bitti_mi = True

print("✅ Eğitim Tamamlandı!\n")

# --- 4. SONUÇ GÖSTERİMİ ---
print("--- EĞİTİLMİŞ AI OYNUYOR ---")
curr = 0
adimlar = [0]
while curr != 5 and curr != 3:
    action = np.argmax(q_tablosu[curr]) # Artık sadece en iyi bildiğini yapıyor
    curr = hareket_et(curr, action)
    adimlar.append(curr)

print(f"İzlenen Yol: {adimlar}")
print("\n--- AI'NIN BEYNİ (Q-TABLOSU) ---")
print("Sola Gitme Puanı | Sağa Gitme Puanı")
# Tabloyu daha okunaklı yazdıralım
for i, row in enumerate(q_tablosu):
    oda_adi = f"Oda {i}"
    if i == 3: oda_adi = "ÇUKUR"
    if i == 5: oda_adi = "HAZİNE"
    print(f"{oda_adi}: {row[0]:.2f} \t {row[1]:.2f}")