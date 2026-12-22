# Palabras

Diccionario epistemológico en QML para [Runik](https://github.com/nextsigner/runik).
Se escribe una palabra de cualquier tipo (cosas, nombres, lugares, ideas) y muestra, en este orden:

1. **Numerología**: el número, el cálculo letra por letra y su explicación.
2. **Epistemológica**: qué se sabe de eso, de dónde viene la palabra, qué clase de conocimiento es,
   cómo se llega a conocer, qué se puede afirmar y qué no, y preguntas para pensar.
   Trae textos propios, que funcionan sin internet: unos 50 conceptos de la teoría del conocimiento
   (`datos.js`) y el origen de más de 200 nombres y apellidos (`nombres.js`).
3. **RAE**: las acepciones del diccionario.
4. **En otro idioma**: solo si la palabra no está en la RAE.
5. **En inglés**: si la palabra también existe en inglés, qué significa, cómo se deletrea y cómo se
   pronuncia, con cada sonido descripto para quien habla español.

Acepta la tilde invertida (Martìn) y la corrige sola (Martín).

Con **dos o más palabras** muestra primero el significado de la frase en conjunto y, con un botón
por palabra, el de cada una por separado.

Letra grande en negrita, blanco sobre negro, lectura en voz alta y etiquetas para TalkBack.

## Cómo probarla

1. Instalar Runik desde [Releases](https://github.com/nextsigner/runik/releases/latest).
2. En Runik, abrir este repositorio: `https://github.com/nextsigner/palabras`
   (o compartirle a Runik el enlace `runik://git=https://github.com/nextsigner/palabras`).

Necesita internet para buscar. Las últimas 60 respuestas quedan guardadas en el dispositivo.

## Numerología

Usa la tabla de 27 letras con Ñ de Zool. Las tildes no cambian el valor.

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|
| A J R | B K S | C L T | D M U | E N V | F Ñ W | G O X | H P Y | I Q Z |

Se suman las letras y se reduce hasta una cifra. Si en el camino aparece un número maestro
(11, 22, 33, 44) o kármico (13, 14, 16, 19), también se explica. Es una tradición simbólica, no una ciencia.

## Fuentes

- RAE: a través de [rae-api.com](https://rae-api.com), servicio no oficial. Sin clave permite
  10 consultas por minuto y 100 por día; cada palabra gasta una o dos.
- [Wikcionario](https://es.wiktionary.org) y [Wikipedia](https://es.wikipedia.org), contenido CC BY-SA.
- [Free Dictionary API](https://dictionaryapi.dev), para el significado y la fonética en inglés.
- [MyMemory](https://mymemory.translated.net) para traducir al español.

Lo que se escribe en el buscador se envía a esos servicios para poder responder.

## Archivos

- `main.qml`: pantalla. `palabras.js`: consultas y numerología. `datos.js` y `nombres.js`: textos propios.
