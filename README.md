🔗 Zinciri Kır (Break the Chain)
"Yeni hayatının ilk günü bugün."

Zinciri Kır, kullanıcıların kötü alışkanlıklarını veya bağımlılıklarını bırakmalarına yardımcı olmak için tasarlanmış, %100 gizlilik odaklı, çevrimdışı çalışabilen (Offline-First) ve açık kaynaklı bir web uygulamasıdır.

Bu proje, karmaşık backend yapıları veya veritabanları yerine, modern tarayıcı teknolojilerini kullanarak verileri tamamen kullanıcının cihazında (localStorage) saklar.

Özellikler
Tam Gizlilik: Verileriniz sunuculara gitmez, sadece tarayıcınızın localStorage alanında saklanır.

PWA Desteği: Android ve iOS cihazlara bir mobil uygulama gibi yüklenebilir ve çevrimdışı çalışır.

Destek Araçları:

Panik Modu: Kriz anlarında devreye giren nefes egzersizleri ve titreşimli geri bildirim (Haptic Feedback).

Görsel Motivasyon: İlerleme halkası ve 28 günlük takvim (Heatmap).

Veri Yönetimi: İlerlemenizi JSON formatında yedekleyebilir ve farklı cihazlara yükleyebilirsiniz.

Çoklu Dil Desteği: Topluluk destekli dil seçenekleri.(+Önceden eklenmiş 14 dil.)

Başarı Ekranı: 28 günü tamamlayanlar için özel bir özet ekranı.

Kullanılan Teknolojiler
Bu proje, sadelik ve performans gözetilerek framework-free (çatısız) bir yapıda geliştirilmiştir.

HTML5 & Semantic Elements: Yapısal iskelet.

CSS3 & Tailwind CSS (CDN): Hızlı ve modern arayüz tasarımı.

Vanilla JavaScript (ES6+): Tüm uygulama mantığı, DOM manipülasyonu ve state yönetimi.

LocalStorage API: Veri kalıcılığı.

Google Apps Script (Opsiyonel): Sadece küresel başarı sayacını (anonim olarak) tutmak için kullanılan basit bir API.

Kurulum ve Çalıştırma
Projeyi yerel makinenizde çalıştırmak için herhangi bir sunucu kurulumuna (Node.js, Python vb.) ihtiyacınız yoktur.

Depoyu Klonlayın:

Bash
git clone https://github.com/yakupakn/zinciri-kir.git
Klasöre Girin:

Bash
cd zinciri-kir
Çalıştırın: index.html dosyasını tarayıcınızda açmanız yeterlidir.

Geliştirici Notu: PWA özelliklerini (Service Worker) test etmek için dosyaları http-server veya VS Code "Live Server" eklentisi gibi yerel bir sunucu üzerinden çalıştırmanız önerilir.

Katkıda Bulunma ve Çeviri (i18n)
Bu proje Açık Kaynaklı'dır ve herkesin katkısına açıktır! Özellikle uygulamayı kendi dilinize çevirerek büyümemize yardımcı olabilirsiniz.

Nasıl Yeni Bir Dil Eklerim?
Uygulamanın dil altyapısı lang/ klasörü altındaki JSON dosyalarıyla yönetilmektedir.

Forklayın: Projeyi kendi hesabınıza forklayın.

Dosya Oluşturun: lang/ klasörüne gidin ve tr.json dosyasını kopyalayarak yeni dil kodunuzla (örn: az.json veya fr.json) kaydedin.

Çevirin: JSON dosyasındaki değerleri (sağ tarafı) hedef dile çevirin.

JSON
{
  "siteTitle": "Zinciri Kır",  // -> "Break the Chain"
  "subTitle": "..."
}
Kodu Güncelleyin: script.js dosyasını açın ve languages dizisine yeni dil kodunuzu ekleyin:

JavaScript
const languages = ['tr', 'en', 'ku', 'fr', 'YENI_DIL_KODU'];
Ayarlara Ekleyin: index.html dosyasındaki <select id="settingsLangSelect"> içine yeni dilinizi ekleyin.

Pull Request (PR) Gönderin: Değişikliklerinizi gönderin, inceleyip ana projeye dahil edelim!

Geliştirici Modu (Debug)
Uygulama üzerinde çalışırken verileri hızlıca sıfırlamak veya test etmek isterseniz:

Klavye Kısayolu: CTRL + SHIFT + Y (Tüm verileri siler ve sıfırlar).

Not: Bu projeyi özgürce kullanabilir, değiştirebilir ve dağıtabilirsiniz.

Bu proje bir lise öğrencisi tarafından geliştirilmiştir. Destekleriniz ve geri bildirimleriniz çok değerlidir. ☕