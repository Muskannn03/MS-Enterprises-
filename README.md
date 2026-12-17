# M S Enterprises website
1. `npm install`, copy `.env.example` to `.env.local`, then `npm run dev`.
2. Email: create a Resend account, verify a sending domain, fill RESEND_API_KEY, ENQUIRY_FROM and ENQUIRY_TO.
3. WhatsApp: set NEXT_PUBLIC_WHATSAPP (rebuild after changing it).
4. Photos: add to public/images and set `image` in data/products.ts.
5. Deploy on Vercel with the same variables. Add rate limiting if the form gets spam.
