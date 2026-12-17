"""Genera docs/creditos.html desde datos/img/fondos/creditos.json.
Uso: python3 scripts/creditos.py  (ejecutar al agregar o cambiar fotos)"""
import json, html
NOMBRES = {'tour':'Tours','feriado':'Feriados','otro':'Otros','familia':'Familia','playa':'Playa','ano-nuevo':'Año Nuevo','navidad':'Navidad'}
c = json.load(open('datos/img/fondos/creditos.json'))
filas = ''.join(
  f'<tr><td>{html.escape(NOMBRES.get(k,k))}</td><td><a href="{html.escape(v["page"])}">{html.escape(v["title"])}</a></td>'
  f'<td>{html.escape(v["artist"])}</td><td>{html.escape(v["lic"])}</td></tr>\n' for k, v in sorted(c.items()))
open('docs/creditos.html','w').write(f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Créditos de fotos · Agenda Panamá</title>
<style>body{{margin:0;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0d1b2e}}
header{{background:#0a4fa3;color:#fff;padding:28px 20px}}header h1{{margin:0;font-size:28px}}
main{{max-width:820px;margin:0 auto;padding:20px}}table{{border-collapse:collapse;width:100%}}
td,th{{border-bottom:1px solid #d9e1ec;padding:8px;text-align:left;vertical-align:top}}a{{color:#0a4fa3;word-break:break-word}}</style></head>
<body><header><h1>Créditos de fotos · Photo credits</h1></header><main>
<p>Algunas imágenes de la app son fotos de <a href="https://commons.wikimedia.org">Wikimedia Commons</a> con licencia libre. Gracias a sus autores. Las fotos fueron recortadas. Las demás imágenes son ilustraciones propias.</p>
<p>Some images in the app are freely licensed photos from Wikimedia Commons (cropped). Thanks to their authors. The other images are our own illustrations.</p>
<table><tr><th>Sección</th><th>Foto</th><th>Autor</th><th>Licencia</th></tr>
{filas}</table>
<p>Licencias: <a href="https://creativecommons.org/licenses/by/2.0/deed.es">CC BY 2.0</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.es">CC BY-SA 3.0</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a></p>
</main></body></html>
''')
print('docs/creditos.html:', len(c), 'fotos')
