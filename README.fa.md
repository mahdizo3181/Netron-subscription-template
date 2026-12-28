# قالب اشتراک NetRon برای PasarGuard

قالب صفحه اشتراک واکنش‌گرا با تم اختصاصی **نارنجی و روباه خطی NetRon** برای پنل **PasarGuard**.

## ویژگی‌ها

- هویت بصری اختصاصی **NetRon** با تم نارنجی (`#FF6B00` → `#FFB347`) و نماد روباه خطی
- حالت تاریک پیش‌فرض (`#0F0F11`) و حالت روشن کرمی (`#FBF7F2`)
- کارت وضعیت شیشه‌ای با هاله ملایم گوشه مطابق وضعیت: **فعال** (نارنجی)، **در انتظار** (بنفش)، **محدود** (قرمز)، **منقضی** (رز)، **غیرفعال** (خاکستری)
- بنر یادآوری عمومی برای به‌روزرسانی روزانه لینک اشتراک (مناسب استفاده همزمان نمایندگان، بدون لینک کانال)
- نمایش اعلان و لینک پشتیبانی به‌صورت خودکار از هدرهای پنل پاسارگاد
- نمودار مصرف ۶ بازه‌ای با رنگ‌بندی نارنجی
- لیست کانفیگ‌ها همراه با لینک `SUB` برجسته، کپی یک‌کلیکی، کد QR (با کپی Base64) و دانلود `.conf` برای WireGuard
- آکاردئون برنامه‌های کلاینت با تشخیص خودکار سیستم‌عامل کاربر
- پشتیبانی کامل از زبان‌های `fa` (پیش‌فرض)، `en`، `ru` و `zh`

## سازگاری

| نسخه قالب اشتراک | نسخه پنل PasarGuard |
| --- | --- |
| `v2` | `v3` |
| سایر نسخه‌ها | `v2`، `v1` |

## نصب سریع (پیشنهادی — از ریلیز گیت‌هاب)

> پیش از استفاده از این دستور، یک Release جدید در مخزن `mahdizo3181/Netron-subscription-template` منتشر کنید تا فایل‌های `index.html` و زبان‌ها توسط GitHub Actions ساخته و ضمیمه شوند.

```sh
curl -fsSL https://raw.githubusercontent.com/mahdizo3181/Netron-subscription-template/main/install.sh | sudo bash -s -- --lang fa
```

مقادیر معتبر `--lang`: `fa` (پیش‌فرض)، `en`، `zh`، `ru`  
مقادیر معتبر `--version`: `latest` (پیش‌فرض) یا یک تگ انتشار مثل `v1.0.0`

## نصب از سورس (بدون نیاز به Release)

```sh
git clone https://github.com/mahdizo3181/Netron-subscription-template.git
cd Netron-subscription-template
npm install --legacy-peer-deps
npm run build
sudo bash install.sh --file dist/index.html
```

یا با Bun:

```sh
bun install
bun run build
sudo bash install.sh --file dist/index.html
```

## نصب دستی

1. کپی فایل ساخته‌شده (`dist/index.html`) در سرور:

```sh
sudo mkdir -p /var/lib/pasarguard/templates/subscription
sudo cp dist/index.html /var/lib/pasarguard/templates/subscription/index.html
```

2. تنظیم مسیر قالب در فایل `/opt/pasarguard/.env`:

```dotenv
CUSTOM_TEMPLATES_DIRECTORY="/var/lib/pasarguard/templates/"
SUBSCRIPTION_PAGE_TEMPLATE="subscription/index.html"
```

3. راه‌اندازی مجدد پاسارگاد:

```sh
pasarguard restart
```

## شخصی‌سازی رنگ و زبان پیش‌فرض

این مقادیر را در فایل `.env` قرار دهید و دوباره build بگیرید:

```dotenv
VITE_FALLBACK_LANGUAGE=fa
VITE_PRIMARY_COLOR_LIGHT=#ea580c
VITE_PRIMARY_COLOR_DARK=#ff7a18
VITE_BORDER_RADIUS=0.9rem
```

## زبان‌های دیگر

- [English](README.md)
- [Русский (Russian)](README.ru.md)
- [中文 (Chinese)](README.zh.md)
