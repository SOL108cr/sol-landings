"""Tus cinco números: una plantilla, dos páginas. Se edita plantilla.html y se corre: python3 numeros/arma.py (desde vuelve-a-ti/)
general  -> numeros.schooloflove.cl           quien llega por Instagram o Facebook: Portal Origen, y Cachagua en chico
cachagua -> numeros.schooloflove.cl/cachagua  grupos de WhatsApp y correos de la zona: las clases en Café Maya, y Portal Origen en chico
"""
import os,re
A=os.path.dirname(os.path.abspath(__file__));P=os.path.join(A,'..','public')
t=open(os.path.join(A,'plantilla.html'),encoding='utf-8').read()
V={'general':('numeros.html',{'TITULO':'Tus cinco números · School of Love','URL':'https://numeros.schooloflove.cl/','OG_TITULO':'Tus cinco números',
   'OG_TEXTO':'Pon tu fecha de nacimiento y mira qué te da fuerza y qué te toca trabajar, desde los diez cuerpos del Kundalini Yoga.',
   'DONDE':'Portal Origen','CORTA':'numeros.schooloflove.cl','ZONA':''}),
 'cachagua':('numeros-cachagua.html',{'TITULO':'Tus cinco números · Respira Cachagua','URL':'https://numeros.schooloflove.cl/cachagua','OG_TITULO':'Tus cinco números',
   'OG_TEXTO':'Pon tu fecha de nacimiento y mira qué te da fuerza y qué te toca trabajar. Un regalo de Satya y Navkiran, en Cachagua.',
   'DONDE':'las clases','CORTA':'numeros.schooloflove.cl/cachagua','ZONA':' Estoy en la zona de Cachagua.'})}
for v,(f,d) in V.items():
    h=re.sub(r'<!--solo:(\w+)-->\n(.*?)<!--/solo-->\n',lambda m:m.group(2) if m.group(1)==v else '',t,flags=re.S)
    for k,x in d.items(): h=h.replace('{{'+k+'}}',x)
    assert '{{' not in h and 'solo:' not in h,f
    open(os.path.join(P,f),'w',encoding='utf-8').write(h);print(f,len(h))
