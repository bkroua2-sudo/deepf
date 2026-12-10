// Utilise le raccourci $ défini dans script.js

// ===== INSPECTEUR : DÉTECTION PAR IA =====
const MODEL_URL = "https://huggingface.co/TensorFold/detectra-v1/resolve/main/model.onnx";
const SIZE = 384; // taille de l'image attendue par le modèle
let model;

// Transforme l'image en nombres pour le modèle
function prepareImage(bitmap) {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  context.imageSmoothingQuality = "high";

  // Redimensionner (petit côté = 440) puis garder le centre
  const scale = 440 / Math.min(bitmap.width, bitmap.height);
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  context.drawImage(bitmap, -Math.floor((w - SIZE) / 2), -Math.floor((h - SIZE) / 2), w, h);

  const pixels = context.getImageData(0, 0, SIZE, SIZE).data;
  const input = new Float32Array(3 * SIZE * SIZE);
  const mean = [0.485, 0.456, 0.406];
  const std = [0.229, 0.224, 0.225];

  // Normaliser les valeurs Rouge, Vert, Bleu
  for (let i = 0; i < SIZE * SIZE; i++) {
    for (let c = 0; c < 3; c++) {
      input[c * SIZE * SIZE + i] = (pixels[i * 4 + c] / 255 - mean[c]) / std[c];
    }
  }
  return input;
}

$("inspectFile").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;

  const result = $("inspectResult");
  result.textContent = "Analyse en cours... Patiente un instant.";

  try {
    ort.env.wasm.wasmPaths = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
    // Le modèle est chargé une seule fois
    model = model || await ort.InferenceSession.create(MODEL_URL, {
      executionProviders: ["webgpu", "wasm"]
    });

    const data = prepareImage(await createImageBitmap(file));
    const tensor = new ort.Tensor("float32", data, [1, 3, SIZE, SIZE]);
    const output = await model.run({ [model.inputNames[0]]: tensor });

    // Convertir la sortie en probabilité entre 0 et 1
    const probability = 1 / (1 + Math.exp(-output[model.outputNames[0]].data[0]));
    const verdict = probability >= 0.5 ? "générée par l'IA" : "authentique";

    result.textContent = `Cette image semble ${verdict}. Probabilité IA : ${Math.round(probability * 100)} %. Ce résultat n'est pas une preuve certaine.`;
  } catch (error) {
    result.textContent = "Une erreur est survenue : " + error.message;
  }
};

// ===== LABORATOIRE : IMAGE =====
$("imageInput").onchange = event => {
  const file = event.target.files[0];
  if (!file) return;

  const image = $("imagePreview");
  image.onload = () => {
    const w = image.naturalWidth;
    const h = image.naturalHeight;
    $("imageInfo").textContent =
      `Nom : ${file.name}
Dimensions : ${w} × ${h} pixels
Nombre total de pixels : ${(w * h).toLocaleString("fr-FR")}
Format : ${file.type}
Taille : ${(file.size / 1024).toFixed(2)} Ko`;
  };
  image.src = URL.createObjectURL(file);
  image.hidden = false;
};

// ===== LABORATOIRE : AUDIO =====
$("audioInput").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;

  $("audioPreview").src = URL.createObjectURL(file);
  $("audioPreview").hidden = false;

  try {
    const context = new AudioContext();
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    context.close();

    $("audioInfo").textContent =
      `Nom : ${file.name}
Format : ${file.type}
Taille : ${(file.size / 1024).toFixed(2)} Ko
Durée : ${Math.floor(audio.duration / 60)} min ${Math.floor(audio.duration % 60)} sec
Fréquence d'échantillonnage : ${audio.sampleRate} Hz
Nombre de canaux : ${audio.numberOfChannels}`;
  } catch (error) {
    $("audioInfo").textContent = "Impossible de lire cet audio.";
  }
};
