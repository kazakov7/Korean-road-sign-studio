# 한국 도로 표지판 스튜디오

[English](README.md) · 한국어

대한민국 도로 표지판의 위치와 종류를 찾는 YOLOv8s 프로젝트입니다. React와 Three.js 대시보드에서 한 프레임에 있는 여러 표지판의 탐지 상자, 클래스, 신뢰도를 확인할 수 있습니다.

## React 대시보드

대시보드는 이미지와 짧은 동영상에서 표지판을 탐지합니다. 저장소 루트의 ONNX 모델을 사용하고, `results/`에 저장된 파일럿 평가 결과를 차트로 표시합니다. 상단의 **언어** 메뉴에서 English 또는 한국어를 선택하면 브라우저가 선택한 언어를 기억합니다. 로컬 실행에는 Node.js 22.12 이상이 필요합니다.

```bash
cd dashboard
npm ci
npm run dev
```

정적 사이트를 빌드하려면 `npm run build`를 실행하세요. [대시보드 가이드](dashboard/README.ko.md) · [대시보드 미리보기](dashboard/preview.ko.jpg)

## 저장소 구성

| 파일 | 용도 |
| --- | --- |
| [korean_traffic_detector.ipynb](korean_traffic_detector.ipynb) | 학습, 검증, 테스트 및 추론 |
| [korean_traffic_detector.pt](korean_traffic_detector.pt) | PyTorch 체크포인트 |
| [korean_traffic_detector.onnx](korean_traffic_detector.onnx) | 브라우저 및 ONNX Runtime용 모델 |
| [archives/korean_traffic_signs.zip](archives/korean_traffic_signs.zip) | 이미지 111장의 YOLO 데이터셋 |
| [results/](results/) | 평가 지표, 혼동 행렬 및 테스트 샘플 |
| [dashboard/](dashboard/) | React 및 Three.js 인터페이스와 WebAssembly 추론 |

## Google Colab에서 실행

노트북 설명은 두 언어로 제공됩니다. 첫 번째 코드 셀의 `NOTEBOOK_LANGUAGE`에서 출력 메시지 언어를 선택할 수 있습니다.

- **학습된 모델로 추론.** `korean_traffic_detector.pt`를 `MyDrive/korean_traffic_detector/`에 저장하세요. Colab에서 노트북을 열고 1절의 셀을 실행하세요. **Mount Drive**에서 프로젝트가 저장된 Google 계정에 대한 액세스를 허용하세요. 12절의 **Load Trained Model**이 Drive의 체크포인트를 불러옵니다. **Upload & Predict Images** 또는 **Upload & Predict Video**를 활성화하고 실행하세요.
- **모델 재학습.** 데이터셋 ZIP을 `MyDrive/korean_traffic_detector/archives/korean_traffic_signs.zip`에 저장하세요. 노트북이 자동으로 압축을 풉니다. **런타임 → 런타임 유형 변경 → GPU**를 선택하고 순서대로 실행하세요. 실행 결과는 `MyDrive/korean_traffic_detector/runs/<run_id>/` 아래의 개별 폴더에 저장됩니다.
- **로컬 Jupyter에서 실행.** `requirements.txt`를 참고해 장치에 맞는 PyTorch와 torchvision을 설치하세요. 저장소 루트에서 노트북을 실행하면 `archives/`의 데이터셋 ZIP을 읽습니다. 노트북의 `%pip` 셀은 Colab의 PyTorch 환경에 Ultralytics와 내보내기에 필요한 라이브러리를 설치합니다.

## 데이터셋

**Korean Traffic Signs 파일럿**은 프레임 111장과 수작업으로 주석을 단 경계 상자 255개로 구성됩니다. 이미지는 Kwangyong Lim, Yongwon Hong, Yeongwoo Choi, Hyeran Byun이 공개한 *Traffic Sign Recognition Testsets*의 한국 주간(`KR-D`) 및 야간(`KR-N`) 영상에서 가져왔습니다. 원본 JPG를 노트북 입력 형식에 맞는 파일명으로 보관했습니다. 아카이브의 `source_manifest.csv`에서 각 JPG의 원본 프레임 번호와 SHA-256 해시를 확인할 수 있습니다. 이미지에는 CC BY 4.0 라이선스가 적용됩니다. [Figshare 데이터셋](https://doi.org/10.6084/m9.figshare.4597795.v1) · [연구 논문](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0173317) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

| YOLO ID | 클래스 | 설명 |
| ---: | --- | --- |
| 0 | chevron | 굽은 도로의 방향을 표시하는 갈매기 표지 |
| 1 | guide_board | 도로 경로 및 방향 안내 표지 |
| 2 | mandatory_sign | 보행자, 자전거 및 진행 방향 지시 표지 |
| 3 | other_restriction | 정차 또는 진행 방향을 제한하는 규제 표지 |
| 4 | speed_limit | 원형 최고 속도 제한 표지 |
| 5 | warning_triangle | 삼각형 주의 표지 |
| 6 | yield | 양보 표지 |

연속된 프레임을 23개의 시간 구간으로 묶었습니다. 반복된 영상 구간과 중복으로 추정되는 주간 프레임 한 장을 제외했습니다. 학습, 검증, 테스트 분할의 시간 구간과 디코딩된 프레임 해시는 서로 겹치지 않습니다. GPS 좌표와 경로 ID가 제공되지 않아 같은 장소가 여러 구간에 포함될 수 있습니다. 작거나 구분하기 어려운 표지판은 주석에서 누락되었을 수 있습니다.

| 분할 | 이미지 | 주간 | 야간 | 그룹 | 클래스 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 학습 | 77 | 51 | 26 | 12 | 7 |
| 검증 | 23 | 14 | 9 | 8 | 7 |
| 테스트 | 11 | 8 | 3 | 3 | 7 |

### AI Hub #181로 데이터셋 확장

AI Hub의 `도로환경 파노라마 이미지` 데이터셋은 서울 지역의 JPG 크롭 이미지와 JSON 주석을 포함합니다. 노트북은 `class_code`로 표지판 클래스를 구분합니다. 짝이 맞는 JPG와 JSON을 프로젝트의 `raw/`에 압축 해제하거나 **Gather Image / JSON Pairs** 셀의 `DATASET_FOLDER`에 압축을 푼 폴더 경로를 입력하세요. 이미지와 라벨 ZIP이 따로 있다면 둘 다 `archives/`에 넣고 파일럿 ZIP을 다른 폴더로 옮기세요. [AI Hub #181 및 경계 상자 스키마](https://www.aihub.or.kr/aihubdata/data/view.do?currMenu=115&dataSetSn=181&topMenu=100)

- **다운로드.** 포털에 로그인하고 데이터셋 페이지에서 이용을 신청하세요. 샘플을 받으려면 로그인해야 합니다. 전체 접근 권한이 승인되면 **파일 목록 (API 다운로드)**에서 짝이 맞는 이미지와 라벨 아카이브를 선택하세요. Linux에서는 공식 AI Hub Shell의 `-mode l -datasetkey 181`로 파일 목록을 확인하고 `-mode d -datasetkey 181 -filekey <filekey> -aihubapikey <key>`로 아카이브를 받을 수 있습니다. API 키는 노트북과 저장소 외부에 보관하세요. [AI Hub Shell](https://aihub.or.kr/devsport/apishell/list.do)
- **이용 조건.** AI Hub 데이터셋 이용 정책에는 모델 학습을 위한 연구개발 이용, NIA 출처 표시, 제3자 제공에 관한 조건이 있습니다. 국내 데이터를 해외에서 이용하거나 국외로 이전하려면 제공 기관과 NIA의 별도 협의가 필요합니다. 이용 조건에 맞는 경우 Drive와 Colab에서 파일을 사용하세요. [AI Hub 이용 정책](https://aihub.or.kr/intrcn/guid/usagepolicy.do)

## 데이터 처리

아카이브에 원본 JPG, 노트북 호환 JSON 주석, YOLO TXT 라벨이 들어 있습니다. Ultralytics에서 바로 사용하려면 압축을 푼 후 아카이브의 `data.yaml` 절대 경로를 전달하세요. 저장소 루트의 `data.yaml`은 Colab의 `/content/korean_traffic_signs`에 압축을 푼 파일럿을 가리킵니다. 노트북은 아카이브의 JPG와 JSON을 읽어 별도의 YOLO 데이터셋과 `data.yaml`을 임시 디렉터리에 생성합니다.

이미지와 JSON은 확장자를 제외한 파일명으로 짝을 맞춥니다. 이미지 크기, JSON의 `filename`, 그룹, `class_code`, 상자 경계 및 중복 프레임을 검사합니다. 경계 상자에는 x와 y의 최솟값과 최댓값을 사용하고, 다각형에는 이를 감싸는 사각형을 사용합니다. YOLO TXT의 각 행에는 정규화된 경계 상자 하나를 저장합니다.

```text
<yolo_id> <x_center> <y_center> <width> <height>
```

`class_mapping.csv`는 원본 클래스 코드와 YOLO ID를 연결합니다. `class_distribution.csv`는 분할 및 클래스별 상자 수를 기록합니다. `split_manifest.csv`에는 그룹과 디코딩된 프레임 해시가 들어 있습니다. `data_issues.csv`는 누락된 짝, 손상 파일, 불일치 및 중복을 기록합니다.

## 학습과 평가

| 단계 | 초기화 | 백본 | 에폭 | Adam 학습률 |
| --- | --- | --- | ---: | ---: |
| 워밍업 | COCO 전이 학습 가중치와 새 클래스 출력층 | 고정 | 10 | 0.001 |
| 전체 미세 조정 | 워밍업의 `best.pt` | 학습 | 최대 50 | 0.0001 |
| 직접 미세 조정(선택 사항) | 워밍업과 동일한 초기 가중치 | 학습 | 최대 60 | 0.001 |

기본 학습 설정은 `imgsz=640`, `batch=16`입니다. GPU 메모리가 12 GiB 미만이면 배치 크기 8을 사용합니다. CUDA 메모리가 부족하면 4로 줄이세요. 2단계와 직접 미세 조정의 기본값은 `patience=12`입니다. 수평 반전으로 좌우 방향 표지의 의미가 달라질 수 있어 두 방향의 반전 증강을 끕니다. [Ultralytics 학습](https://docs.ultralytics.com/modes/train/) · [YOLOv8](https://docs.ultralytics.com/models/yolov8/)

- **검증.** 새 클래스 출력층을 아직 학습하지 않은 COCO 전이 기준 모델, 워밍업 체크포인트, 단계적 체크포인트를 평가합니다. `RUN_DIRECT_TRAINING`을 활성화하면 같은 초기 가중치와 최대 에폭으로 직접 미세 조정을 실행합니다. 학습 전략마다 학습률 일정과 옵티마이저 재시작 방식이 다릅니다.
- **최적화.** 같은 체크포인트에서 640, 960, 1280 px 입력을 검증합니다. 가장 높은 mAP50–95와 1%p 이내인 옵션 중 가장 빠른 것을 선택합니다. GPU에서 입력 크기 비교는 기본으로 활성화됩니다. FP16 추론이 더 빠르고 검증 성능 차이가 0.2%p 이내이면 해당 설정을 저장합니다.
- **테스트.** 추론 설정을 선택한 후 같은 조건으로 기준 모델과 최종 체크포인트를 테스트합니다. `test_metrics.csv`에 mAP50, mAP50–95, 정밀도, 재현율 및 배치 1의 FPS를 기록합니다. FPS는 전처리, 순전파 및 NMS에 걸린 시간을 사용합니다. 동영상 입출력 및 경계 상자 그리기에 걸리는 시간은 별도입니다. `test_per_class.csv`와 혼동 행렬에서 놓친 탐지와 혼동된 클래스를 확인할 수 있습니다. [Ultralytics 검증](https://docs.ultralytics.com/modes/val/)

## 이미지, 동영상 및 카메라 추론

- **이미지.** 모델을 불러오고 `RUN_IMAGE_INFERENCE = True`로 설정하세요. Colab에서 파일 선택 창이 열립니다. 로컬 Jupyter에서는 `IMAGE_FILES` 목록에 경로를 입력하세요.
- **동영상.** `RUN_VIDEO_INFERENCE = True`로 설정하세요. Colab에서 영상 하나를 업로드하거나 `VIDEO_SOURCE`에 Drive 또는 로컬 경로를 입력하세요. 탐지 결과가 표시된 무음 MP4를 실행 폴더에 저장합니다. `ffmpeg`가 있으면 H.264로 인코딩하고, 그 외에는 OpenCV로 MP4를 저장합니다.
- **실시간 카메라.** 카메라 및 창 접근이 가능한 로컬 Jupyter에서 `RUN_CAMERA_INFERENCE = True`와 `CAMERA_INDEX = 0`으로 시작하세요. 창을 닫으려면 `q` 또는 `Esc`를 누르세요. CPU에서도 추론할 수 있습니다.

학습된 모델 옆의 `inference.yaml`에서 저장된 입력 크기와 신뢰도 기준을 불러옵니다. 다른 체크포인트를 사용하려면 **Load Trained Model**의 `INFERENCE_MODEL_PATH`에 해당 경로를 입력하세요.

## Menu Detector와의 관계

Menu Detector는 원본 폴더 7개를 6개 클래스로 매핑합니다. 이미지를 224×224로 조정하고 ImageNet 정규화를 적용한 다음, 학습과 검증을 80/20으로 나눕니다. MobileNetV2의 마지막 분류기를 교체하고 Adam 및 `CrossEntropyLoss`로 전체 모델을 학습합니다. 검증 정확도가 개선될 때 가중치를 저장하고 업로드한 이미지의 상위 4개 클래스를 표시합니다. 이 노트북도 Drive와 `DATASET_PATH`부터 클래스 매핑, 분할, 사전 학습 가중치, 학습과 검증, 체크포인트 저장 및 추론의 순서로 구성됩니다. 두 노트북 모두 대문자 상수와 짧은 절 구분 주석을 사용합니다. YOLOv8s는 이미지 한 장에서 여러 표지판의 경계 상자와 클래스를 반환합니다. Ultralytics는 데이터 로딩, 상자·클래스·DFL 손실과 NMS를 처리합니다. [원본 Menu Detector 노트북](https://github.com/kazakov7/Computer-vision/blob/main/menu_detector_model.ipynb)

## 파일럿 결과

파일럿 YOLOv8s 모델은 CPU에서 416×416 입력과 배치 크기 8로 학습했습니다. Adam, 시드 42, `nbs=8`, `mosaic=0.10`, `fliplr=0.0`을 사용했습니다. COCO 가중치를 전이하면서 새 클래스 출력층 7개는 무작위로 초기화했습니다.

| 단계 | 최대 에폭 | 완료 에폭 | Adam 학습률 | Patience |
| --- | ---: | ---: | ---: | ---: |
| 워밍업 | 5 | 5 | 0.0010 | 0 |
| 전체 미세 조정 | 20 | 20 | 0.0001 | 8 |
| 직접 미세 조정 | 25 | 16 | 0.0010 | 8 |

### 검증

| 체크포인트 | 입력 | mAP50 | mAP50–95 | 정밀도 | 재현율 | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| COCO 전이 | 416 | 0.51% | 0.24% | 0.44% | 13.99% | 7.7 |
| 워밍업 | 416 | 29.94% | 18.46% | 24.72% | 50.90% | 10.4 |
| 단계적 미세 조정 | 416 | 36.81% | 22.38% | 32.44% | 40.39% | 11.4 |
| 직접 전체 미세 조정 | 416 | 46.17% | 25.23% | 52.38% | 48.45% | 11.4 |
| 단계적 미세 조정 | 640 | 47.30% | 28.93% | 45.94% | 46.35% | 5.4 |
| 직접 전체 미세 조정 | 640 | 41.98% | 24.01% | 55.68% | 39.43% | 4.3 |

두 전략은 같은 COCO 전이 체크포인트에서 시작했습니다. 416 px에서는 직접 미세 조정의 mAP50–95가 높았습니다. 640 px에서는 단계적 학습의 성능이 높아 해당 체크포인트를 배포용으로 저장했습니다. 직접 학습은 성능 개선 없이 8에폭이 지나 조기 종료되었습니다.

### 입력 크기 비교

| 체크포인트 | 입력 | mAP50 | mAP50–95 | 정밀도 | 재현율 | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 단계적 | 416 | 36.81% | 22.38% | 32.44% | 40.39% | 11.4 |
| 선택됨 | 640 | 47.30% | 28.93% | 45.94% | 46.35% | 5.4 |
| 단계적 | 960 | 30.32% | 19.58% | 34.38% | 28.68% | 2.1 |
| 단계적 | 1280 | 26.46% | 15.69% | 20.42% | 27.49% | 1.3 |

모든 검증에 같은 단계적 체크포인트를 사용했습니다. 배포 입력 크기는 640×640입니다.

### 테스트

| 체크포인트 | 입력 | mAP50 | mAP50–95 | 정밀도 | 재현율 | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| COCO 전이 | 640 | 3.72% | 1.08% | 15.62% | 10.48% | 4.1 |
| 단계적 미세 조정 | 640 | 35.04% | 23.91% | 52.11% | 27.01% | 4.6 |

테스트 분할은 프레임 11장, 경계 상자 27개입니다. FPS는 배치 크기 1인 CPU에서 측정했습니다. 테스트 데이터와 일부 클래스의 표본이 적어 개별 사례가 지표에 미치는 영향이 큽니다.

| 클래스 | 테스트 상자 | AP50 | AP50–95 | 매칭되지 않은 상자 |
| --- | ---: | ---: | ---: | ---: |
| chevron | 6 | 64.01% | 46.90% | 5 |
| guide_board | 7 | 37.30% | 22.41% | 5 |
| mandatory_sign | 3 | 61.79% | 43.43% | 1 |
| other_restriction | 1 | 12.44% | 7.46% | 0 |
| speed_limit | 5 | 60.24% | 41.02% | 1 |
| warning_triangle | 1 | 0.00% | 0.00% | 1 |
| yield | 4 | 9.50% | 6.16% | 4 |

혼동 행렬에서 `mandatory_sign` 사례 3개 중 2개가 `speed_limit`으로 예측되었습니다. `yield` 상자 4개와 `warning_triangle` 상자 1개에 대응하는 예측이 없었습니다. AP는 여러 신뢰도 기준에서 정밀도와 재현율을 종합합니다. 혼동 행렬은 신뢰도 0.25와 IoU 0.45를 기준으로 합니다.

샘플 결과는 KR-D 1560 프레임에서 예측한 내용을 보여줍니다. `results/example_source.csv`에 원본 프레임 정보가 있습니다. 실제 JPG와 12프레임 MP4에서 PyTorch 체크포인트를 시험했습니다. 카메라 처리 과정은 에뮬레이션으로 검증했습니다. 실제 프레임에서 ONNX Runtime으로 내보낸 모델을 검증했습니다. [추론 샘플](results/example_inference.jpg)

`results/`에는 클래스별 지표, 혼동 행렬, 분할별 상자 수 및 학습 로그가 있습니다. [평가 결과 파일](results/)
