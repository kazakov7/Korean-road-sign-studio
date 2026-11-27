# Korean Road Sign Studio

English · [한국어](README.ko.md)

A YOLOv8s project for detecting and classifying South Korean road signs, with a React and Three.js dashboard. The detector can find multiple signs in one frame and returns a bounding box, class label, and confidence score for each detection.

## React dashboard

The dashboard detects road signs in images and short videos. It loads the ONNX model from the repository root and uses the pilot evaluation results in `results/` for its charts. Choose English or 한국어 in the language menu. The browser remembers your selection. Install Node.js 22.12 or later before running it locally.

```bash
cd dashboard
npm ci
npm run dev
```

Run `npm run build` to produce the static site. [Dashboard guide](dashboard/README.md) · [Dashboard preview](dashboard/preview.jpg)

## Repository contents

| File | Purpose |
| --- | --- |
| [korean_traffic_detector.ipynb](korean_traffic_detector.ipynb) | Training, validation, testing, and inference |
| [korean_traffic_detector.pt](korean_traffic_detector.pt) | PyTorch checkpoint |
| [korean_traffic_detector.onnx](korean_traffic_detector.onnx) | Export for browser inference and ONNX Runtime |
| [archives/korean_traffic_signs.zip](archives/korean_traffic_signs.zip) | YOLO dataset with 111 images |
| [results/](results/) | Evaluation metrics, confusion matrices, and a sample test frame |
| [dashboard/](dashboard/) | React and Three.js interface with WebAssembly inference |

## Run in Google Colab

The notebook includes English and Korean instructions. Set `NOTEBOOK_LANGUAGE` in the first code cell to choose the language of its output messages.

- **Try the trained model.** Place `korean_traffic_detector.pt` in `MyDrive/korean_traffic_detector/`. Open the notebook in Colab and run the cells in section 1. When prompted by **Mount Drive**, grant access to the Google account containing the project. The **Load Trained Model** cell in section 12 loads the checkpoint from Drive. Enable and run **Upload & Predict Images** or **Upload & Predict Video**.
- **Retrain the model.** Place the dataset ZIP at `MyDrive/korean_traffic_detector/archives/korean_traffic_signs.zip`. The notebook extracts it automatically. Select **Runtime → Change runtime type → GPU** and run the sections in order. Each run writes its outputs to a separate folder under `MyDrive/korean_traffic_detector/runs/<run_id>/`.
- **Run in local Jupyter.** Use `requirements.txt` and install a PyTorch and torchvision pair compatible with your device. Run the notebook from the repository root to load the dataset ZIP from `archives/`. The notebook's `%pip` cell installs Ultralytics and the export dependencies alongside Colab's existing PyTorch installation.

## Dataset

The **Korean Traffic Signs pilot** contains 111 frames and 255 hand-annotated bounding boxes. The images come from the Korean daytime (`KR-D`) and nighttime (`KR-N`) sequences in *Traffic Sign Recognition Testsets*, published by Kwangyong Lim, Yongwon Hong, Yeongwoo Choi, and Hyeran Byun. The original JPGs are packaged under filenames that match the notebook's input schema. The archive's `source_manifest.csv` links each JPG to its original frame number and SHA-256 hash. The images are licensed under CC BY 4.0. [Figshare dataset](https://doi.org/10.6084/m9.figshare.4597795.v1) · [Research paper](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0173317) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

| YOLO ID | Class | Description |
| ---: | --- | --- |
| 0 | chevron | Curve-direction markers |
| 1 | guide_board | Route and direction signs |
| 2 | mandatory_sign | Pedestrian, bicycle, and mandatory-direction signs |
| 3 | other_restriction | Restrictions on stopping or travel direction |
| 4 | speed_limit | Circular maximum speed-limit signs |
| 5 | warning_triangle | Triangular warning signs |
| 6 | yield | Give-way signs |

Consecutive frames were grouped into 23 time blocks. Repeated video segments and one likely duplicate daytime frame were removed. The train, validation, and test splits use disjoint time blocks and decoded-frame hashes. Some locations may still appear in multiple blocks because GPS coordinates and route IDs were unavailable. Small or ambiguous signs may be missing from the annotations.

| Split | Images | Daytime | Nighttime | Groups | Classes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Train | 77 | 51 | 26 | 12 | 7 |
| Validation | 23 | 14 | 9 | 8 | 7 |
| Test | 11 | 8 | 3 | 3 | 7 |

### Extend the dataset with AI Hub #181

AI Hub's `도로환경 파노라마 이미지` dataset contains JPG crops and JSON annotations from the Seoul area. The notebook identifies sign classes by `class_code`. Extract matching JPG and JSON files into `raw/` inside the project folder, or enter the extracted folder path in `DATASET_FOLDER` in the **Gather Image / JSON Pairs** cell. To use separate image and label ZIPs, put both in `archives/` and move the pilot ZIP to another folder. [AI Hub #181 and bounding-box schema](https://www.aihub.or.kr/aihubdata/data/view.do?currMenu=115&dataSetSn=181&topMenu=100)

- **Download.** Sign in to the portal and apply for access on the dataset page. The sample download also requires sign-in. After full access is approved, choose matching image and label archives in **파일 목록 (API 다운로드)**. On Linux, use the official AI Hub Shell with `-mode l -datasetkey 181` to list the files or `-mode d -datasetkey 181 -filekey <filekey> -aihubapikey <key>` to download an archive. Keep API keys outside the notebook and repository. [AI Hub Shell](https://aihub.or.kr/devsport/apishell/list.do)
- **License.** AI Hub's dataset usage policy covers research and development use for model training, NIA attribution, and third-party transfers. Using the data outside South Korea or transferring it out of the country requires a separate agreement with the provider and the NIA. Use Drive and Colab for these files when your access terms permit it. [AI Hub usage policy](https://aihub.or.kr/intrcn/guid/usagepolicy.do)

## Data pipeline

The archive contains original JPGs, notebook-compatible JSON annotations, and ready-to-use YOLO TXT labels. To use the archive directly with Ultralytics, extract it and pass the absolute path of its `data.yaml`. The repository's root `data.yaml` targets a pilot dataset extracted to `/content/korean_traffic_signs` in Colab. The notebook reads the JPG and JSON files from the archive and writes a separate YOLO dataset and `data.yaml` in a temporary directory.

Images and JSON files are matched by filename stem. The pipeline checks image dimensions, the JSON `filename` field, group assignments, `class_code`, box boundaries, and duplicate frames. It uses the minimum and maximum x and y coordinates for bounding boxes and computes an enclosing rectangle for polygons. Each YOLO TXT row stores one normalized bounding box.

```text
<yolo_id> <x_center> <y_center> <width> <height>
```

`class_mapping.csv` maps source class codes to YOLO IDs. `class_distribution.csv` reports bounding-box counts by split and class. `split_manifest.csv` records group assignments and decoded-frame hashes. `data_issues.csv` reports missing pairs, corrupt files, mismatches, and duplicates.

## Training and evaluation

| Stage | Initialization | Backbone | Epochs | Adam learning rate |
| --- | --- | --- | ---: | ---: |
| Warm-up | COCO transfer with new class outputs | Frozen | 10 | 0.001 |
| Full fine-tuning | Warm-up `best.pt` | Unfrozen | Up to 50 | 0.0001 |
| Direct fine-tuning, optional | Same initial weights as warm-up | Unfrozen | Up to 60 | 0.001 |

The default training settings are `imgsz=640` and `batch=16`. The notebook uses a batch size of 8 when GPU memory is below 12 GiB. Reduce it to 4 if CUDA runs out of memory. Stage 2 and direct fine-tuning use `patience=12` by default. Both flip augmentations are disabled because a horizontal flip can change the meaning of left- and right-direction signs. [Ultralytics training](https://docs.ultralytics.com/modes/train/) · [YOLOv8](https://docs.ultralytics.com/models/yolov8/)

- **Validation.** The notebook evaluates the COCO-transfer baseline with new, untrained class outputs, the warm-up checkpoint, and the staged checkpoint. Enable `RUN_DIRECT_TRAINING` to add a direct run using the same initial weights and maximum epoch budget. The strategies use different learning rate schedules and optimizer restarts.
- **Optimization.** The notebook validates 640, 960, and 1280 px inference sizes using the same checkpoint. It selects the fastest option within 1 percentage point of the best mAP50–95. Size comparisons are enabled by default on a GPU. The notebook saves the FP16 configuration for inference if it runs faster and stays within 0.2 percentage points of the validation reference.
- **Test.** After selecting the inference configuration, the notebook measures the baseline and final checkpoint under the same test conditions. `test_metrics.csv` records mAP50, mAP50–95, precision, recall, and batch-1 FPS. FPS covers preprocessing, the forward pass, and NMS. Video I/O and bounding-box rendering fall outside this measurement. `test_per_class.csv` and the confusion matrix show missed detections and class mix-ups. [Ultralytics validation](https://docs.ultralytics.com/modes/val/)

## Image, video, and camera inference

- **Images.** Load the model and set `RUN_IMAGE_INFERENCE = True`. Colab opens a file picker. In local Jupyter, fill in the `IMAGE_FILES` list.
- **Video.** Set `RUN_VIDEO_INFERENCE = True`. Upload one video in Colab or provide its Drive or local path in `VIDEO_SOURCE`. The notebook writes an annotated, silent MP4 to the run folder. It uses `ffmpeg` for H.264 when available and otherwise writes the MP4 with OpenCV.
- **Live camera.** In a local Jupyter kernel with camera and window access, set `RUN_CAMERA_INFERENCE = True` and start with `CAMERA_INDEX = 0`. Press `q` or `Esc` to close the window. Inference can run on a CPU.

The `inference.yaml` file next to the trained model provides the saved input size and confidence threshold. To load a different checkpoint, enter its path in `INFERENCE_MODEL_PATH` in **Load Trained Model**.

## Relationship to Menu Detector

Menu Detector maps seven source folders to six classes. It resizes images to 224×224, applies ImageNet normalization, and uses an 80/20 train-validation split. It replaces the final MobileNetV2 classifier and updates the whole model with Adam and `CrossEntropyLoss`. It saves weights when validation accuracy improves and shows the top four classes for an uploaded image. This notebook follows the same progression from Drive and `DATASET_PATH` through class mapping, splitting, pretrained weights, training, validation, checkpoint saving, and inference. The notebooks share uppercase constants and short section comments. YOLOv8s returns bounding boxes and classes for multiple signs in one image. Ultralytics handles data loading, box, class, and distribution focal losses, and NMS. [Original Menu Detector notebook](https://github.com/kazakov7/Computer-vision/blob/main/menu_detector_model.ipynb)

## Pilot results

The pilot YOLOv8s model was trained on a CPU with 416×416 inputs and a batch size of 8. Training used Adam, seed 42, `nbs=8`, `mosaic=0.10`, and `fliplr=0.0`. The seven new class outputs were randomly initialized for COCO transfer.

| Stage | Maximum epochs | Completed epochs | Adam learning rate | Patience |
| --- | ---: | ---: | ---: | ---: |
| Warm-up | 5 | 5 | 0.0010 | 0 |
| Full fine-tuning | 20 | 20 | 0.0001 | 8 |
| Direct fine-tuning | 25 | 16 | 0.0010 | 8 |

### Validation

| Checkpoint | Input | mAP50 | mAP50–95 | Precision | Recall | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| COCO transfer | 416 | 0.51% | 0.24% | 0.44% | 13.99% | 7.7 |
| Warm-up | 416 | 29.94% | 18.46% | 24.72% | 50.90% | 10.4 |
| Staged fine-tuning | 416 | 36.81% | 22.38% | 32.44% | 40.39% | 11.4 |
| Direct full fine-tuning | 416 | 46.17% | 25.23% | 52.38% | 48.45% | 11.4 |
| Staged fine-tuning | 640 | 47.30% | 28.93% | 45.94% | 46.35% | 5.4 |
| Direct full fine-tuning | 640 | 41.98% | 24.01% | 55.68% | 39.43% | 4.3 |

Both strategies started from the same COCO-transfer checkpoint. Direct fine-tuning achieved the higher mAP50–95 at 416 px. The staged run led at 640 px, so its checkpoint was saved for deployment. The direct run stopped after eight epochs without improvement.

### Input-size comparison

| Checkpoint | Input | mAP50 | mAP50–95 | Precision | Recall | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Staged | 416 | 36.81% | 22.38% | 32.44% | 40.39% | 11.4 |
| Selected | 640 | 47.30% | 28.93% | 45.94% | 46.35% | 5.4 |
| Staged | 960 | 30.32% | 19.58% | 34.38% | 28.68% | 2.1 |
| Staged | 1280 | 26.46% | 15.69% | 20.42% | 27.49% | 1.3 |

These validation runs use one staged checkpoint. The selected deployment input is 640×640.

### Test

| Checkpoint | Input | mAP50 | mAP50–95 | Precision | Recall | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| COCO transfer | 640 | 3.72% | 1.08% | 15.62% | 10.48% | 4.1 |
| Staged fine-tuning | 640 | 35.04% | 23.91% | 52.11% | 27.01% | 4.6 |

The test split contains 11 frames and 27 bounding boxes. FPS was measured on a CPU with a batch size of 1. The small test set and low counts for some classes make these results sensitive to individual examples.

| Class | Test boxes | AP50 | AP50–95 | Unmatched boxes |
| --- | ---: | ---: | ---: | ---: |
| chevron | 6 | 64.01% | 46.90% | 5 |
| guide_board | 7 | 37.30% | 22.41% | 5 |
| mandatory_sign | 3 | 61.79% | 43.43% | 1 |
| other_restriction | 1 | 12.44% | 7.46% | 0 |
| speed_limit | 5 | 60.24% | 41.02% | 1 |
| warning_triangle | 1 | 0.00% | 0.00% | 1 |
| yield | 4 | 9.50% | 6.16% | 4 |

The confusion matrix recorded two of three `mandatory_sign` examples as `speed_limit`. Four `yield` boxes and one `warning_triangle` box had no matching prediction. AP summarizes precision and recall across confidence thresholds. The confusion matrix uses a confidence threshold of 0.25 and an IoU threshold of 0.45.

The example output shows predictions on frame KR-D 1560. `results/example_source.csv` identifies the original frame. The PyTorch checkpoint was tested with a real JPG and a 12-frame MP4. The camera pipeline was tested in emulation. The ONNX export was validated on a real frame in ONNX Runtime. [Example inference](results/example_inference.jpg)

The `results/` folder contains per-class metrics, confusion matrices, split-level bounding-box counts, and training logs. [Evaluation artifacts](results/)
