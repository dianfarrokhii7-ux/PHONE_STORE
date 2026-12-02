# OPEN WORLD LIFE — multiplayer prototype

یک نمونه اولیه قابل اجرا از بازی جهان‌باز آنلاین با نقشه و خودروی GLB ارسالی.

## امکانات پیاده‌سازی‌شده
- بارگذاری نقشه `city.glb` و مدل `zamyad.glb`
- محیط سه‌بعدی با کنترل WASD و دوربین سوم‌شخص
- ساخت ماشین هدیه برای هر حساب/دستگاه؛ مدل و حافظه گوشی به‌صورت تصادفی
- ماشین‌های دیگر به‌صورت مدل‌های اولیه سه‌بعدی (قابل تعویض با GLB نهایی)
- همگام‌سازی بازیکن‌ها و ماشین‌ها با Socket.IO
- سوار شدن راننده و سرنشین روی ماشین دو نفره
- رابط گوشی با Instagram، iMessage، App Store، Settings و Search
- پست، استوری، لایک و کامنت؛ افزودن مخاطب با شماره و پیام مستقیم آنلاین
- ذخیره اطلاعات پایه پروفایل، پست‌ها و مخاطبین در فایل JSON سرور

## اجرا در سیستم
نیازمند Node.js 20 یا جدیدتر:

```bash
npm install
```

ترمینال اول (سرور):

```bash
npm run server
```

ترمینال دوم (رابط بازی):

```bash
npm run dev
```

سپس آدرس نمایش‌داده‌شده توسط Vite را باز کن. برای چندنفره، همه بازیکن‌ها باید به یک آدرس سرور قابل دسترسی وصل شوند.

## استقرار روی Render
- این پروژه برای سرویس Render از نوع **Web Service** آماده شده است.
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- در Render متغیر `NODE_VERSION` را روی `20` یا جدیدتر تنظیم کن.
- دیسک پایدار را روی مسیر `/opt/render/project/src/data` متصل کن تا اطلاعات JSON در ری‌استارت باقی بماند.

## اتصال GitHub و انتشار
مخزن GitHub باید توسط مالک حساب ساخته شود و سپس این پوشه push شود. بعد از اتصال مخزن به Render، تنظیمات بالا را وارد کن. این محیط به حساب GitHub یا Render شما دسترسی ندارد و چیزی را بدون مجوز شما منتشر نمی‌کند.

## مواردی که برای نسخه کامل لازم است
این نسخه Prototype است، نه محصول نهایی. برای انتشار عمومی باید احراز هویت امن، پایگاه‌داده دائمی (PostgreSQL)، ذخیره پیام‌ها و رسانه‌ها، فیلتر و گزارش محتوا، ضدتقلب، محدودیت نرخ، سیستم مالکیت ماشین، فیزیک بهتر، صندلی و انیمیشن، صدا، بهینه‌سازی موبایل و تست بار اضافه شود. جستجوی گوشی فعلاً نمایشی است و پیام‌های خصوصی در این نسخه فقط در زمان آنلاین بودن گیرنده تحویل داده می‌شوند.

## Update: rendering and controls
- Converted the city's legacy specular-glossiness material to core glTF metallic-roughness while preserving its embedded diffuse texture.
- Fixed the player network identity field so the client receives a valid player ID and enables movement.
- Added touch joystick, swipe camera controls, and an on-screen enter/exit action.
- Added device-aware renderer quality settings and reduced mobile GPU load.
