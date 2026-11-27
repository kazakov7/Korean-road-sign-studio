# Korean Road Sign Studio dashboard

English · [한국어](README.ko.md)

A React and Three.js interface for testing Korean road sign detection on images and video. The dashboard supports image and MP4 uploads, real samples, confidence filtering, and per-class evaluation. Choose English or 한국어 in the language menu. The browser remembers your selection.

## Run locally

Use Node.js 22.12 or later. From the `dashboard/` directory, run the following commands.

```bash
npm ci
npm run dev
```

Run `npm run build` for a production build. Deploy the generated `dist/` directory to a static host.

## Model and video inference

The browser uses an ONNX export of the PyTorch checkpoint saved in Drive. Both `npm run dev` and `npm run build` verify the ONNX file at the repository root and generate six parts in `public/model/`. The browser assembles those parts into the 44,728,417-byte model. `public/data/model.json` stores the SHA-256 hash, class order, and inference settings. The model and WebAssembly runtime load on the first analysis. A Web Worker runs inference and uploaded media is processed locally in the browser.

The model uses a 640×640 input. The preprocessing step converts frames to RGB, applies letterbox resizing, and scales pixel values to the 0–1 range. Inference applies class-aware non-maximum suppression with an IoU threshold of 0.70. The default confidence threshold is 25%. Video analysis samples four frames per second and displays the nearest sample's boxes during playback. Uploads are limited to 64 MB and videos can be up to 30 seconds long.

The sample image and all 16 analyzed frames in the sample video use the same ONNX model. **Analyze** runs the model again in the browser. The results panel reads CSV files from the original pilot run.

## Media sources

The KR-D 1560 image, the KR-D 1548–1643 video clip, and the KR-N 360 background frame come from *Traffic Sign Recognition Testsets* by Kwangyong Lim, Yongwon Hong, Yeongwoo Choi, and Hyeran Byun. The original frames are licensed under CC BY 4.0. The clip is encoded as MP4. The dashboard's Three.js scene is an original visualization. [Source dataset](https://doi.org/10.6084/m9.figshare.4597795.v1) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
