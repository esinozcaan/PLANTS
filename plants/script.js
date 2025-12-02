const dropZone = document.getElementById("drop-zone");
const fileInput = document.getElementById("file-input");
const uploadButton = document.getElementById("upload-btn");

// Alan tıklanınca dosya seçiciyi tetikle
dropZone.addEventListener("click", () => {
    fileInput.click();
});

// Dosya seçildiğinde resim yükleme
fileInput.addEventListener("change", handleFile);

// Sürükle-bırak ile dosya yükleme
dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("dragging");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragging");
});

dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragging");
    const file = event.dataTransfer.files[0];
    if (file) {
        displayImage(file);
    }
});

// Resim gösterme fonksiyonu
function handleFile(event) {
    const file = event.target.files[0];
    if (file) {
        displayImage(file);
    }
}

function displayImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        dropZone.style.backgroundImage = `url('${e.target.result}')`;
        dropZone.style.backgroundSize = "cover";
        dropZone.style.backgroundPosition = "center";
        document.querySelector(".title").style.display = "none";
    };
    reader.readAsDataURL(file);
}
uploadButton.addEventListener("click", () => {
    // Dosya seçili değilse uyarı göster
    if (!fileInput.files.length) {
        alert("Lütfen bir resim yükleyin!");
        return;
    }

    const formData = new FormData();
    const file = fileInput.files[0];

    if (file) {
        formData.append("file", file);

        fetch("http://127.0.0.1:8000/upload/", { // FastAPI endpoint adresi
            method: "POST",
            body: formData
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Yükleme sırasında bir hata oluştu.");
                }
                return response.json();
            })
            .then(data => {
                // Başarılıysa sonuç sayfasına yönlendir
                window.location.href = `/result.html?image=${data.image_url}&plant=${data.plant_name}`;
            })
            .catch(error => {
                console.error("Hata:", error);
                alert("Resim yükleme sırasında bir hata oluştu.");
            });
    }
});
