# Aurora Prism — Jewelry Living Space (Elite Demo)

This is a **Jewelry-only Living Space** demo that feels like a futuristic product room.

## What makes it “never existed”
✅ Trust Receipt: a structured purchase confidence proof generated after each acceptance event  
✅ Emotional Pulse: real-time confidence signal that becomes part of the room’s decision record  
✅ Expert sign-off gating: checkout unlock requires Owner + Expert acceptance  
✅ AR 3D: “place in room” enabled via model-viewer AR  
✅ Concierge AI: generates a high-end narrative summary (optional via Ollama)

## Run locally

**Windows (easiest):**

1. **Backend** — Double-click **`start-backend.cmd`** in the project folder. A terminal will open; leave it open until you see `Backend running on http://localhost:3000`.
2. **Frontend** — In a separate terminal:
   ```powershell
   cd frontend
   npm run dev
   ```
   Then open: http://localhost:5173

**Mac/Linux:**
```bash
chmod +x run-all.sh
./run-all.sh
```

- Frontend: http://localhost:5173  
- Backend: http://localhost:3000 (must be running for signup/login)

## Communication module (video call)
The **Communication** space includes a LiveKit-based video call. To enable it, add to `backend/.env`:
```env
LIVEKIT_URL=wss://your-livekit-server
LIVEKIT_API_KEY=your-api-key
LIVEKIT_API_SECRET=your-api-secret
```
Get credentials at [livekit.io](https://livekit.io). Without these, "Join video call" will show a configuration message.

## Stripe checkout (optional)
Edit `backend/.env`:
```env
PAYMENTS_PROVIDER=stripe
STRIPE_SECRET_KEY=sk_test_xxx
```
