# Korean Traffic Sign Detector dashboard

React va Three.js interfeysida Koreya yo‘l belgilarini rasm va videoda tekshirish. Rasm/MP4 yuklash, haqiqiy namunalar, confidence filtri va sinflar bo‘yicha baholash mavjud.

## Lokal ishga tushirish

Node.js 22.12 yoki yangirog‘ini ishlating.

```bash
npm ci
npm run dev
```

Production build uchun `npm run build` buyrug‘ini ishga tushiring. Statik hostingga `dist/` katalogi joylanadi.

## Model va video

Brauzer Drive’dagi PyTorch checkpointdan eksport qilingan ONNX modelini ishlatadi. `npm run dev` va `npm run build` repo ildizidagi ONNX faylini tekshiradi va `public/model/` uchun oltita bo‘lak tayyorlaydi. Brauzer shu bo‘laklardan aynan 44 728 417 baytli ONNX faylini yig‘adi. `public/data/model.json` modelning SHA-256, sinf tartibi va inference sozlamalarini saqlaydi. Birinchi tahlilda model hamda WebAssembly runtime yuklanadi. Inferenceni Web Worker bajaradi. Yuklangan media brauzer ichida qayta ishlanadi.

Model inputi 640×640. Tasvir RGB va 0–1 oralig‘iga normallanadi. Letterbox’dan keyin model chiqishida class-aware NMS (IoU 0,70) ishlaydi. Dashboard boshlang‘ich confidence qiymati 25%. Video tahlili to‘rtta kadr/soniya bo‘yicha interpolatsiyasiz bbox ko‘rsatadi. Fayl limiti 64 MB, video davomiyligi 30 soniyagacha.

Namuna rasmining natijasi va videoning 16 tahlil kadri bir xil ONNX modelida hisoblangan. **Tahlil qilish** brauzerda modelni qayta ishga tushiradi. Natijalar bo‘limi asl pilot tajribaning CSV fayllarini ishlatadi.

## Media manbasi

KR-D 1560-rasm, KR-D 1548–1643 videoklippi va KR-N 360 fon kadri Kwangyong Lim, Yongwon Hong, Yeongwoo Choi va Hyeran Byun e’lon qilgan [Traffic Sign Recognition Testsets](https://doi.org/10.6084/m9.figshare.4597795.v1) kolleksiyasidan. Asl kadrlar [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) litsenziyasida. Video MP4 sifatida kodlangan. Three.js sahnasi dashboard uchun yaratilgan vizual kompozitsiya.
