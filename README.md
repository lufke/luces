el Knil (y Gatil)

# KatNil

App React (Vite + MUI) con Supabase para Luces (puente IoT), Despensa y Mascotas.

## Desarrollo

```bash
npm ci
npm run dev
```

Crea un `.env` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (ver `.env.example`).

## Producción en la Raspberry (knil.local)

La app se sirve con `serve.mjs` (Node): archivos de `dist/`, rutas SPA y
proxy `/bridge-api` al puente `http://192.168.1.48:8765`.

- URL: <http://knil.local:8080>
- Repo en la Pi: `/home/pipechela/katnil`
- Servicio: `web-luces.service` (systemd, arranca al boot)

Actualizar:

```bash
ssh knil.local
cd ~/katnil
git pull
npm ci
npm run build
sudo systemctl restart web-luces
```

Logs: `journalctl -u web-luces -f`
