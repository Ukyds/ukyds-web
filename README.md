# Web de UKYDS

- `web/`: la web tal y como se publica en https://ukyds.pages.dev (modo de envío real).
- Cada cambio que llega a la rama `main` se publica solo en Cloudflare Pages (proyecto `ukyds`)
  mediante `.github/workflows/publicar.yml`.
- Las claves `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` se guardan en
  Settings → Secrets and variables → Actions. No se escriben nunca en el código.
