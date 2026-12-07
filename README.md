# YUIM — Investitsiya boshqaruv tizimi (test versiya)

Birgalikdagi faoliyat (oddiy shirkat shartnomasi) asosida bizneslarga investitsiya kiritish jarayonini boshqaruvchi AI integratsiyali tizim. Hozircha **faqat tashqi tomoni (frontend)**, ma'lumotlar test uchun to'qilgan va brauzerda saqlanadi.

## Ishga tushirish

```
npm install
npm run dev
```

Brauzerda: http://localhost:5173 (yoki terminal ko'rsatgan manzil). Kirishda rolni tanlang; yuqoridagi ro'yxatdan rolni istalgan payt almashtirish mumkin. ↺ tugmasi test ma'lumotlarini boshlang'ich holatga qaytaradi.

## Jarayon

Yangi ariza → Qo'mitalar ko'rigi (Komplayens + Investitsiya, parallel) → Yuridik ekspertiza → Shartnoma imzolash → Moliyalashtirildi (monitoring) → Yakunlandi

## Rollar

Administrator · Loyiha menejeri · Komplayens qo'mitasi · Investitsiya qo'mitasi · Yuridik xizmat · Ichki audit · Bosh buxgalter · Yordamchi buxgalter 1 · Yordamchi buxgalter 2 · Investor · Ijrochi sherik (biznes)

### Buxgalteriya vakolatlari

| Akkaunt | Ko'radi | Bajaradi |
|---|---|---|
| Bosh buxgalter (G. Abdullayeva) | Buxgalteriya hujjatlari, o'tkazmalar, buxgalteriya jurnali, shartnomalar, monitoring, foyda taqsimoti, investorlar | Sverka va to'lovlarni tasdiqlaydi yoki izoh bilan qaytaradi |
| Yordamchi buxgalter 1 (M. Ergasheva) va 2 (J. Nazarov) — vakolati bir xil | Buxgalteriya hujjatlari, o'tkazmalar, shartnomalar, monitoring, foyda taqsimoti, investorlar | Oylik hisobotni sverka qiladi, to'lov topshirig'ini tayyorlaydi, tasdiqlangan to'lovni «o'tkazildi» deb belgilaydi |

To'rt ko'z tamoyili: yordamchi tekshiradi, bosh buxgalter tasdiqlaydi. Buxgalterlar arizalar va qo'mita qarorlarini ko'rmaydi. Admin va Ichki audit buxgalteriyani faqat ko'radi.



## Tuzilma

- `src/data/` — turlar, test ma'lumotlari, investitsiya siyosati
- `src/ai/analyze.ts` — AI tahlili (hozircha qoidaga asoslangan soxta model; keyin haqiqiy AI bilan almashtiriladi)
- `src/store.tsx` — holat va jarayon mantig'i (keyin backend API bilan almashtiriladi)
- `src/pages/` — sahifalar

## Terminologiya qoidasi

Faqat O'zbekiston qonunchiligidagi yuridik terminlar ishlatiladi (oddiy shirkat shartnomasi, investor, ijrochi sherik, foyda taqsimoti, komplayens, ichki audit). Diniy terminlar ishlatilmaydi.
