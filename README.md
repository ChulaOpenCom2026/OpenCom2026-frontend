# OpenCom2026-frontend

Frontend สำหรับเว็บไซต์งาน OpenCom 2026

## Tech stack

- Next.js — App Router
- React
- TypeScript
- Tailwind CSS
- ESLint

## Requirements

- Node.js 26.13.0
- npm
- ใช้ npm และเก็บ package-lock.json ร่วมกันใน repository

## Local development

หลัง clone repository ให้เปิด Terminal ในโฟลเดอร์โปรเจกต์

สำหรับเครื่องที่ใช้ nvm:

```bash
nvm install
nvm use
```

ติดตั้ง dependencies ตาม lockfile:

```bash
npm ci
```

เปิด development server:

```bash
npm run dev
```

เปิด URL ที่ Terminal แจ้ง โดยปกติคือ http://localhost:3000

ระหว่างพัฒนาให้ใช้ npm run dev เพื่อดูการเปลี่ยนแปลงหลัง Save

## Checks

ตรวจโค้ด:

```bash
npm run lint
```

สร้าง production build:

```bash
npm run build
```

ทดลองรัน production build:

```bash
npm run start
```

npm run start ใช้ผลจาก build ล่าสุด และไม่อัปเดตตามการแก้ source อัตโนมัติ

## Project structure

- src/app/ — หน้าเว็บ, layout และ CSS ของแอป
- public/ — รูปภาพและไฟล์สาธารณะ
- @/* — import alias ที่อ้างถึง src/*

## Current scope

โครงตั้งต้นและหน้าแรกสำหรับทดสอบ ยังไม่ได้เชื่อม Backend API