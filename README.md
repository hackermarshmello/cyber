# 🔐 Cyber CTF — Kiberxavfsizlik O'quv Platformasi

Kiberxavfsizlik asoslarini o'yin tarzida o'rgatuvchi interaktiv CTF (Capture The Flag) platformasi.

## 🎯 Bosqichlar

| Daraja | Shifrlash | Buyruq |
|--------|-----------|--------|
| 1 | Base64 | `decode <matn>` |
| 2 | Hex | `hexdecode <matn>` |
| 3 | ROT13 | `rot13 <matn>` |
| 4 | Teskari Base64 | `rev <matn>` → `decode <matn>` |
| 5 | Ikki karra Base64 | `decode` → `decode` |
| 6 | Caesar+7 | `caesar7 <matn>` |

## 🚀 Ishga tushirish

```bash
npm install
npm run dev
```

## 🌐 Deploy (Vercel)

```bash
npm run build
```

Vercel'ga ulang — avtomatik deploy bo'ladi.

## 🛠 Texnologiyalar

- React 18 + Vite
- Framer Motion
- xterm.js (terminal emulator)
- Tailwind CSS
