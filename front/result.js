// URL parametrelerini al
const urlParams = new URLSearchParams(window.location.search);


const plantName = urlParams.get("plant");  // Backend'den gelen bitki adı
const formattedPlantName = plantName
  .replace(/_/g, " ")  // Alt çizgileri boşlukla değiştir
  .replace(/\b\w/g, char => char.toUpperCase());  // Her kelimenin başını büyük yap
const confidence = urlParams.get("confidence"); // Güven oranı

// Bitki bilgilerini doğru şekilde almak için API'yi çağır
fetch("/plants.json")
    .then(response => response.json())
    .then(data => {
        const plantInfo = data[plantName]; // Bitki adıyla eşleşen bilgiyi al
        if (plantInfo) {
            // Bitki fotoğrafı ve bilgisi JSON'dan alınır
            document.getElementById("result-image").src = plantInfo.image; // Fotoğrafı JSON'dan al
            
            document.getElementById("plant-name").textContent = formattedPlantName; // Bitki adı

            document.getElementById("plant-info").textContent = plantInfo.info; // Bitki açıklaması
            // Güven oranını ekle
            document.getElementById("confidence").textContent = `Güven Oranı: ${Math.round(confidence * 100)}%`; 
        } else {
            document.getElementById("plant-info").textContent = "Bu bitki hakkında bilgi bulunamadı.";
        }
    })
    .catch(error => {
        console.error("JSON yüklenirken hata oluştu:", error);
        document.getElementById("plant-info").textContent = "Bitki bilgileri yüklenemedi.";
    });
