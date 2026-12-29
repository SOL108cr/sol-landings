# DNS de schooloflove.cl antes del cambio · mar 29-dic-2026, 14:25 (leído en Cloudflare)

Para volver a la web de Wix basta con dejar otra vez estos cuatro registros:

| Nombre | Tipo | Contenido | Proxy | TTL |
|---|---|---|---|---|
| schooloflove.cl | A | 185.230.63.186 | activado | Auto |
| schooloflove.cl | A | 185.230.63.171 | activado | Auto |
| schooloflove.cl | A | 185.230.63.107 | activado | Auto |
| www.schooloflove.cl | CNAME | cdn1.wixdns.net | activado | Auto |

Correo, no se toca:
- MX: aspmx.l.google.com (10), alt1 (20), alt2 (30), alt3 (40), alt4 (50)
- TXT: v=spf1 include:_spf.google.com a mx include:_spf.mlsend.com ~all, más los códigos de verificación de Google (2), Brevo y MailerLite.
- links.schooloflove.cl (A 34.91.249.129 y MX mail.litesrv.io), litesrv._domainkey, brevo1 y brevo2._domainkey.
