# Korean Traffic Sign Detector

Janubiy Koreya yo‘l belgilarini tasvirda topish va turini aniqlash uchun YOLOv8s loyihasi. Bitta kadrda bir nechta belgi bo‘lishi mumkin. Har bir prediction uchun bbox, sinf nomi va confidence chiqadi.

## React dashboard

React va Three.js dashboardda yo‘l belgilari rasmlar va qisqa videolarda aniqlanadi. Baholash grafiklari `results/` dagi pilot testdan olingan. Dashboard repo ildizidagi ONNX modelidan foydalanadi. Birinchi ishga tushirishdan oldin Node.js 22.12 yoki yangirog‘ini o‘rnating.

```bash
cd dashboard
npm ci
npm run dev
```

Statik build uchun `npm run build` buyrug‘ini ishlating. [Dashboard yo‘riqnomasi](dashboard/README.md) · [Dizayn ko‘rinishi](dashboard/preview.jpg)

## Repo tarkibi

| Fayl | Vazifasi |
| --- | --- |
| [korean_traffic_detector.ipynb](korean_traffic_detector.ipynb) | Trening, validatsiya, test va inference |
| [korean_traffic_detector.pt](korean_traffic_detector.pt) | PyTorch checkpoint |
| [korean_traffic_detector.onnx](korean_traffic_detector.onnx) | Brauzer va ONNX Runtime uchun model |
| [archives/korean_traffic_signs.zip](archives/korean_traffic_signs.zip) | 111 ta rasmli YOLO dataset |
| [results/](results/) | Metrikalar, confusion matrix va sinov kadri |
| [dashboard/](dashboard/) | React, Three.js va WebAssembly inference |

## Colab’da ishga tushirish

- **Tayyor modelni sinash.** Notebookni Colab’da oching va 1-bo‘limdagi cell’larni bajaring. **Mount Drive** bosqichida loyiha joylashgan Google hisobiga ruxsat bering. 12-bo‘limdagi **Load Trained Model** cell’i Drive’dagi `korean_traffic_detector.pt` ni avtomatik yuklaydi. **Upload & Predict Images** yoki **Upload & Predict Video** cell’idagi katakchani belgilang va ishlating.
- **Qayta o‘qitish.** `MyDrive/korean_traffic_detector/archives/korean_traffic_signs.zip` arxivini notebook o‘zi ochadi. **Runtime → Change runtime type → GPU** ni tanlab, bo‘limlarni tartibda ishlating. Har bir ishga tushirish uchun `MyDrive/korean_traffic_detector/runs/<run_id>/` ichida alohida natijalar papkasi yaratiladi.
- **Lokal Jupyter.** `requirements.txt` paketlarni ko‘rsatadi. PyTorch va torchvision’ni qurilmaga mos juftlikda o‘rnating. Notebook repo ildizida ishga tushirilganda `archives/` ichidagi dataset ZIP’ini yuklaydi. `%pip` cell’i Colab’dagi PyTorch’ni saqlab, Ultralytics va eksport paketlarini o‘rnatadi.

## Dataset

**Korean Traffic Signs pilot** 111 ta kadr va 255 ta qo‘lda chizilgan bbox’dan iborat. Kwangyong Lim, Yongwon Hong, Yeongwoo Choi va Hyeran Byun e’lon qilgan *Traffic Sign Recognition Testsets* to‘plamidan Koreyadagi `KR-D` (kunduz) va `KR-N` (tun) videokadrlari olindi. Asl JPG fayllari saqlandi va nomlari notebook sxemasiga moslandi. Litsenziya CC BY 4.0. ZIP ichidagi `source_manifest.csv` har bir JPG’ni asl kadr raqami va SHA-256 bilan bog‘laydi. [Figshare nashri](https://doi.org/10.6084/m9.figshare.4597795.v1) · [Tadqiqot maqolasi](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0173317) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

| YOLO ID | Sinf | Mazmuni |
| ---: | --- | --- |
| 0 | chevron | Burilish yo‘nalishi ko‘rsatkichi |
| 1 | guide_board | Marshrut va yo‘l yo‘nalishi ko‘rsatkichlari |
| 2 | mandatory_sign | Piyoda, velosiped va majburiy yo‘nalish belgilari |
| 3 | other_restriction | To‘xtashga yoki yo‘nalishga oid taqiqlovchi belgilar |
| 4 | speed_limit | Aylana shaklidagi maksimal tezlik belgisi |
| 5 | warning_triangle | Uchburchak ogohlantirish belgisi |
| 6 | yield | Yo‘l bering belgisi |

Pilotda ketma-ket kadrlar 23 ta vaqt blokiga guruhlandi. Asl videodagi takroriy parchalar va bir ehtimoliy takroriy kunduzgi kadr chiqarildi. Train, validation va test biror blok yoki aynan bir xil dekodlangan kadrni bo‘lishmaydi. GPS va yo‘nalish ID’lari mavjud bo‘lmagani sababli turli bloklar ayrim joylardan qayta o‘tgan bo‘lishi mumkin. Mayda va noaniq belgilar annotatsiyada o‘tkazib yuborilgan bo‘lishi mumkin.

| Split | Rasm | Kunduz | Tun | Guruh | Sinf |
| --- | ---: | ---: | ---: | ---: | ---: |
| Train | 77 | 51 | 26 | 12 | 7 |
| Validation | 23 | 14 | 9 | 8 | 7 |
| Test | 11 | 8 | 3 | 3 | 7 |

### AI Hub #181 bilan kengaytirish

AI Hub’ning `도로환경 파노라마 이미지` datasetida Seoul atrofidagi JPG crop’lar va JSON annotatsiyalar mavjud. Alohida belgilar `class_code` orqali olinadi. Mos JPG va JSON’larni loyiha papkasidagi `raw/` ichiga oching yoki **Gather Image / JSON Pairs** cell’idagi `DATASET_FOLDER` ga ochilgan papkaning yo‘lini yozing. Alohida manba va label ZIP’larini ishlatish uchun `archives/` ga ikkalasini joylang va pilot ZIP’ini boshqa papkaga ko‘chiring. [AI Hub #181 va bbox sxemasi](https://www.aihub.or.kr/aihubdata/data/view.do?currMenu=115&dataSetSn=181&topMenu=100)

- **Download.** Portalda login qiling va #181 sahifasida datasetga ariza bering. Namuna tugmasi ham login talab qiladi. To‘liq download tasdiqlangach, **파일 목록 (API 다운로드)** bo‘limidan mos manba va label arxivlarini tanlang. Linux’da rasmiy AI Hub Shell orqali `-mode l -datasetkey 181` bilan ro‘yxatni ko‘rish va `-mode d -datasetkey 181 -filekey <filekey> -aihubapikey <key>` bilan alohida arxivni olish mumkin. API kalitni notebook yoki repoga yozmang. [AI Hub Shell](https://aihub.or.kr/devsport/apishell/list.do)
- **Litsenziya.** AI Hub’ning o‘z datasetdan foydalanish siyosati tatbiq etiladi. AI model o‘qitish uchun R&D ruxsati, NIA atributsiyasi va uchinchi tomonga uzatish bo‘yicha shartlar bor. Koreyadan tashqarida foydalanish yoki olib chiqish uchun provayder va NIA bilan alohida kelishuv talab qilinadi. Drive va Colab akkauntingiz ushbu shartlarga mos bo‘lsa, datasetni shu muhitga joylang. [AI Hub foydalanish siyosati](https://aihub.or.kr/intrcn/guid/usagepolicy.do)

## Data pipeline

Arxivda asl JPG, notebookga mos JSON va tayyor YOLO TXT fayllari bor. ZIP’ni ochib, ichidagi `data.yaml` faylining to‘liq yo‘lini Ultralytics’ga berish mumkin. Loyiha ildizidagi `data.yaml` Colab’da `/content/korean_traffic_signs` ga ochilgan pilot uchun. Notebook arxivdan JPG va JSON fayllarini olib, vaqtinchalik papkada alohida YOLO dataset va `data.yaml` yaratadi.

Rasm va JSON kengaytmasiz nomi orqali juftlanadi. Rasm o‘lchami, JSON’dagi `filename`, guruh, `class_code`, bbox chegaralari va dublikat kadrlar tekshiriladi. Bbox uchun X va Y koordinatalarining min/max qiymatlari, polygon uchun tashqi to‘rtburchak olinadi. YOLO TXT har bir bbox uchun bitta normallashgan qator saqlaydi.

```text
<yolo_id> <x_center> <y_center> <width> <height>
```

`class_mapping.csv` manba kodini YOLO ID bilan bog‘laydi. `class_distribution.csv` split va sinflardagi bbox sonini ko‘rsatadi. `split_manifest.csv` guruh va dekodlangan kadr hashini saqlaydi. `data_issues.csv` juftsiz, buzilgan, mos kelmaydigan yoki dublikat fayllarni ko‘rsatadi.

## Training va baholash

| Bosqich | Og‘irliklar | Backbone | Epoch | Adam learning rate |
| --- | --- | --- | ---: | ---: |
| Warm-up | COCO transfer va yangi sinf chiqishlari | Muzlatilgan | 10 | 0.001 |
| Full fine-tuning | Warm-up `best.pt` | Ochiq | 50 gacha | 0.0001 |
| Direct, ixtiyoriy | Warm-up bilan bir xil boshlang‘ich og‘irliklar | Ochiq | 60 gacha | 0.001 |

Standart training `imgsz=640` va `batch=16`. GPU xotirasi 12 GiB’dan kam bo‘lsa batch 8 ga tushadi. CUDA xotirasi yetmasa 4 gacha tushiring. Standart Stage 2 va direct konfiguratsiyasida `patience=12`. Train augmentatsiyada ikkala flip ham o‘chirilgan. Horizontal flip o‘ngga va chapga yo‘nalish sinflarini chalkashtirishi mumkin. [Ultralytics Train](https://docs.ultralytics.com/modes/train/) · [YOLOv8](https://docs.ultralytics.com/models/yolov8/)

- **Validation.** COCO transferdan keyin yangi sinflari hali o‘qitilmagan baseline, warm-up va staged checkpointlar baholanadi. `RUN_DIRECT_TRAINING` yoqilsa, bir xil boshlang‘ich og‘irlik va maksimal epoch byudjeti bilan direct run ham qo‘shiladi. Strategiyalar learning rate jadvali va optimizer restarti bo‘yicha farqlanadi.
- **Optimization.** 640, 960 va 1280 bir xil checkpointning inference o‘lchamlari sifatida validation’da solishtiriladi. Eng yaxshi mAP50–95 dan 1 foiz punkt ichida qolgan variantlar orasida tezrog‘i olinadi. GPU’da solishtirish standart yoqilgan. Val’da FP16 tezroq va aniqlik farqi 0.2 foiz punkt ichida bo‘lsa, tanlangan GPU konfiguratsiyasi inference uchun saqlanadi.
- **Test.** Tanlovlar tugagach, baseline va yakuniy checkpoint bir xil test sharoitida o‘lchanadi. `test_metrics.csv` mAP50, mAP50–95, precision, recall va batch-1 FPS’ni saqlaydi. FPS preprocessing, forward va NMS vaqtiga asoslanadi. O‘lchov video I/O va bbox chizish vaqtini qamramaydi. `test_per_class.csv` va confusion matrix qaysi sinflar topilmayotgani yoki bir-biri bilan almashayotganini ko‘rsatadi. [Ultralytics Val](https://docs.ultralytics.com/modes/val/)

## Image, video va kamera

- **Image.** Modelni yuklang va `RUN_IMAGE_INFERENCE = True` qo‘ying. Colab fayl tanlash oynasini ochadi. Lokal Jupyter’da `IMAGE_FILES` ro‘yxatini to‘ldiring.
- **Video.** `RUN_VIDEO_INFERENCE = True` qo‘ying. Colab upload orqali bitta video tanlang yoki `VIDEO_SOURCE` da Drive/lokal yo‘lni bering. Belgilangan MP4 run papkasiga saqlanadi. H.264 uchun `ffmpeg` ishlatiladi, u mavjud bo‘lmasa OpenCV MP4 saqlanadi. Video chiqishida audio bo‘lmaydi.
- **Live camera.** Kamera va grafik oynaga ruxsati bor lokal Jupyter kernelida `RUN_CAMERA_INFERENCE = True` qo‘ying. `CAMERA_INDEX = 0` dan boshlang. Oynadan `q` yoki `Esc` bilan chiqing. GPU kerak bo‘lmasa CPU ishlaydi.

Tayyor model yonidagi `inference.yaml` saqlangan inference o‘lchami va confidence qiymatini yuklaydi. Boshqa checkpoint uchun **Load Trained Model** cell’idagi `INFERENCE_MODEL_PATH` maydonini to‘ldiring.

## Menu Detector bilan bog‘lanishi

Menu Detector yettita manba papkasini oltita sinfga xaritalaydi. U tasvirni 224×224 ga keltiradi, ImageNet bo‘yicha normalizatsiya qiladi va 80/20 train/validation split ishlatadi. MobileNetV2’ning oxirgi classifier qatlami almashtirilgan. Adam va `CrossEntropyLoss` butun modelni yangilaydi. Validation accuracy yaxshilanganda og‘irliklar saqlanadi, yuklangan rasm uchun top-4 sinf ko‘rsatiladi. Yangi notebook ham Drive → `DATASET_PATH` → sinf mapping → split → pretrained model → training/validation → saqlash → inference tartibida yozilgan. O‘sha uslubdagi katta harfli konstantalar va qisqa section commentlari saqlangan. YOLOv8s detektori bitta rasmda bir nechta belgi uchun bbox va sinf qaytaradi. Ultralytics loader, box/class/DFL loss va NMS’ni boshqaradi. [Original Menu Detector](https://github.com/kazakov7/Computer-vision/blob/main/menu_detector_model.ipynb)

## Pilot natijalari

Pilot YOLOv8s CPU’da 416×416 input va batch 8 bilan o‘qitildi. Adam, seed 42, `nbs=8`, `mosaic=0.10` va `fliplr=0.0` ishlatildi. COCO transferda yangi yetti sinf chiqishlari tasodifiy boshlanadi.

| Bosqich | Maksimal epoch | Bajarilgan epoch | Adam LR | Patience |
| --- | ---: | ---: | ---: | ---: |
| Warm-up | 5 | 5 | 0.0010 | 0 |
| Full fine-tuning | 20 | 20 | 0.0001 | 8 |
| Direct | 25 | 16 | 0.0010 | 8 |

### Validation

| Checkpoint | Input | mAP50 | mAP50–95 | Precision | Recall | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| COCO transfer | 416 | 0.51% | 0.24% | 0.44% | 13.99% | 7.7 |
| Warm-up | 416 | 29.94% | 18.46% | 24.72% | 50.90% | 10.4 |
| Staged fine-tuning | 416 | 36.81% | 22.38% | 32.44% | 40.39% | 11.4 |
| Direct full fine-tuning | 416 | 46.17% | 25.23% | 52.38% | 48.45% | 11.4 |
| Staged fine-tuning | 640 | 47.30% | 28.93% | 45.94% | 46.35% | 5.4 |
| Direct full fine-tuning | 640 | 41.98% | 24.01% | 55.68% | 39.43% | 4.3 |

Ikkala strategiya bir xil COCO transfer checkpointidan boshlandi. 416 px’da direct run yuqoriroq mAP50–95 ko‘rsatdi. 640 px’da staged run oldinga chiqdi va shu checkpoint saqlandi. Direct run’da early stopping sakkiz epoch yaxshilanish bo‘lmagach ishga tushdi.

### Kirish o‘lchami

| Checkpoint | Input | mAP50 | mAP50–95 | Precision | Recall | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Staged | 416 | 36.81% | 22.38% | 32.44% | 40.39% | 11.4 |
| Tanlangan | 640 | 47.30% | 28.93% | 45.94% | 46.35% | 5.4 |
| Staged | 960 | 30.32% | 19.58% | 34.38% | 28.68% | 2.1 |
| Staged | 1280 | 26.46% | 15.69% | 20.42% | 27.49% | 1.3 |

Bir xil staged checkpoint uchun validatsiya o‘lchovlari. Deployment uchun 640×640 tanlandi.

### Test

| Checkpoint | Input | mAP50 | mAP50–95 | Precision | Recall | FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| COCO transfer | 640 | 3.72% | 1.08% | 15.62% | 10.48% | 4.1 |
| Staged fine-tuning | 640 | 35.04% | 23.91% | 52.11% | 27.01% | 4.6 |

Test 11 ta kadr va 27 ta bbox’dan iborat. FPS CPU’da batch 1 bilan o‘lchandi. U dekodlash, video yozish va bbox chizish vaqtini hisobga olmaydi. Kichik test va ayrim sinflardagi kam namuna natijalarga sezilarli ta’sir qiladi.

| Sinf | Test bbox | AP50 | AP50–95 | Mos kelmagan bbox |
| --- | ---: | ---: | ---: | ---: |
| chevron | 6 | 64.01% | 46.90% | 5 |
| guide_board | 7 | 37.30% | 22.41% | 5 |
| mandatory_sign | 3 | 61.79% | 43.43% | 1 |
| other_restriction | 1 | 12.44% | 7.46% | 0 |
| speed_limit | 5 | 60.24% | 41.02% | 1 |
| warning_triangle | 1 | 0.00% | 0.00% | 1 |
| yield | 4 | 9.50% | 6.16% | 4 |

Confusion matrix’da uchta `mandatory_sign` misolidan ikkitasi `speed_limit` sifatida aniqlangan. To‘rtta `yield` bbox’i va bitta `warning_triangle` bbox’i mos prediction olmagan. AP bir nechta confidence chegarasidagi precision–recall natijalarini jamlaydi. Confusion matrix esa confidence 0.25 va IoU 0.45 bo‘yicha hisoblangan.

`results/example_inference.jpg` testdagi KR-D 1560-kadr uchun model chiqishi. Uning asl kadrga bog‘lanishi `results/example_source.csv` da. PyTorch modeli haqiqiy JPG va 12 kadrli MP4 bilan tekshirildi. Jonli kamera oqimi emulyatsiyada sinovdan o‘tkazildi.

`results/` ichida har bir sinf metrikalari, confusion matrix, split bo‘yicha bbox sonlari va epoch loglari bor. `korean_traffic_detector.pt` PyTorch checkpointi. `korean_traffic_detector.onnx` eksporti ONNX Runtime’da haqiqiy kadr bilan tekshirildi.
