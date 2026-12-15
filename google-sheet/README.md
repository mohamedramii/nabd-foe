# ربط «نبض الجهاز» بـ Google Sheet

1. افتح ملف Google Sheet جديد، ومن القائمة: **الإضافات (Extensions) ← Apps Script**.
2. امسح الموجود، والصق محتوى `Code.gs`، واحفظ.
3. اختر الدالة `setup` واضغط **Run**، ووافق على الصلاحية. تظهر في السجل (Execution log) قيمة `NABD_TOKEN`.
4. **Deploy ← New deployment ← Web app**: الخانة Execute as = **Me**، والخانة Who has access = **Anyone**. انسخ الرابط المنتهي بـ `/exec`.
5. في Vercel (مشروع مستقل لهذا الفولدر): **Settings ← Environment Variables**، أضف `NABD_SCRIPT_URL` (الرابط) و`NABD_TOKEN` (الرمز)، ثم **Redeploy**.

النتائج: من قائمة **نبض الجهاز ← تحديث النتائج** داخل الملف.
عند تعديل السكربت لاحقًا: Deploy ← Manage deployments ← Edit ← New version، فيبقى الرابط نفسه.
