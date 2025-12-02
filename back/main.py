
import os
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import img_to_array, load_img
import numpy as np
import uvicorn
from io import BytesIO
from fastapi.responses import FileResponse

# FastAPI uygulamasını başlat
app = FastAPI()


PORT = 3001
BASE_DIR = os.path.expanduser("~")  # Kullanıcının ana dizini (örneğin C:/Users/ASUS)

# Model dosya yolunu belirle
MODEL_PATH = os.path.join(BASE_DIR, "Desktop", "back", "trossard.keras") 

# Modeli yükle ve hata kontrolü ekle
def load_my_model():
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(f"Model dosyası {MODEL_PATH} bulunamadı.")
    model = load_model(MODEL_PATH)
    return model

# Modeli yükleme
try:
    model = load_my_model()
    print("Model başarıyla yüklendi.")
except Exception as e:
    print(f"Model yüklenirken hata oluştu: {e}")
    model = None

# Sınıf isimlerini tanımla
class_names = [
    "alfalfa", "allium", "borage", "burdock", "calendula", "cattail", "chickweed", 
    "chicory", "chive_blossom", "coltsfoot", "common_mallow", "common_milkweed", 
    "common_vetch", "common_yarrow", "coneflower", "cow_parsley", "cowslip", 
    "crimson_clover", "crithmum_maritimum", "daisy", "dandelion", "fennel", "fireweed", 
    "gardenia", "garlic_mustard", "geranium", "ground_ivy", "harebell", "henbit", "knapweed", 
    "meadowsweet", "mullein", "pickerelweed", "ramsons", "red_clover",
]

# Dinamik olarak JSON dosyasının yolunu belirleyelim

PLANTS_JSON_PATH = os.path.join(BASE_DIR, "Desktop","plants", "plants.json") 

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if model is None:
        return {"error": "Model yüklenemedi. Lütfen daha sonra tekrar deneyin."}

    try:
        file_bytes = await file.read()  # Dosyayı bayt olarak oku
        try:
            img = load_img(BytesIO(file_bytes), target_size=(224, 224))  # Model için uygun boyut
            img_array = img_to_array(img)  # Görüntüyü numpy dizisine dönüştür
            img_array = np.expand_dims(img_array, axis=0)  # Batch boyutunu ekle
        except Exception as img_error:
            return {"error": f"Görüntü işleme sırasında bir hata oluştu: {img_error}"}

        # Tahmin yap
        predictions = model.predict(img_array)
        predicted_class = class_names[np.argmax(predictions)]
        confidence = np.max(predictions)

        return {"class": predicted_class, "confidence": float(confidence)}
    except Exception as e:
        return {"error": f"Bir hata oluştu: {e}"}


@app.get("/plants-json")
async def get_plants_json():
    if not os.path.exists(PLANTS_JSON_PATH):
        return {"error": "Bitki bilgisi dosyası bulunamadı."}

    with open(PLANTS_JSON_PATH, "r") as f:
        plants_data = f.read()
    
    return {"data": plants_data}

@app.get("/")
async def root():
    return {"message": "Hello World"}

if __name__ == "__main__":
    print("\n" + "=" * 50)
    print(f"Server will be available at PORT: {PORT}")
    print("=" * 50 + "\n")
    uvicorn.run("main:app", host='0.0.0.0', port=PORT, reload=True)
