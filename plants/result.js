// URL parametrelerini al
const urlParams = new URLSearchParams(window.location.search);
const plantName = urlParams.get("plant"); // Backend'den gelen bitki adı

// Bitki bilgileri JSON dosyasından alınır
fetch("plants.json")
    .then(response => response.json())
    .then(data => {
        const plantInfo = data[plantName]; // Bitki adıyla eşleşen bilgiyi al
        if (plantInfo) {
            // Resim ve açıklama JSON'dan alınır
            document.getElementById("result-image").src = plantInfo.image; // Fotoğrafı JSON'dan al
            document.getElementById("plant-name").textContent = plantName;
            document.getElementById("plant-info").textContent = plantInfo.info; // Açıklama JSON'dan alınır
        } else {
            document.getElementById("plant-info").textContent = "Bu bitki hakkında bilgi bulunamadı.";
        }
    })
    .catch(error => {
        console.error("JSON yüklenirken hata oluştu:", error);
        document.getElementById("plant-info").textContent = "Bitki bilgileri yüklenemedi.";
    });
