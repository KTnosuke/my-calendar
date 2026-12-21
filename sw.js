const CACHE_NAME = "my-schedule-v7";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json",

    // OCR関連
    "./ocr/tesseract.min.js",
    "./ocr/worker.min.js",

    // OCRエンジン
    "./ocr/core/tesseract-core-lstm.wasm",
    "./ocr/core/tesseract-core-lstm.wasm.js",
    "./ocr/core/tesseract-core-simd-lstm.wasm",
    "./ocr/core/tesseract-core-simd-lstm.wasm.js",
    "./ocr/core/tesseract-core-simd.wasm",
    "./ocr/core/tesseract-core-simd.wasm.js",
    "./ocr/core/tesseract-core.wasm",
    "./ocr/core/tesseract-core.wasm.js",

    // 日本語データ
    "./ocr/lang/jpn.traineddata.gz"
];

// インストール
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(FILES_TO_CACHE))
    );

    self.skipWaiting();
});

// 古いキャッシュ削除
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        })
    );

    self.clients.claim();
});

// オフライン対応
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    event.respondWith(
        caches.match(event.request).then(cached => {
            return cached || fetch(event.request);
        })
    );
});