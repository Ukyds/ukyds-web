# Web de UKYDS

- `web/`: la web tal y como se publica (modo de envío real).
- Cada cambio que llega a la rama `main` se publica solo, mediante `.github/workflows/publicar.yml`, en:
  - **GitHub Pages** → https://ukyds.com (dominio propio; archivo `web/CNAME`). Sin límite de publicaciones y sin los bloqueos de LaLiga a Cloudflare.
  - **Cloudflare Pages** (proyecto `ukyds`) → https://ukyds.pages.dev, como copia.
- Las claves `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` se guardan en
  Settings → Secrets and variables → Actions. No se escriben nunca en el código.
