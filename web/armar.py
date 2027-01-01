#!/usr/bin/env python3
"""Arma las páginas de schooloflove.cl en public/. Uso: python3 armar.py
Portada + hojas que responden una pregunta cada una (para buscadores y asistentes de IA).
Reglas: sin precios, sin «gratis», sin signos de apertura, nada de Satya o Navkiran que ellos no hayan confirmado."""
import json, re, html
D = 'https://www.schooloflove.cl'; HOY = '2026-12-29'; HOYT = '29 de diciembre de 2026'
FLE = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13h15M14 6.5 20.5 13 14 19.5"/></svg>'
WA = 'https://wa.me/56983108065?text=' + 'Hola%20Satya%2C%20vengo%20de%20schooloflove.cl%20%F0%9F%99%8F'

ORG = {"@type": "Organization", "@id": D + "/#escuela", "name": "School of Love", "alternateName": ["School of Love, Satya y Navkiran", "SOL"], "url": D + "/", "logo": D + "/i/og.jpg", "image": D + "/i/og.jpg",
  "description": "Escuela espiritual de Satya Singh y Navkiran Kaur, con base en Cachagua, Chile. Transmite Divine Touch, su enseñanza propia sobre quiénes somos, qué es este mundo y cómo funciona el mundo espiritual, en sesiones y en formación. Incluye Kundalini Yoga, respiración, mantra y meditación.",
  "email": "satya@schooloflove.cl", "telephone": "+56983108065", "founder": [{"@id": D + "/satya-y-navkiran#satya"}, {"@id": D + "/satya-y-navkiran#navkiran"}],
  "address": {"@type": "PostalAddress", "addressLocality": "Cachagua, Zapallar", "addressRegion": "Valparaíso", "addressCountry": "CL"}, "knowsLanguage": ["es", "en"],
  "knowsAbout": ["Divine Touch", "conciencia", "no dualidad", "espiritualidad", "Kundalini Yoga", "pranayama", "mantra", "meditación"],
  "sameAs": ["https://www.instagram.com/schooloflove_sol/", "https://www.youtube.com/@schooloflove108"]}
SAT = {"@type": "Person", "@id": D + "/satya-y-navkiran#satya", "name": "Satya Singh", "jobTitle": "Cocreador de Divine Touch, profesor de Kundalini Yoga y autor", "image": D + "/i/satya.webp", "url": D + "/satya-y-navkiran", "worksFor": {"@id": D + "/#escuela"}, "knowsAbout": ["Kundalini Yoga", "Hatha Yoga", "Divine Touch", "pranayama", "mantra"]}
LIB = [{"@type": "Book", "@id": D + "/libros#llaves", "name": "Llaves del Alma", "alternativeHeadline": "Frases que despiertan la memoria del Uno en ti", "author": {"@id": D + "/satya-y-navkiran#satya"}, "inLanguage": "es", "bookFormat": "https://schema.org/EBook", "bookEdition": "Segunda edición", "image": D + "/i/llaves.webp", "url": D + "/libros"},
  {"@type": "Book", "@id": D + "/libros#shaeluvae", "name": "Shaeluvaé: El Uno canta. Tú recuerdas", "author": {"@id": D + "/satya-y-navkiran#satya"}, "inLanguage": "es", "bookFormat": "https://schema.org/EBook", "image": D + "/i/shaeluvae.webp", "url": D + "/libros"}]
NAV = {"@type": "Person", "@id": D + "/satya-y-navkiran#navkiran", "name": "Navkiran Kaur", "jobTitle": "Cocreadora de Divine Touch y profesora de Kundalini Yoga", "image": D + "/i/navkiran.webp", "url": D + "/satya-y-navkiran", "worksFor": {"@id": D + "/#escuela"}, "knowsAbout": ["Kundalini Yoga", "Divine Touch", "meditación"]}

def h(tag, t, cls=''):
    return f'<{tag} class="t {cls}">{t}</{tag}>'

def faq(ps):
    return '<section class="faq">' + ''.join(f'<div>{h("h2", q)}{"".join("<p>"+x+"</p>" for x in a.split("||"))}</div>' for q, a in ps) + '</section>'

def pie():
    return f'''<footer id="contacto"><div class="w">{h("p", "Satya y Navkiran", "firma")}<p>School of Love · Cachagua, Chile</p>
<p><a class="b" href="{WA}">Escribirle a Satya por WhatsApp</a></p>
<nav aria-label="Páginas"><a href="/satya-y-navkiran">Quiénes somos</a><a href="/divine-touch">Divine Touch</a><a href="/formaciones-school-of-love">Formaciones</a><a href="/libros">Libros</a><a href="/kundalini-yoga">Kundalini Yoga</a><a href="/yoga-cachagua">Yoga en Cachagua</a><a href="/eventos">Para eventos</a><a href="/conciencia">La conciencia</a></nav>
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
<link rel="preload" href="/i/titulo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/web.css?v=12">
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

def hoja(ruta, titulo, desc, h1, entrada, img, alt, cuerpo, preguntas, grafo_extra=(), cierre='', hoy=HOY, hoyt=HOYT):
    url = D + ruta
    g = [ORG, SAT, NAV, {"@type": "WebPage", "@id": url, "url": url, "name": titulo, "description": desc, "inLanguage": "es", "dateModified": hoy, "isPartOf": {"@id": D + "/#sitio"}, "publisher": {"@id": D + "/#escuela"}},
         {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "School of Love", "item": D + "/"}, {"@type": "ListItem", "position": 2, "name": h1.replace('<br>', ' ')}]}, *grafo_extra]
    if preguntas:
        g.append({"@type": "FAQPage", "@id": url + "#preguntas", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub('<[^>]+>', '', a).replace('||', ' ')}} for q, a in preguntas]})
    c = f'''<article class="w hoja">{h("h1", h1)}<p class="sub">{entrada}</p>
{f'<img class="ancha" src="{img}" alt="{alt}" width="1200" height="800">' if img else ''}
{cuerpo}{faq(preguntas) if preguntas else ''}{cierre}<p class="fecha">Escrito por School of Love. Actualizado el {hoyt}.</p></article>'''
    pagina(ruta, titulo, desc, c, g, clase='interior')

def puerta(img, alt, t, d, b, u):
    return f'<li><a class="puerta" href="{u}"><img src="/i/{img}.webp" alt="{alt}" width="900" height="640" loading="lazy">{h("h3", t)}<span>{d}</span><em>{b}{FLE}</em></a></li>'

# ---------- Portada ----------
port = f'''<section class="hero"><picture><source media="(max-width:760px)" srcset="/i/juntos-m.webp"><img src="/i/juntos.webp" alt="Satya y Navkiran abrazados, vestidos de blanco, con la selva de fondo" width="1300" height="1097" fetchpriority="high"></picture>
<div class="w"><p class="marca">School of Love</p>{h("h1", "Tú no tienes conciencia: existes dentro de ella.")}
<p class="sub">Somos Satya y Navkiran. Enseñamos a recordar quién eres: qué es este mundo, cómo funciona lo que no se ve y cómo vivir aquí con claridad. A esa enseñanza le llamamos Divine Touch.</p>
<a class="b" href="#regalo">Recibir una práctica de regalo</a></div></section>
<section class="w esencia">{h("h2", "Aquí no vienes a sumar otra técnica")}
<p>Quizás ya has leído, practicado y buscado bastante. Lo que transmitimos ordena todo eso: de dónde viene lo que vives, cómo funciona la creación, qué hay en el mundo espiritual y cuál es tu lugar en él.</p>
<blockquote><p>Divine Touch no viene a sanar, viene a recordar.</p><cite>Satya</cite></blockquote>
<p>Es una enseñanza propia, que hemos ido recibiendo, practicando y compartiendo durante años. El yoga, la respiración, el mantra y el silencio son parte del camino. Divine Touch los incluye y sigue más allá.</p>
<p><a class="l" href="/divine-touch">Conocer Divine Touch</a></p></section>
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
{puerta("divine-touch", "Navkiran con los ojos cerrados, en silencio, durante una sesión", "Una sesión de Divine Touch", "Un encuentro solo para ti, con Satya o con Navkiran. Conversas, te recuestas, sueltas y vuelves a ti. En línea o en Cachagua.", "Ver cómo es una sesión", "/sesiones")}
{puerta("meditar", "Satya y Navkiran meditando en una sala abierta a la selva", "La formación Divine Touch", "Para estudiar esta enseñanza completa: primero en ti y después, si lo sientes, para acompañar a otros. Hay lista de espera.", "Conocer la formación", "/formaciones-school-of-love")}
{puerta("portal", "Satya y Navkiran sentados en una sala de bambú, con instrumentos y flores", "Portal Origen", "Nuestra comunidad. Nos encontramos en vivo los lunes a las 21:00 de Chile para meditar, cantar y practicar juntos, desde cualquier país.", "Entrar a Portal Origen", "/portal-origen")}
{puerta("clase", "Una clase de Kundalini Yoga con Satya, con los brazos en alto", "Clases en Cachagua", "En persona, los martes en la mañana y los jueves en la tarde, en Café Maya. Kundalini Yoga, respiración, mantra y meditación.", "Ver las clases", "/yoga-cachagua")}
{puerta("cachemira", "Una barca de madera cruza el lago Dal, en Cachemira, al amanecer", "Cachemira, el llamado del Himalaya", "Una peregrinación con Satya y Jaidev, en un grupo chico, a inicios de agosto de 2027. Fechas y ruta por confirmar.", "Conocer el viaje", "/cachemira")}
</ul></section>
<section class="franja" id="franja-decreto"><a class="w" href="/decreto">{h("h2", "Doce líneas para abrir tu 2027")}<span>El decreto con que abrimos cada clase de Divine Touch. Para decirlo en voz alta el 1 de enero, a las 11:11.</span><em>Abrir el decreto</em></a></section>
<section class="w libros">{h("h2", "Dos libros de Satya")}<a class="tapas" href="/libros"><img src="/i/llaves.webp" alt="Tapa del libro Llaves del Alma, de Satya" width="620" height="878" loading="lazy"><img src="/i/shaeluvae.webp" alt="Tapa del libro Shaeluvaé, de Satya" width="620" height="878" loading="lazy"></a>
<p><strong>Llaves del Alma:</strong> treinta y tres frases para abrir al azar, una por día. <strong>Shaeluvaé:</strong> decretos para decir en voz alta, con un rito de once minutos. Los dos nacieron dentro de Divine Touch.</p><p><a class="l" href="/libros">Conocer los libros</a></p></section>
<section class="w nos"><img src="/i/conversar.webp" alt="Satya y Navkiran riendo, sentados junto a un armonio" width="1200" height="675" loading="lazy">{h("h2", "Quiénes somos")}
<p>Somos pareja y fundamos School of Love juntos. Llevamos más de diez años enseñando. Hablamos de temas profundos en palabras simples, y tratamos de vivir lo mismo que enseñamos.</p>
<p>Vivimos cinco años en Costa Rica, donde dimos clases y formaciones a gente de muchos países. Hemos certificado a profesores de Europa, Estados Unidos, Canadá y Latinoamérica.</p>
<p>Hoy vivimos en Chile, en la costa de Cachagua. Enseñamos en español, en línea y en persona, y también <a href="/eventos">en eventos</a>.</p><p><a class="l" href="/satya-y-navkiran">Conocer a Satya y a Navkiran</a></p></section>'''
pagina('/', 'School of Love · Satya y Navkiran · Divine Touch, conciencia y Kundalini Yoga',
  'La escuela de Satya y Navkiran. Quién eres, qué es este mundo y cómo funciona lo que no se ve: Divine Touch, en sesiones, en formación y en una práctica de regalo.',
  port, [ORG, SAT, NAV, {"@type": "WebSite", "@id": D + "/#sitio", "url": D + "/", "name": "School of Love", "inLanguage": "es", "publisher": {"@id": D + "/#escuela"}},
  {"@type": "VideoObject", "name": "La conciencia no es un producto del cerebro", "description": "Reflexión de Satya sobre la conciencia como campo: tú no tienes conciencia, existes dentro de ella.", "thumbnailUrl": D + "/i/conciencia.webp", "uploadDate": "2026-11-26", "duration": "PT2M48S", "embedUrl": "https://www.youtube-nocookie.com/embed/S75ttnc2ZqY", "inLanguage": "es"}],
  extra='<script src="/web.js?v=2" defer></script>\n')

# ---------- Divine Touch ----------
hoja('/divine-touch', 'Qué es Divine Touch · la enseñanza de Satya y Navkiran · School of Love',
  'Divine Touch es la enseñanza propia de Satya Singh y Navkiran Kaur: quién eres, qué es este mundo y cómo funciona el mundo espiritual. Se vive en sesiones y en formación.',
  'Qué es Divine Touch', 'Divine Touch es la enseñanza propia de Satya Singh y Navkiran Kaur, y el corazón de School of Love. Ayuda a recordar quién eres y a vivir desde ahí. Se vive de dos maneras: en una sesión, donde la recibes, y en la formación, donde la estudias y aprendes a acompañar a otros.',
  '/i/divine-touch.webp', 'Navkiran con los ojos cerrados, en silencio, durante una sesión de Divine Touch',
  '''<blockquote><p>Divine Touch no es una técnica, es un estado. No se trata de hacer más, se trata de recordar lo que ya eres.</p><cite>Satya, clase abierta, junio de 2026</cite></blockquote>
<p>El nombre significa toque divino. No habla de las manos: habla del toque de tu propia presencia.</p>
<section>''' + h("h2", "De qué habla esta enseñanza") + '''<p>De quién eres, más allá de la historia que te cuentas de ti.</p>
<p>De qué es este mundo, por qué nos sentimos separados y qué cambia cuando dejas de creerlo.</p>
<p>De cómo funciona lo que no se ve: la energía, las emociones que guardamos, las ideas que repetimos y la guía espiritual, con discernimiento para no perderse en ella.</p>
<p>Y de cómo llevar todo eso al cuerpo, a la casa y a la gente que quieres. Ahí es donde se nota.</p></section>''',
  [('De dónde viene Divine Touch?', 'De Satya y Navkiran, que lo han ido recibiendo, practicando y enseñando durante años. Antes y durante ese camino se formaron en varias tradiciones, entre ellas el Kundalini Yoga, y las honran. Divine Touch no es una rama de ninguna: es un método propio. Lleva ese nombre desde 2022.'),
   ('Qué diferencia hay entre Divine Touch y el Kundalini Yoga?', 'El Kundalini Yoga es una práctica: respiración, movimiento, mantra y meditación. Divine Touch es una enseñanza sobre lo que somos y sobre cómo funciona el mundo espiritual, y una forma de acompañar a otra persona. En School of Love conviven, y la práctica ayuda a sostener lo que se comprende.'),
   ('Cómo es una sesión de Divine Touch?', 'Dura unos noventa minutos y es solo para ti.||Primero conversan: qué te trae y cómo están hoy tu cuerpo, tu mente y tu ánimo. Después te recuestas, respiras y descansas, mientras quien te guía trabaja en silencio y a tu ritmo. Al volver te cuenta, con cuidado y en pocas palabras, lo que recibió para ti. Muchas veces te llevas una respiración, una meditación o un mantra para seguir en tu casa.||<a href="/sesiones">Aquí puedes ver una sesión paso a paso</a>.'),
   ('Cómo termina la gente después de una sesión?', 'Cada persona lo vive a su manera. Calma, paz, liviandad y claridad son palabras que aparecen a menudo.'),
   ('Es una terapia?', 'La sesión es una mezcla entre coaching y una terapia energética y espiritual. No es psicoterapia.'),
   ('Se puede hacer en línea?', 'Sí. Las sesiones son por videollamada, desde cualquier país, o en persona en Cachagua, en la costa central de Chile.'),
   ('Qué se aprende en la formación?', 'La enseñanza completa, primero para vivirla y después para acompañar a otros. Tiene dos niveles y, más adelante, especializaciones. Hoy no hay una fecha abierta: <a href="/formaciones-school-of-love">aquí cuentan cómo saber cuándo parte la próxima</a>.'),
   ('Necesito experiencia?', 'No, ni prepararte de ninguna manera. Llegan personas que recién empiezan y personas con años de práctica, retiros o formaciones que sienten que algo no termina de asentarse.'),
   ('Cómo puedo conocerlo antes?', 'Con una clase completa de Satya y Navkiran, que recibes por correo y ves cuando quieras: <a href="/clase-divine-touch">pedir la clase de Divine Touch</a>. También están <a href="/libros">los dos libros de Satya</a>, que nacieron dentro de esta enseñanza.')],
  [{"@type": "Service", "@id": D + "/divine-touch#servicio", "name": "Sesión de Divine Touch", "serviceType": "Sesión individual de Divine Touch y coaching espiritual", "provider": {"@id": D + "/#escuela"}, "areaServed": "En línea, en español, y en Cachagua, Chile", "url": D + "/sesiones"}],
  f'<p class="cta"><a class="b" href="/sesiones">Ver cómo es una sesión</a></p>')

# ---------- Libros ----------
hoja('/libros', 'Los libros de Satya · Llaves del Alma y Shaeluvaé · School of Love',
  'Llaves del Alma y Shaeluvaé, los dos libros digitales de Satya Singh. Frases y decretos que nacieron dentro de Divine Touch, para leer de a poco.',
  'Los libros de Satya', 'Satya ha escrito dos libros digitales, Llaves del Alma y Shaeluvaé. Los dos nacieron dentro de Divine Touch y se leen de a poco: una frase, una respiración, un día.',
  '', '', f'''<section class="libro"><img src="/i/llaves.webp" alt="Tapa del libro Llaves del Alma, de Satya" width="620" height="878"><div>{h("h2", "Llaves del Alma")}<p>Treinta y tres frases que Satya fue recibiendo en silencio, en meditación y en momentos difíciles. Cada llave trae una poesía, una explicación y una forma de llevarla a tu vida diaria.</p><p>Puedes abrirlo al azar y quedarte con la llave que salga.</p><blockquote><p>Cuando cierro los ojos, despierto.</p><cite>Llave 10</cite></blockquote></div></section>
<section class="libro"><img src="/i/shaeluvae.webp" alt="Tapa del libro Shaeluvaé, de Satya" width="620" height="878"><div>{h("h2", "Shaeluvaé")}<p>El Uno canta. Tú recuerdas. Es un libro de decretos para decir en voz alta: para volver al cuerpo, para soltar el miedo, para abrirse al amor.</p><p>Cada uno viene con una frase breve para llevar en el día, y el libro trae un rito de once minutos, con respiración, para acompañarlos.</p><blockquote><p>El amor no se atrae. Se recuerda.</p><cite>Shaeluvaé</cite></blockquote></div></section>
<p class="cta"><a class="b" href="/comprar-libros">Conseguir los dos libros</a></p><p class="chico">Son digitales, en español, y se entregan por Hotmart.</p>''',
  [('Por cuál empiezo?', 'Si quieres una frase para pensar durante el día, por Llaves del Alma. Si prefieres decir algo en voz alta y tener una práctica corta, por Shaeluvaé.'),
   ('Necesito conocer Divine Touch para leerlos?', 'No. Se entienden solos, y son una buena manera de acercarse a <a href="/divine-touch">lo que enseñan Satya y Navkiran</a>.')], LIB)

# ---------- Quiénes ----------
hoja('/satya-y-navkiran', 'Quiénes son Satya y Navkiran · School of Love',
  'Satya Singh y Navkiran Kaur son los fundadores de School of Love y creadores de Divine Touch. Enseñan quién eres y cómo funciona el mundo espiritual, en palabras simples.',
  'Quiénes son Satya y Navkiran', 'Satya Singh y Navkiran Kaur son los creadores de Divine Touch y los fundadores de School of Love. Son pareja, son profesores de Kundalini Yoga y viven en Chile, en la costa de Cachagua. Enseñan en español a personas de distintos países.',
  '/i/conversar.webp', 'Satya y Navkiran riendo, sentados junto a un armonio',
  f'''<section class="dos"><div id="satya"><img src="/i/satya.webp" alt="Satya Singh, de blanco, mirando hacia arriba" width="700" height="929" loading="lazy">{h("h2", "Satya Singh")}
<p>Es profesor certificado de Kundalini Yoga, por el Kundalini Research Institute, y de Hatha Yoga. Antes trabajó años como ejecutivo en empresas. Dejó esa vida y en 2014 se fue a la India.</p>
<p>Guía el Satsang de los lunes en Portal Origen y las sesiones uno a uno. En su manera de enseñar hay harta conversación, humor y ejemplos de la vida diaria.</p><p>Es autor de <a href="/libros">Llaves del Alma y Shaeluvaé</a>.</p></div>
<div id="navkiran"><img src="/i/navkiran.webp" alt="Navkiran Kaur, de blanco, sonriendo" width="700" height="929" loading="lazy">{h("h2", "Navkiran Kaur")}
<p>Es profesora de Kundalini Yoga y cofundadora de la escuela. Guía clases, meditaciones y sesiones de Divine Touch.</p>
<p>Creó Divine Touch junto a Satya y recibe personas en sesiones uno a uno, en español y en inglés.</p></div></section>''',
  [('Qué es School of Love?', 'Es la escuela espiritual que Satya y Navkiran fundaron hace unos diez años. Su corazón es Divine Touch, la enseñanza propia de los dos sobre quiénes somos, qué es este mundo y cómo funciona el mundo espiritual. El Kundalini Yoga, la respiración, el mantra y la meditación son la práctica que la acompaña.'),
   ('Dónde están?', 'En Cachagua, comuna de Zapallar, en la costa central de Chile. Antes vivieron cinco años en Costa Rica, donde dieron clases y formaciones a gente de muchos países. La mayor parte de lo que hacen hoy es en línea.'),
   ('Han formado a otros profesores?', 'Sí. Han certificado a profesores de Kundalini Yoga de Europa, Estados Unidos, Canadá y Latinoamérica. Ellos también siguen aprendiendo: han estudiado con maestros en India, Nepal, Indonesia y Estados Unidos.'),
   ('Van a eventos?', 'Sí. Guían yoga, meditación y respiración en playas, corridas, hoteles y empresas, desde diez minutos. <a href="/eventos">Aquí está cómo lo hacen</a>.'),
   ('Cómo se puede practicar con ellos?', 'Hay tres formas: en vivo cada lunes en <a href="/portal-origen">Portal Origen</a>, en una <a href="/sesiones">sesión uno a uno</a>, o en <a href="/kundalini-yoga">clases de Kundalini Yoga</a>. Para probar primero, hay <a href="/#regalo">una práctica de regalo de seis minutos</a>.'),
   ('Enseñan en otros idiomas?', 'La escuela funciona en español. Las sesiones uno a uno también pueden ser en inglés.')], hoy='2027-01-01', hoyt='1 de enero de 2027')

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
   ('Hay clases de yoga en Cachagua?', 'Sí. Desde el 5 de enero de 2027 son en persona, los martes a las 9:00 y los jueves a las 19:00, en Café Maya, en Cachagua, comuna de Zapallar. <a href="/yoga-cachagua">Aquí está todo sobre las clases de yoga en Cachagua</a>.'),
   ('Por dónde empiezo?', 'Por algo corto. <a href="/#regalo">La práctica de regalo</a> dura seis minutos y no pide experiencia.')])

# ---------- Yoga en Cachagua (1-ene-2027) ----------
CACH = 'https://cachagua.schooloflove.cl/'
hoja('/yoga-cachagua', 'Yoga en Cachagua y Zapallar · Kundalini Yoga y meditación · School of Love',
  'Clases de yoga en Cachagua, comuna de Zapallar: Kundalini Yoga los martes a las 9:00 y meditación, mantra y respiración los jueves a las 19:00, en Café Maya. Para todos los niveles.',
  'Yoga en Cachagua', 'Satya y Navkiran dan clases de yoga y meditación en Cachagua, en la comuna de Zapallar. Los martes a las 9:00 es Kundalini Yoga, y los jueves a las 19:00, meditación, mantra y respiración. Son en Café Maya, al costado del Colegio Pacífica, y puedes venir sin experiencia.',
  '/i/clase.webp', 'Una clase de Kundalini Yoga con Satya, con los brazos en alto',
  f'''<p class="cta"><a class="b" href="{CACH}?web">Ver las clases y reservar</a></p>
<section>{h("h2", "Dos clases por semana")}<p><strong>Martes, de 9:00 a 10:30. Kundalini Yoga.</strong> Movimiento, respiración y meditación para empezar el día.</p>
<p><strong>Jueves, de 19:00 a 20:30. Meditación, mantra y respiración.</strong> Con algo de movimiento antes, para preparar el cuerpo. Parte el 7 de enero de 2027.</p>
<p>Puedes venir a una o a las dos. Hay catorce lugares por clase y se reservan por WhatsApp.</p></section>''',
  [('Dónde son las clases de yoga en Cachagua?', 'En Café Maya, al costado del Colegio Pacífica. <a href="https://www.google.com/maps?q=-32.5753150,-71.4438829">Ver el punto exacto en el mapa</a>. Llega diez minutos antes.'),
   ('Cuánto cuesta una clase?', f'Puedes venir a una clase suelta o tomar un pack de cuatro o de ocho. Los valores al día están en <a href="{CACH}?web">la página de las clases</a>.'),
   ('Estoy de paso o vengo solo algunos días. Puedo ir?', 'Sí. Reservas una clase y vienes, sin inscripción ni mensualidad.'),
   ('Queda cerca de Zapallar, La Laguna y Maitencillo?', 'Sí. Cachagua está entre Zapallar y La Laguna, por el camino de la costa, y desde Maitencillo se llega por la misma ruta.'),
   ('Necesito experiencia o ser flexible?', 'No. Cada ejercicio se adapta, también sentado en una silla. Si estás embarazada o tienes alguna condición de salud, cuéntanos antes.'),
   ('Qué tengo que llevar?', 'Ropa cómoda, agua, una manta y un mat.'),
   ('En qué se diferencia el Kundalini Yoga de otras clases de yoga?', 'En que la respiración, el mantra y la meditación tienen tanto espacio como la postura. Se practica con los ojos cerrados y en secuencias con tiempos definidos. <a href="/kundalini-yoga">Aquí contamos más sobre el Kundalini Yoga</a>.'),
   ('Quién da las clases?', 'Satya y Navkiran, profesores certificados de Kundalini Yoga y fundadores de School of Love. Son pareja, enseñaron en Costa Rica y hoy viven en Cachagua. <a href="/satya-y-navkiran">Conócelos</a>.'),
   ('Y si no puedo ir en persona?', 'En <a href="/portal-origen">Portal Origen</a> practicamos en vivo los lunes a las 21:00 de Chile, desde cualquier lugar.')],
  [{"@type": "Service", "@id": D + "/yoga-cachagua#clases", "name": "Respira Cachagua, clases de Kundalini Yoga y meditación", "serviceType": "Clases de yoga", "provider": {"@id": D + "/#escuela"}, "url": CACH, "areaServed": [{"@type": "Place", "name": x} for x in ("Cachagua", "Zapallar", "La Laguna de Zapallar", "Maitencillo", "Papudo")]}],
  f'<p class="cta"><a class="b" href="{CACH}?web">Ver las clases y reservar</a></p>', hoy='2027-01-01', hoyt='1 de enero de 2027')

# ---------- Formaciones (misma dirección que Google todavía muestra) ----------
hoja('/formaciones-school-of-love', 'Formaciones de School of Love · Divine Touch y Kundalini Yoga',
  'Las formaciones de Satya y Navkiran: Formación Divine Touch y formación de profesores de Kundalini Yoga. Cómo saber cuándo abre la próxima.',
  'Formaciones de School of Love', 'School of Love forma a personas que quieren profundizar en su práctica o acompañar a otros. Las guían Satya Singh y Navkiran Kaur, en español. El corazón es Divine Touch. Hoy no hay una inscripción abierta; aquí ves qué existe y cómo enterarte primero.',
  '/i/meditar.webp', 'Satya y Navkiran meditando en una sala abierta a la selva',
  f'''<section>{h("h2", "Formación Divine Touch")}<p>Aquí Satya y Navkiran entregan su enseñanza completa: quién eres, cómo funciona la creación, qué hay en el mundo espiritual y cómo discernir en él. Se vive primero en ti. Después aprendes a acompañar a otra persona desde la presencia.</p><p>Tiene dos niveles y, para quienes los terminan, especializaciones. <a href="/divine-touch">Qué es Divine Touch</a></p><p><a class="b" href="/lista-divine-touch">Entrar a la lista de espera</a></p></section>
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

# ---------- Para eventos (Satya, vie 1-ene-2027: para Run and Sand y otros organizadores; fotos sin turbante ni altar) ----------
WAE = 'https://wa.me/56983108065?text=Hola%20Satya%2C%20vi%20la%20p%C3%A1gina%20de%20eventos.%20Te%20cuento%20del%20m%C3%ADo%3A%20'
ev = f'''<section class="hero ev"><picture><img src="/i/e-meditar.webp" alt="Una mujer de espaldas medita sentada, con ropa de deporte, frente al mar" width="1080" height="1350" fetchpriority="high"></picture>
<div class="w">{h("h1", "Yoga, meditación y respiración para tu evento")}<p class="sub">En la playa, antes de una corrida, en un hotel o en una empresa. Desde diez minutos, y sin que nadie tenga experiencia.</p>
<a class="b" href="{WAE}">Cuéntanos de tu evento</a></div></section>
<section class="w">{h("h2", "Según el tiempo que tengas")}
<dl class="tiempos"><div><dt>10 a 20 minutos</dt><dd><strong>Una meditación corta.</strong> Se entra con una técnica de respiración, o pranayama, y a veces con un mantra. De pie o sentados, con la ropa que traigan. Para abrir la jornada, soltar los nervios antes de partir o volver a la calma al llegar.</dd></div>
<div><dt>30 a 45 minutos</dt><dd><strong>Yoga suave y meditación.</strong> Movimiento para pies, caderas y espalda, respiración, y una meditación guiada para terminar.</dd></div>
<div><dt>60 a 90 minutos</dt><dd><strong>Una clase completa de yoga.</strong> Movimiento y posturas, respiración, un buen descanso y una meditación más larga.</dd></div></dl>
<p>La armamos contigo, según el lugar, la hora y la gente que esperas.</p></section>
<section class="w"><img class="ancha" src="/i/e-respirar.webp" alt="Una alumna sentada, con las manos entrelazadas frente al pecho, en una clase en Costa Rica" width="1200" height="800" loading="lazy">{h("h2", "La meditación es nuestro fuerte")}
<p>A mucha gente le dijeron que meditar es poner la mente en blanco. Lo intentó, no le resultó y lo dejó.</p>
<p>Nosotros entramos por la respiración. La mente tiene algo simple que seguir, el pulso baja al botar el aire más lento, y el silencio llega sin forzarlo. Con un mantra pasa algo parecido: la voz hace el trabajo.</p>
<p>Por eso las prácticas cortas también son meditación. En diez minutos, alguien que nunca ha meditado puede sentir de qué se trata.</p></section>
<section class="w">{h("h2", "Quiénes somos")}<div class="dos"><div><img src="/i/e-satya.webp" alt="Satya, con camisa blanca, sonriendo" width="800" height="1000" loading="lazy">{h("h3", "Satya")}<p>Profesor certificado de Kundalini Yoga y de Hatha Yoga. Su especialidad es la meditación a través de la respiración y el mantra. Antes trabajó años como ejecutivo.</p></div>
<div><img src="/i/navkiran.webp" alt="Navkiran, de blanco, sonriendo" width="700" height="929" loading="lazy">{h("h3", "Navkiran")}<p>Profesora de Kundalini Yoga. Fundó School of Love con Satya. Guían juntos las clases, las meditaciones y las formaciones.</p></div></div></section>
<section class="w"><img class="ancha" src="/i/e-clase.webp" alt="Dos mujeres de espaldas, con los brazos arriba, en una clase de yoga abierta a los árboles" width="1200" height="800" loading="lazy">{h("h2", "De dónde venimos")}
<p>Vivimos cinco años en Costa Rica, donde dimos clases y formaciones en centros de yoga, con gente de muchos países. Hemos certificado a profesores de Europa, Estados Unidos, Canadá y Latinoamérica.</p>
<p>También seguimos aprendiendo. Hemos estudiado con maestros en India, Nepal, Indonesia y Estados Unidos.</p>
<p>Hoy vivimos en Cachagua, Chile. Todos los lunes guiamos una meditación en vivo, en línea, para nuestra comunidad.</p></section>
<section class="w"><img class="ancha baja" src="/i/e-mover.webp" alt="Un grupo en una postura de yoga, sobre mats de colores" width="1200" height="600" loading="lazy">{h("h2", "Lo que se necesita")}<p>Un espacio donde cada persona pueda estirar los brazos. Si el grupo es grande, un micrófono de cintillo y un parlante. El valor depende del tiempo, el lugar y el grupo.</p>
<p><a class="b" href="{WAE}">Cuéntanos de tu evento</a></p></section>
<section class="w">{h("h2", "Para conocernos más")}<ul class="lista"><li><a href="https://www.instagram.com/schooloflove_sol/">Instagram<small>269 mil personas nos siguen</small></a></li><li><a href="/portal-origen">Portal Origen<small>Nuestra comunidad de meditación en línea, con más de 340 personas</small></a></li><li><a href="/yoga-cachagua">Clases en Cachagua<small>Yoga los martes y meditación los jueves, en Café Maya</small></a></li></ul></section>'''
DE = 'Yoga, meditación y respiración para eventos, corridas, hoteles y empresas. De diez minutos a una hora y media, en la playa o donde sea. Con Satya y Navkiran, desde Cachagua, Chile.'
pagina('/eventos', 'Yoga, meditación y respiración para eventos · School of Love', DE, ev, [ORG, SAT, NAV, {"@type": "Service", "@id": D + "/eventos", "name": "Yoga, meditación y respiración para eventos", "serviceType": "Clase de yoga y meditación guiada para eventos", "description": DE, "url": D + "/eventos", "provider": {"@id": D + "/#escuela"}, "areaServed": {"@type": "Country", "name": "Chile"}}], img='/i/og-eventos.jpg', clase='interior')

# ---------- Mapa del sitio, robots y llms.txt ----------
NUEVAS = {'/': '2027-01-01', '/eventos': '2027-01-01', '/satya-y-navkiran': '2027-01-01', '/yoga-cachagua': '2027-01-01', '/kundalini-yoga': '2027-01-01'}
PG = [('/', 'Portada'), ('/satya-y-navkiran', 'Quiénes son Satya y Navkiran'), ('/divine-touch', 'Qué es Divine Touch'), ('/libros', 'Los libros de Satya'), ('/kundalini-yoga', 'Qué es el Kundalini Yoga y dónde practicar'), ('/yoga-cachagua', 'Yoga en Cachagua y Zapallar: días, lugar y cómo es una clase'), ('/eventos', 'Yoga, meditación y respiración para eventos, corridas, hoteles y empresas'), ('/formaciones-school-of-love', 'Formaciones'), ('/conciencia', 'La conciencia como campo, texto y video')]
open('public/sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{D}{p if p != "/" else "/"}</loc><lastmod>{NUEVAS.get(p, HOY)}</lastmod></url>\n' for p, _ in PG) + '</urlset>\n')
open('public/robots.txt', 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {D}/sitemap.xml\n')
open('public/llms.txt', 'w').write(f'''# School of Love

> Escuela espiritual de Satya Singh y Navkiran Kaur, con base en Cachagua, Chile. Transmite Divine Touch, su enseñanza propia sobre quiénes somos, qué es este mundo y cómo funciona el mundo espiritual, en sesiones y en formación. Incluye Kundalini Yoga, respiración, mantra y meditación. En español, en línea y en persona.

## Páginas
''' + ''.join(f'- [{t}]({D}{p})\n' for p, t in PG) + f'''
## Cómo participar
- [Una sesión de Divine Touch con Satya o con Navkiran]({D}/sesiones): unos noventa minutos, en línea o en Cachagua.
- [Portal Origen]({D}/portal-origen): comunidad de práctica, en vivo los lunes a las 21:00 de Chile.
- [Cachemira, el llamado del Himalaya]({D}/cachemira): peregrinación prevista para agosto de 2027, por confirmar.
- [Clases de yoga en Cachagua, comuna de Zapallar, Chile]({D}/yoga-cachagua): Respira Cachagua, en Café Maya. Martes 9:00, Kundalini Yoga; jueves 19:00, meditación, mantra y respiración. Valores y reservas: https://cachagua.schooloflove.cl/
- Contacto: satya@schooloflove.cl · WhatsApp +56 9 8310 8065
''')
print('listo')
