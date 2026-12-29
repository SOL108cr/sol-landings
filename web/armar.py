#!/usr/bin/env python3
"""Arma las páginas de schooloflove.cl en public/. Uso: python3 armar.py
Portada + hojas que responden una pregunta cada una (para buscadores y asistentes de IA).
Reglas: sin precios, sin «gratis», sin signos de apertura, nada de Satya o Navkiran que ellos no hayan confirmado."""
import json, re, html
D = 'https://www.schooloflove.cl'; HOY = '2026-12-29'; HOYT = '29 de diciembre de 2026'
FLE = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#c81e48" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13h15M14 6.5 20.5 13 14 19.5"/></svg>'
WA = 'https://wa.me/56983108065?text=' + 'Hola%20Satya%2C%20vengo%20de%20schooloflove.cl%20%F0%9F%99%8F'

ORG = {"@type": "Organization", "@id": D + "/#escuela", "name": "School of Love", "alternateName": ["School of Love, Satya y Navkiran", "SOL"], "url": D + "/", "logo": D + "/i/og.jpg", "image": D + "/i/og.jpg",
  "description": "Escuela espiritual de Satya Singh y Navkiran Kaur, con base en Cachagua, Chile. Enseña Kundalini Yoga, respiración, mantra, meditación y Divine Touch, su método propio, en español y en línea.",
  "email": "satya@schooloflove.cl", "telephone": "+56983108065", "founder": [{"@id": D + "/satya-y-navkiran#satya"}, {"@id": D + "/satya-y-navkiran#navkiran"}],
  "address": {"@type": "PostalAddress", "addressLocality": "Cachagua, Zapallar", "addressRegion": "Valparaíso", "addressCountry": "CL"}, "knowsLanguage": ["es", "en"],
  "knowsAbout": ["Kundalini Yoga", "Divine Touch", "pranayama", "respiración consciente", "mantra", "meditación"],
  "sameAs": ["https://www.instagram.com/schooloflove_sol/", "https://www.youtube.com/@schooloflove108"]}
SAT = {"@type": "Person", "@id": D + "/satya-y-navkiran#satya", "name": "Satya Singh", "jobTitle": "Profesor de Kundalini Yoga y cocreador de Divine Touch", "image": D + "/i/satya.webp", "url": D + "/satya-y-navkiran", "worksFor": {"@id": D + "/#escuela"}, "knowsAbout": ["Kundalini Yoga", "Hatha Yoga", "Divine Touch", "pranayama", "mantra"]}
NAV = {"@type": "Person", "@id": D + "/satya-y-navkiran#navkiran", "name": "Navkiran Kaur", "jobTitle": "Profesora de Kundalini Yoga y cocreadora de Divine Touch", "image": D + "/i/navkiran.webp", "url": D + "/satya-y-navkiran", "worksFor": {"@id": D + "/#escuela"}, "knowsAbout": ["Kundalini Yoga", "Divine Touch", "meditación"]}

def h(tag, t, cls=''):
    """Título con las semillas en granada (segunda capa de la letra)."""
    plano = re.sub('<[^>]+>', '', t)
    return f'<{tag} class="t {cls}" data-t="{html.escape(plano, quote=True)}">{t}</{tag}>'

def faq(ps):
    return '<section class="faq">' + ''.join(f'<div>{h("h2", q)}{"".join("<p>"+x+"</p>" for x in a.split("||"))}</div>' for q, a in ps) + '</section>'

def pie():
    return f'''<footer id="contacto"><div class="w">{h("p", "Satya y Navkiran", "firma")}<p>School of Love · Cachagua, Chile</p>
<p><a class="b" href="{WA}">Escribirle a Satya por WhatsApp</a></p>
<nav aria-label="Páginas"><a href="/satya-y-navkiran">Quiénes somos</a><a href="/divine-touch">Divine Touch</a><a href="/kundalini-yoga">Kundalini Yoga</a><a href="/formaciones-school-of-love">Formaciones</a><a href="/conciencia">La conciencia</a></nav>
<nav aria-label="Redes"><a href="https://www.instagram.com/schooloflove_sol/">Instagram</a><a href="https://www.youtube.com/@schooloflove108">YouTube</a><a href="mailto:satya@schooloflove.cl">satya@schooloflove.cl</a></nav>
<p class="chico">Si buscabas una página nuestra de antes y llegaste aquí, escríbenos y te ayudamos a encontrarla. <a href="https://portal.schooloflove.cl/calma/privacidad/">Privacidad</a></p></div></footer>'''

def pagina(ruta, titulo, desc, cuerpo, grafo, img='/i/og.jpg', extra='', clase='', indexar=True):
    url = D + ('/' if ruta == '/' else ruta)
    ld = json.dumps({"@context": "https://schema.org", "@graph": grafo}, ensure_ascii=False)
    s = f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{desc}">
{'<link rel="canonical" href="'+url+'">' if indexar else '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#fffbf4">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website"><meta property="og:locale" content="es_LA"><meta property="og:site_name" content="School of Love">
<meta property="og:title" content="{titulo}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{D+img}"><meta property="og:url" content="{url}">
<link rel="preload" href="/i/semilla.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/web.css?v=2">
<script type="application/ld+json">{ld}</script>
</head>
<body class="{clase}">
{'' if ruta == '/' else '<header class="top"><div class="w"><a href="/">School of Love</a></div></header>'}
<main>{cuerpo}</main>
{pie()}
{extra}</body>
</html>
'''
    open('public/' + ('index' if ruta == '/' else ruta.strip('/')) + '.html', 'w', encoding='utf-8').write(s)

def hoja(ruta, titulo, desc, h1, entrada, img, alt, cuerpo, preguntas, grafo_extra=(), cierre=''):
    url = D + ruta
    g = [ORG, SAT, NAV, {"@type": "WebPage", "@id": url, "url": url, "name": titulo, "description": desc, "inLanguage": "es", "dateModified": HOY, "isPartOf": {"@id": D + "/#sitio"}, "publisher": {"@id": D + "/#escuela"}},
         {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "School of Love", "item": D + "/"}, {"@type": "ListItem", "position": 2, "name": h1.replace('<br>', ' ')}]}, *grafo_extra]
    if preguntas:
        g.append({"@type": "FAQPage", "@id": url + "#preguntas", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', a).replace('||', ' ')}} for q, a in preguntas]})
    c = f'''<article class="w hoja">{h("h1", h1)}<p class="sub">{entrada}</p>
{f'<img class="ancha" src="{img}" alt="{alt}" width="1200" height="800">' if img else ''}
{cuerpo}{faq(preguntas) if preguntas else ''}{cierre}<p class="fecha">Escrito por School of Love. Actualizado el {HOYT}.</p></article>'''
    pagina(ruta, titulo, desc, c, g, clase='interior')

def puerta(img, alt, t, d, b, u):
    return f'<li><a class="puerta" href="{u}"><img src="/i/{img}.webp" alt="{alt}" width="900" height="640" loading="lazy">{h("h3", t)}<span>{d}</span><em>{b}{FLE}</em></a></li>'

# ---------- Portada ----------
port = f'''<section class="hero"><picture><source media="(max-width:760px)" srcset="/i/juntos-m.webp"><img src="/i/juntos.webp" alt="Satya y Navkiran abrazados, vestidos de blanco, con la selva de fondo" width="1300" height="1097" fetchpriority="high"></picture>
<div class="w"><p class="marca">School of Love</p>{h("h1", 'Tú no tienes conciencia: existes dentro de <span class="p">ella.</span>')}
<p class="sub">Somos Satya y Navkiran. Aquí aprendes a habitarla con Kundalini Yoga, respiración y Divine Touch, nuestro método propio.</p>
<a class="b" href="#regalo">Recibir una práctica de regalo</a></div></section>
<section class="regalo" id="regalo"><div class="w"><div id="puerta-regalo">{h("h2", "Tranquiliza tu mente en seis minutos")}
<p>Respiración y mantra, guiados por los dos. No necesitas experiencia. Deja tu correo y la práctica se abre aquí mismo.</p>
<form id="f" novalidate><label for="nombre">Tu nombre</label><input id="nombre" type="text" autocomplete="given-name" maxlength="80" required>
<label for="email">Tu correo</label><input id="email" type="email" inputmode="email" autocomplete="email" maxlength="120" required aria-describedby="estado">
<div class="trampa" aria-hidden="true"><label for="sitio">No completes este campo</label><input id="sitio" type="text" tabindex="-1" autocomplete="off"></div>
<button class="b" id="enviar" type="submit">Abrir la práctica</button><p id="estado" role="status" aria-live="polite"></p>
<p class="chico">También te llega por correo, con un par de mensajes para acompañarla e invitaciones a practicar juntos. Te das de baja con un clic. <a href="https://portal.schooloflove.cl/calma/privacidad/">Privacidad</a></p></form>
<noscript><p>Puedes verla en <a href="https://portal.schooloflove.cl/calma/">portal.schooloflove.cl/calma</a>.</p></noscript></div>
<div id="abierta" hidden>{h("h2", "Tu práctica ya está abierta")}<p>El video parte con la explicación y la práctica dura unos seis minutos. Siéntate con la espalda recta y, si puedes, usa audífonos.</p><div class="v16" id="v-reset"></div>
<p>Cuando la hagas por tu cuenta, puedes extender la respiración hasta once minutos. No más que eso.</p></div></div></section>
<section class="w video">{h("h2", "Dónde está tu conciencia?")}<p>Satya lo cuenta en menos de tres minutos. Mejor con audífonos.</p>
<button class="v9" id="v-con" type="button" aria-label="Ver el video sobre la conciencia, con la voz de Satya"><img src="/i/conciencia.webp" alt="Una mujer en un bosque con niebla y una luz que sube desde su cabeza" width="640" height="1138" loading="lazy"><i></i></button>
<p><a class="l" href="/conciencia">Leer lo que dice el video</a></p></section>
<section class="w">{h("h2", "Entra por donde quieras")}<ul class="ps">
{puerta("sesion", "Las manos de Satya sobre una camilla, durante una sesión", "Una sesión para ti", "Conversación y Divine Touch, con Satya o con Navkiran. En línea o en Cachagua. Aquí ves cómo es, paso a paso.", "Ver cómo es una sesión", "/sesiones")}
{puerta("cachemira", "Una barca de madera cruza el lago Dal, en Cachemira, al amanecer", "Cachemira, el llamado del Himalaya", "Una peregrinación con Satya y Jaidev, en un grupo chico, a inicios de agosto de 2027. Fechas y ruta por confirmar.", "Conocer el viaje", "/cachemira")}
{puerta("portal", "Satya y Navkiran sentados en una sala de bambú, con instrumentos y flores", "Practicar con nosotros", "Portal Origen es nuestra comunidad. Nos encontramos en vivo los lunes a las 21:00 de Chile, desde cualquier país.", "Entrar a Portal Origen", "/portal-origen")}
{puerta("divine-touch", "Navkiran con los ojos cerrados, en silencio, durante una sesión", "Qué es Divine Touch", "Nuestro método propio, explicado con calma. Y una clase completa con los dos, por si quieres vivirlo.", "Conocer Divine Touch", "/divine-touch")}
</ul></section>
<section class="franja" id="franja-decreto"><a class="w" href="/decreto">{h("h2", "Doce líneas para abrir tu 2027")}<span>El decreto con que abrimos cada clase de Divine Touch. Para decirlo en voz alta el 1 de enero, a las 11:11.</span><em>Abrir el decreto</em></a></section>
<section class="w nos"><img src="/i/conversar.webp" alt="Satya y Navkiran riendo, sentados junto a un armonio" width="1200" height="675" loading="lazy">{h("h2", "Quiénes somos")}
<p>School of Love es la escuela que fundamos los dos. Llevamos más de diez años enseñando respiración, mantra, movimiento y meditación a personas de distintos países, y ayudándolas a llevar esa presencia a su vida de todos los días.</p>
<p>Vivimos en Chile, en la costa de Cachagua. Enseñamos en español, en línea y en persona.</p><p><a class="l" href="/satya-y-navkiran">Conocer a Satya y a Navkiran</a></p></section>'''
pagina('/', 'School of Love · Satya y Navkiran · Kundalini Yoga, meditación y Divine Touch',
  'La escuela de Satya y Navkiran. Una práctica de regalo de seis minutos, sesiones de Divine Touch, Portal Origen y el viaje a Cachemira 2027.',
  port, [ORG, SAT, NAV, {"@type": "WebSite", "@id": D + "/#sitio", "url": D + "/", "name": "School of Love", "inLanguage": "es", "publisher": {"@id": D + "/#escuela"}},
  {"@type": "VideoObject", "name": "La conciencia no es un producto del cerebro", "description": "Reflexión de Satya sobre la conciencia como campo: tú no tienes conciencia, existes dentro de ella.", "thumbnailUrl": D + "/i/conciencia.webp", "uploadDate": "2026-11-26", "duration": "PT2M48S", "embedUrl": "https://www.youtube-nocookie.com/embed/S75ttnc2ZqY", "inLanguage": "es"}],
  extra='<script src="/web.js?v=1" defer></script>\n')

# ---------- Divine Touch ----------
hoja('/divine-touch', 'Qué es Divine Touch · el método de Satya y Navkiran · School of Love',
  'Divine Touch es el método propio de Satya Singh y Navkiran Kaur: conversas, te recuestas, descansas mientras trabajan contigo y vuelves con más calma y claridad.',
  'Qué es Divine Touch', 'Divine Touch es un método propio de Satya Singh y Navkiran Kaur, los fundadores de School of Love. En una sesión conversas, te recuestas y descansas mientras uno de los dos trabaja contigo en silencio. La idea es soltar lo que vienes cargando, aquietar la mente y recordar quién eres.',
  '/i/sesion.webp', 'Las manos de Satya sobre una camilla, durante una sesión de Divine Touch',
  '''<blockquote><p>Divine Touch no es una técnica, es un estado. No se trata de hacer más, se trata de recordar lo que ya eres.</p><cite>Satya, clase abierta, junio de 2026</cite></blockquote>
<p>El nombre significa toque divino. No habla de las manos: habla del toque de tu propia presencia.</p>''',
  [('Cómo es una sesión de Divine Touch?', 'Dura unos noventa minutos y es solo para ti.||Primero conversan: qué te trae y cómo están hoy tu cuerpo, tu mente y tu ánimo. Después te recuestas, respiras y descansas, mientras quien te guía trabaja en silencio y a tu ritmo. Al volver te cuenta, con cuidado y en pocas palabras, lo que recibió para ti. Muchas veces te llevas una respiración, una meditación o un mantra para seguir en tu casa.||<a href="/sesiones">Aquí puedes ver una sesión paso a paso</a>.'),
   ('Qué se trabaja en una sesión?', 'Casi siempre se parte por tres cosas: lo que vienes cargando, las emociones que te guardaste y las ideas que te repites. Con quien trae más camino, el trabajo puede ir más profundo. Nadie te empuja ni tienes que hacerlo bien.'),
   ('Es una terapia?', 'Es una mezcla entre coaching y una terapia energética y espiritual. No es psicoterapia.'),
   ('Se puede hacer en línea?', 'Sí. Las sesiones son por videollamada, desde cualquier país, o en persona en Cachagua, en la costa central de Chile.'),
   ('Quién creó Divine Touch?', 'Satya Singh y Navkiran Kaur, juntos. Es un método propio, que han ido recibiendo, practicando y enseñando durante años. Desde 2022 lleva el nombre de Divine Touch.'),
   ('Necesito tener experiencia en meditación?', 'No. Reciben a personas que empiezan y a personas que llevan años de práctica, retiros o formaciones y sienten que algo no termina de asentarse.'),
   ('Se puede aprender Divine Touch?', 'Sí. Existe una formación para aprender a acompañar a otros. Hoy no hay una fecha abierta: <a href="/formaciones-school-of-love">aquí cuentan cómo saber cuándo parte la próxima</a>.'),
   ('Cómo puedo conocerlo antes de una sesión?', 'Con una clase completa de Satya y Navkiran, que recibes por correo y ves cuando quieras. <a href="/clase-divine-touch">Pedir la clase de Divine Touch</a>.')],
  [{"@type": "Service", "@id": D + "/divine-touch#servicio", "name": "Sesión de Divine Touch", "serviceType": "Sesión individual de Divine Touch y coaching espiritual", "provider": {"@id": D + "/#escuela"}, "areaServed": "En línea, en español, y en Cachagua, Chile", "url": D + "/sesiones"}],
  f'<p class="cta"><a class="b" href="/sesiones">Ver cómo es una sesión</a></p>')

# ---------- Quiénes ----------
hoja('/satya-y-navkiran', 'Quiénes son Satya y Navkiran · School of Love',
  'Satya Singh y Navkiran Kaur son los fundadores de School of Love y creadores de Divine Touch. Enseñan Kundalini Yoga, respiración, mantra y meditación desde Chile.',
  'Quiénes son Satya y Navkiran', 'Satya Singh y Navkiran Kaur son pareja, profesores de Kundalini Yoga, fundadores de School of Love y creadores de Divine Touch. Viven en Chile, en la costa de Cachagua, y enseñan en español a personas de distintos países.',
  '/i/conversar.webp', 'Satya y Navkiran riendo, sentados junto a un armonio',
  f'''<section class="dos"><div id="satya"><img src="/i/satya.webp" alt="Satya Singh, de blanco, mirando hacia arriba" width="700" height="929" loading="lazy">{h("h2", "Satya Singh")}
<p>Es profesor certificado de Kundalini Yoga, por el Kundalini Research Institute, y de Hatha Yoga. Antes trabajó años como ejecutivo en empresas. Dejó esa vida y en 2014 se fue a la India.</p>
<p>Guía el Satsang de los lunes en Portal Origen y las sesiones uno a uno. En su manera de enseñar hay harta conversación, humor y ejemplos de la vida diaria.</p></div>
<div id="navkiran"><img src="/i/navkiran.webp" alt="Navkiran Kaur, de blanco, sonriendo" width="700" height="929" loading="lazy">{h("h2", "Navkiran Kaur")}
<p>Es profesora de Kundalini Yoga y cofundadora de la escuela. Guía clases, meditaciones y sesiones de Divine Touch.</p>
<p>Creó Divine Touch junto a Satya y recibe personas en sesiones uno a uno, en español y en inglés.</p></div></section>''',
  [('Qué es School of Love?', 'Es la escuela espiritual que Satya y Navkiran fundaron hace unos diez años. Enseña Kundalini Yoga, respiración, mantra, meditación y Divine Touch, su método propio.'),
   ('Dónde están?', 'En Cachagua, comuna de Zapallar, en la costa central de Chile. Antes vivieron en Costa Rica, donde también enseñaron. La mayor parte de lo que hacen es en línea.'),
   ('Cómo se puede practicar con ellos?', 'Hay tres formas: en vivo cada lunes en <a href="/portal-origen">Portal Origen</a>, en una <a href="/sesiones">sesión uno a uno</a>, o en <a href="/kundalini-yoga">clases de Kundalini Yoga</a>. Para probar primero, hay <a href="/#regalo">una práctica de regalo de seis minutos</a>.'),
   ('Enseñan en otros idiomas?', 'La escuela funciona en español. Las sesiones uno a uno también pueden ser en inglés.')])

# ---------- Kundalini Yoga ----------
hoja('/kundalini-yoga', 'Kundalini Yoga con Satya y Navkiran · en línea y en Cachagua · School of Love',
  'Qué es el Kundalini Yoga, cómo es una clase y dónde practicar con Satya y Navkiran: en línea desde cualquier país y en persona en Cachagua, Chile.',
  'Qué es el Kundalini Yoga', 'El Kundalini Yoga es una práctica que junta respiración, movimiento, mantra y meditación en una misma secuencia, llamada kriya. Se trabaja con los ojos cerrados y la atención adentro: importa más lo que sientes que la forma de la postura.',
  '/i/clase.webp', 'Una clase de Kundalini Yoga con Satya, con los brazos en alto',
  '<p>En School of Love lo enseñan Satya Singh y Navkiran Kaur. Para ellos la práctica se nota después de la clase: en cómo respondes, en cómo escuchas, en cómo vuelves a ti cuando el día te saca de tu centro.</p>',
  [('Cómo es una clase de Kundalini Yoga?', 'Parte con un mantra para entrar. Sigue con respiración, una serie de movimientos y posturas con tiempos definidos, una relajación y una meditación, casi siempre con canto. Una clase completa dura entre sesenta y noventa minutos.'),
   ('Necesito experiencia o ser flexible?', 'No. Cada movimiento se puede adaptar, sentado en una silla o con menos tiempo. Si estás embarazada, tienes una condición del corazón o la presión alta, avísanos antes, porque hay respiraciones que se cambian.'),
   ('Qué es un kriya?', 'Es una secuencia fija de respiración, movimiento, sonido y descanso, pensada para un efecto. Se respeta el orden y los tiempos.'),
   ('Qué es la respiración segmentada?', 'Es inhalar o exhalar en partes iguales y seguidas, por la nariz, en vez de hacerlo de una vez. Ayuda a llevar la mente al ritmo del aire.'),
   ('Dónde puedo practicar en línea?', 'En <a href="/portal-origen">Portal Origen</a>, la comunidad de School of Love. Hay encuentros en vivo los lunes a las 21:00 de Chile, y clases y meditaciones grabadas para practicar a tu ritmo.'),
   ('Hay clases de yoga en Cachagua?', f'Sí. Desde el 5 de enero de 2027 son en persona, los martes a las 9:00 y los jueves a las 19:00, en Cachagua, comuna de Zapallar. <a href="{WA}">Escríbenos por WhatsApp</a> y te contamos dónde y cómo sumarte.'),
   ('Por dónde empiezo?', 'Por algo corto. <a href="/#regalo">La práctica de regalo</a> dura seis minutos y no pide experiencia.')])

# ---------- Formaciones (misma dirección que Google todavía muestra) ----------
hoja('/formaciones-school-of-love', 'Formaciones de School of Love · Divine Touch y Kundalini Yoga',
  'Las formaciones de Satya y Navkiran: Formación Divine Touch y formación de profesores de Kundalini Yoga. Cómo saber cuándo abre la próxima.',
  'Formaciones de School of Love', 'School of Love forma a personas que quieren profundizar en su práctica o acompañar a otros. Las guían Satya Singh y Navkiran Kaur, en español. Hoy no hay una inscripción abierta; aquí ves qué existe y cómo enterarte primero.',
  '/i/meditar.webp', 'Satya y Navkiran meditando en una sala abierta a la selva',
  f'''<section>{h("h2", "Formación Divine Touch")}<p>Para aprender el método propio de Satya y Navkiran, primero en ti y después para acompañar a otros. Tiene dos niveles y, para quienes los terminan, especializaciones.</p><p><a class="b" href="/lista-divine-touch">Entrar a la lista de espera</a></p></section>
<section>{h("h2", "Formación de profesores de Kundalini Yoga")}<p>Para quienes quieren enseñar, y también para quienes quieren estudiar a fondo aunque no piensen dar clases. La próxima todavía no tiene fecha.</p><p><a class="l" href="{WA}">Pedir que me avisen</a></p></section>''',
  [('Necesito experiencia para formarme en Divine Touch?', 'El primer nivel parte desde el comienzo. Si no conoces el método, lo mejor es ver antes <a href="/clase-divine-touch">la clase completa de Divine Touch</a>.'),
   ('Las formaciones son en línea?', 'Las últimas han sido en línea y en vivo, con personas de distintos países.'),
   ('Puedo practicar mientras tanto?', 'Sí. En <a href="/portal-origen">Portal Origen</a> practican juntos cada semana, y la base de toda formación es una práctica que se sostiene.')])

# ---------- Conciencia ----------
TR = [('La conciencia no es un producto del cerebro. Existe antes que tú, como un campo fundamental del universo, y los seres vivos simplemente la sintonizamos.',
 'Así como el campo electromagnético está presente en este mismo instante, aunque no puedas verlo, la conciencia está siempre ahí. El cerebro no la fabrica: la recibe, la filtra, la traduce y la enfoca.',
 'Imagina por un momento que el universo no está vacío, sino lleno de una presencia silenciosa. La teoría de la conciencia como campo apunta a algo tan simple como profundo: tú no tienes conciencia, tú existes dentro de ella.',
 'La conciencia no nace en ti, te atraviesa. Así como una radio no inventa la música, solo la sintoniza, tu mente no crea la conciencia: le da un canal.',
 'Pasa a través de ti y toma forma según tu historia, tu cuerpo, tu sensibilidad. Por eso no todos percibimos igual. No porque la conciencia sea distinta, sino porque cada ser la afina a su manera.',
 'El cerebro es el instrumento, nunca la fuente. Cuando el instrumento cambia, cambia la experiencia, pero el campo permanece intacto.'),
 ('Y si la conciencia es un campo, no existen fronteras reales entre tú y el mundo. Eso que llamas «yo» es apenas un remolino en un océano infinito.',
 'Puedes sentirte aparte, pero esa separación es solo una forma de percibir. En el fondo, la conciencia que hoy mira a través de tus ojos es exactamente la misma que late en todo lo que existe.',
 'El amor es coherencia de campo. Cuando amas de verdad, no agregas algo: te alineas. Dos seres en amor no se fusionan, resuenan. Por eso el amor se siente expansivo, verdadero, real. Es la conciencia reconociéndose a sí misma.',
 'En el fondo, la teoría de la conciencia como campo nos recuerda una sola verdad: un cuerpo no te encierra. Estás visitando una forma.')]
hoja('/conciencia', 'Tú no tienes conciencia: existes dentro de ella · Satya · School of Love',
  'La conciencia como campo, explicada por Satya: el cerebro no la fabrica, la recibe y le da un canal. Texto completo del video y preguntas.',
  'Tú no tienes conciencia: existes dentro de ella', 'Es una reflexión de Satya sobre la conciencia como campo. La idea central: el cerebro no fabrica la conciencia, la recibe y le da un canal, como una radio que sintoniza una música que ya estaba ahí.',
  '', '', '<div class="v9 fijo"><iframe src="https://www.youtube-nocookie.com/embed/S75ttnc2ZqY?rel=0&amp;playsinline=1" title="La conciencia no es un producto del cerebro, con la voz de Satya" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><section>' + h('h2', 'Lo que dice el video') + ''.join(f'<p>{x}</p>' for x in TR[0]) + ''.join(f'<p>{x}</p>' for x in TR[1]) + '</section>',
  [('Qué es la teoría de la conciencia como campo?', 'Es la idea de que la conciencia es algo básico, presente en todo, y no un resultado de la actividad del cerebro. El cerebro sería el instrumento que la recibe y le da forma.'),
   ('Está demostrado?', 'No. Es una forma de mirar, no un hecho probado por la ciencia. La idea de que el cerebro filtra o transmite la conciencia tiene historia: la plantearon el psicólogo William James y el filósofo Henri Bergson. Satya la cuenta desde la práctica de la meditación.'),
   ('Cómo se lleva a la práctica?', 'Con momentos cortos en que dejas de seguir cada pensamiento y te das cuenta de que estás ahí, mirando. Un buen comienzo es <a href="/#regalo">esta práctica de respiración y mantra de seis minutos</a>.')],
  [{"@type": "VideoObject", "name": "La conciencia no es un producto del cerebro", "description": "Reflexión de Satya sobre la conciencia como campo.", "thumbnailUrl": D + "/i/conciencia.webp", "uploadDate": "2026-11-26", "duration": "PT2M48S", "embedUrl": "https://www.youtube-nocookie.com/embed/S75ttnc2ZqY", "inLanguage": "es", "transcript": ' '.join(TR[0] + TR[1])}])

# ---------- Baja y 404 ----------
pagina('/baja', 'Darte de baja de nuestros correos · School of Love', 'Cómo salir de la lista de correos de School of Love.',
  f'<article class="w hoja">{h("h1", "Darte de baja de nuestros correos")}<p class="sub">El enlace que tocaste es de un correo antiguo. Escríbenos desde la dirección que quieres sacar y la sacamos nosotros.</p><p><a class="b" href="mailto:satya@schooloflove.cl?subject=Quiero%20darme%20de%20baja&amp;body=Por%20favor%2C%20saquen%20este%20correo%20de%20su%20lista.">Pedir la baja</a></p></article>', [ORG], clase='interior', indexar=False)
pagina('/404', 'Esta página ya no está · School of Love', 'La página que buscabas ya no está, pero puedes seguir por aquí.',
  f'<article class="w hoja">{h("h1", "Esta página ya no está")}<p class="sub">Quizás era de un encuentro que ya pasó. Lo que sigue vivo está aquí.</p><ul class="lista"><li><a href="/#regalo">Una práctica de regalo, de seis minutos</a></li><li><a href="/sesiones">Una sesión con Satya o con Navkiran</a></li><li><a href="/portal-origen">Practicar con nosotros en Portal Origen</a></li><li><a href="/divine-touch">Qué es Divine Touch</a></li><li><a href="/">Ir a la portada</a></li></ul></article>', [ORG], clase='interior', indexar=False)

# ---------- Mapa del sitio, robots y llms.txt ----------
PG = [('/', 'Portada'), ('/satya-y-navkiran', 'Quiénes son Satya y Navkiran'), ('/divine-touch', 'Qué es Divine Touch'), ('/kundalini-yoga', 'Qué es el Kundalini Yoga y dónde practicar'), ('/formaciones-school-of-love', 'Formaciones'), ('/conciencia', 'La conciencia como campo, texto y video')]
open('public/sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{D}{p if p != "/" else "/"}</loc><lastmod>{HOY}</lastmod></url>\n' for p, _ in PG) + '</urlset>\n')
open('public/robots.txt', 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {D}/sitemap.xml\n')
open('public/llms.txt', 'w').write(f'''# School of Love

> Escuela espiritual de Satya Singh y Navkiran Kaur, con base en Cachagua, Chile. Enseña Kundalini Yoga, respiración, mantra, meditación y Divine Touch, su método propio. En español, en línea y en persona.

## Páginas
''' + ''.join(f'- [{t}]({D}{p})\n' for p, t in PG) + f'''
## Cómo participar
- [Una sesión de Divine Touch con Satya o con Navkiran]({D}/sesiones): unos noventa minutos, en línea o en Cachagua.
- [Portal Origen]({D}/portal-origen): comunidad de práctica, en vivo los lunes a las 21:00 de Chile.
- [Cachemira, el llamado del Himalaya]({D}/cachemira): peregrinación prevista para agosto de 2027, por confirmar.
- Contacto: satya@schooloflove.cl · WhatsApp +56 9 8310 8065
''')
print('listo')
