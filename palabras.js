.pragma library
.import "datos.js" as D
.import "nombres.js" as N
// Motor de Palabras: consultas, lectura de las respuestas, numerología y armado
// del texto. No toca la pantalla: main.qml le pasa la función que pide por internet,
// pedir(url, function(estadoHttp, texto)); estado 0 = sin conexión.

var RAE = "https://rae-api.com/api/words/"
var WIKC = "https://es.wiktionary.org/w/api.php"
var WIKI = "https://es.wikipedia.org/w/api.php"
var WIKC_EN = "https://en.wiktionary.org/api/rest_v1/page/definition/"
var INGLES = "https://api.dictionaryapi.dev/api/v2/entries/en/"
var WIKC_EN_TEXTO = "https://en.wiktionary.org/w/api.php"
var TRAD = "https://api.mymemory.translated.net/get"

// ---------- Texto ----------
function sinTildes(s) {
    // Quita tildes y diéresis, pero conserva la ñ
    return s.toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "ñ")
}
// El teclado suele dar la tilde invertida (Martìn): en español siempre es la otra (Martín)
function corregirTildes(s) {
    return s.normalize("NFC").replace(/[àèìòùÀÈÌÒÙ]/g, function(c) { return "áéíóúÁÉÍÓÚ".charAt("àèìòùÀÈÌÒÙ".indexOf(c)) })
}
function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1) }
function limpiar(s) {
    return (s || "").normalize("NFC").replace(/[\u200b\u200e\u200f\ufeff]/g, "").replace(/\s+/g, " ").trim()
}
function prolijo(s) {
    return limpiar((s || "").replace(/\[\d+\]/g, "").replace(/\(\s*[,;.]*\s*\)/g, "").replace(/\u200b/g, ""))
        .replace(/ ([,.;:])/g, "$1")
}
function recortar(s, max) {
    if (s.length <= max) return s
    var c = s.slice(0, max)
    var p = Math.max(c.lastIndexOf(". "), c.lastIndexOf("; "))
    if (p > max * 0.5) return c.slice(0, p + 1)
    return c.slice(0, c.lastIndexOf(" ")) + "…"
}
function sinHtml(h) {
    return prolijo((h || "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ").replace(/&quot;/g, "\"").replace(/&#39;/g, "'")
        .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"))
}
function partir(consulta) {
    // Saca los signos de los bordes de cada palabra y las repetidas
    var ps = limpiar(consulta).split(" "), r = [], vistas = {}
    for (var i = 0; i < ps.length; i++) {
        var p = ps[i].replace(/^[¿?¡!.,;:()\[\]"'«»“”‘’…\-]+|[¿?¡!.,;:()\[\]"'«»“”‘’…\-]+$/g, "")
        if (p === "" || vistas[p.toLowerCase()]) continue
        vistas[p.toLowerCase()] = true
        r.push(p)
    }
    return r
}
function json(t) { try { return JSON.parse(t) } catch (e) { return null } }
function q(s) { return encodeURIComponent(s) }

// ---------- Numerología ----------
// Tabla de 27 letras con Ñ, la misma de Zool (nextsigner/zoolv4, ZoolNumPit)
var TABLA = { a:1,j:1,r:1, b:2,k:2,s:2, c:3,l:3,t:3, d:4,m:4,u:4, e:5,n:5,v:5, f:6,"ñ":6,w:6, g:7,o:7,x:7, h:8,p:8,y:8, i:9,q:9,z:9 }
function numerologia(texto) {
    var s = sinTildes(texto), letras = [], suma = 0
    for (var i = 0; i < s.length; i++) {
        var c = s.charAt(i), v = TABLA[c]
        if (v === undefined) {
            if (c < "0" || c > "9") continue
            v = parseInt(c)
        }
        letras.push({ l: c.toUpperCase(), v: v })
        suma += v
    }
    if (letras.length === 0) return null
    var pasos = [], especiales = [], n = suma
    while (true) {
        if ([11, 22, 33, 44, 13, 14, 16, 19].indexOf(n) >= 0) especiales.push(n)
        if (n < 10) break
        var ds = String(n).split(""), t = 0
        for (var k = 0; k < ds.length; k++) t += parseInt(ds[k])
        pasos.push(ds.join(" + ") + " = " + t)
        n = t
    }
    return { letras: letras, suma: suma, pasos: pasos, especiales: especiales, numero: n }
}
function textoNumero(n) {
    var d = D.numeros[String(n)]
    return d ? n + ". " + d.n + ".\n" + d.t : ""
}
function seccionNumero(texto) {
    var r = numerologia(texto)
    if (!r) return { titulo: "NUMEROLOGÍA", numero: "", texto: "No tiene letras ni números del alfabeto español para calcular." }
    var cuenta = r.letras.map(function(x) { return x.l + "=" + x.v }).join("  ")
    var t = "Cálculo:\n" + cuenta + "\n" + r.letras.map(function(x) { return x.v }).join(" + ") + " = " + r.suma
    if (r.pasos.length) t += "\n" + r.pasos.join("\n")
    t += "\n\nQué significa el " + textoNumero(r.numero)
    for (var i = 0; i < r.especiales.length; i++)
        t += "\n\nAdemás, en el cálculo aparece el " + textoNumero(r.especiales[i])
    return { titulo: "NUMEROLOGÍA", numero: String(r.numero), texto: t }
}

// ---------- RAE ----------
var CATEGORIAS = { noun: "sustantivo", verb: "verbo", adjective: "adjetivo", adverb: "adverbio", pronoun: "pronombre",
    preposition: "preposición", conjunction: "conjunción", interjection: "interjección", article: "artículo" }
function leerRae(estado, texto) {
    var j = json(texto)
    var d = j && j.data
    if (estado === 200 && d && d.meanings && d.meanings.length) {
        var defs = [], origen = "", clase = ""
        for (var i = 0; i < d.meanings.length; i++) {
            var m = d.meanings[i]
            if (!origen && m.origin && m.origin.raw) origen = prolijo(m.origin.raw)
            var ss = m.senses || []
            for (var k = 0; k < ss.length && defs.length < 8; k++) {
                var def = prolijo(ss[k].description || (ss[k].raw || "").replace(/^\d+\.\s+(?:[a-zé]+\.\s+)*/, ""))
                if (!def) continue
                var cat = CATEGORIAS[ss[k].category] || ""
                if (!clase) clase = cat
                var sin = (ss[k].synonyms || []).slice(0, 4)
                defs.push((cat ? "(" + cat + ") " : "") + def + (sin.length ? " Sinónimos: " + sin.join(", ") + "." : ""))
            }
        }
        if (defs.length) return { estado: "si", palabra: limpiar(d.word), defs: defs, origen: origen, clase: clase }
    }
    if (estado === 404 || (j && j.error === "NOT_FOUND") || (estado === 200 && j))
        return { estado: "no", sugerencias: ((j && j.suggestions) || []).slice(0, 5) }
    return { estado: estado === 429 ? "limite" : "error" }
}
function buscarRae(pedir, palabra, cb) {
    pedir(RAE + q(palabra.toLowerCase()), function(e, t) {
        var r = leerRae(e, t)
        // Escrita sin tilde ("filosofia"): se busca sola la forma correcta
        if (r.estado === "no") {
            for (var i = 0; i < r.sugerencias.length; i++) {
                var s = r.sugerencias[i]
                if (s.toLowerCase() !== palabra.toLowerCase() && sinTildes(s) === sinTildes(palabra)) {
                    pedir(RAE + q(s), function(e2, t2) {
                        var r2 = leerRae(e2, t2)
                        cb(r2.estado === "si" ? r2 : r)
                    })
                    return
                }
            }
        }
        cb(r)
    })
}

// ---------- Wikcionario ----------
var ES_CLASE = /^(sustantivo|verbo|adjetivo|adverbio|pronombre|preposici|conjunci|interjecci|art[ií]culo|locuci|refr[aá]n|abreviatura|sigla|acr[oó]nimo|s[ií]mbolo|forma|prefijo|sufijo|numeral|expresi|frase|nombre|onomatopeya|part[ií]cula|contracci|d[ií]grafo|letra)/i
var NO_DEF = /^(uso|[aá]mbito|sin[oó]nimos?|ant[oó]nimos?|ejemplos?|relacionad[oa]s?|hip[oó]nimos?|hiper[oó]nimos?|derivad[oa]s?|variantes?|plural|singular|nota|registro|cu[aá]nt)/i
// Devuelve [{idioma, etim, defs:[{c: clase, d: definición}]}]
function leerWikcionario(extracto) {
    var idiomas = [], act = null, modo = "", clase = "", esperaDef = false, tema = ""
    var ls = (extracto || "").split("\n")
    for (var i = 0; i < ls.length; i++) {
        var l = prolijo(ls[i])
        if (l === "") continue
        var h = l.match(/^(=+)\s*(.*?)\s*=+$/)
        if (h) {
            esperaDef = false
            if (h[1].length === 2) {
                act = { idioma: h[2], etim: "", defs: [] }
                idiomas.push(act)
                modo = ""
            } else if (/^(etimolog|origen)/i.test(h[2])) modo = "etim"
            else if (ES_CLASE.test(h[2])) { modo = "defs"; clase = h[2] }
            else modo = ""
            continue
        }
        if (!act) continue
        if (modo === "etim") {
            if (!act.etim && !/si puedes, incorp|falta agregar|^\d+$/i.test(l) && l.length > 5) act.etim = recortar(l, 500)
        } else if (modo === "defs") {
            var m = l.match(/^(\d+)(?:\.?[a-z])?[.:)]?(?:\s+(.*))?$/)
            if (m) {
                var resto = m[2] || ""
                // "1 Zoología" es solo el tema: la definición viene en el renglón siguiente
                var sig = ""
                for (var k = i + 1; k < ls.length && sig === ""; k++) sig = prolijo(ls[k])
                var sigEsDef = sig !== "" && !/^(=|\d)/.test(sig) && !NO_DEF.test(sig)
                if (resto === "" || (!/[.!?]$/.test(resto) && sigEsDef)) { tema = resto; esperaDef = true }
                else { act.defs.push({ c: clase, d: resto }); esperaDef = false }
            } else if (esperaDef) {
                if (!NO_DEF.test(l)) act.defs.push({ c: clase, d: (tema ? "[" + tema.replace(/[.:]$/, "") + "] " : "") + l })
                esperaDef = false
            }
        }
    }
    return idiomas.filter(function(x) { return x.etim || x.defs.length })
}
function buscarWikcionario(pedir, palabra, original, cb) {
    var formas = [palabra.toLowerCase(), mayuscula(palabra.toLowerCase()), palabra].concat(original ? [original.toLowerCase()] : []), usadas = [], error = false
    formas = formas.filter(function(x) { if (usadas.indexOf(x) >= 0) return false; usadas.push(x); return true })
    function probar(i) {
        if (i >= formas.length) { cb({ idiomas: [], error: error }); return }
        pedir(WIKC + "?action=query&format=json&formatversion=2&redirects=1&prop=extracts&explaintext=1&titles=" + q(formas[i]), function(e, t) {
            var j = json(t)
            if (e !== 200 || !j) error = true
            var p = j && j.query && j.query.pages && j.query.pages[0]
            var ids = p && p.extract ? leerWikcionario(p.extract) : []
            if (ids.length) cb({ idiomas: ids, error: false, forma: formas[i] })
            else probar(i + 1)
        })
    }
    probar(0)
}

// ---------- Wikipedia ----------
function leerPaginas(j) {
    var ps = (j && j.query && j.query.pages) || []
    return ps.filter(function(p) { return !p.missing && !p.invalid }).map(function(p) {
        return { titulo: p.title, texto: recortar(prolijo(p.extract), 900), desc: prolijo(p.description), indice: p.index || 0,
                 ambigua: !!(p.pageprops && p.pageprops.disambiguation !== undefined) }
    }).filter(function(p) { return p.texto !== "" || p.ambigua })
}
function leerVarios(extracto) {
    var ls = (extracto || "").split("\n"), r = []
    for (var i = 0; i < ls.length && r.length < 8; i++) {
        var l = prolijo(ls[i])
        if (/^=+\s*(v[eé]ase|enlaces|referencias)/i.test(l)) break
        if (l.length < 6 || /^=/.test(l) || /:$/.test(l)) continue
        r.push(recortar(l, 220))
    }
    return r
}
var PROPS = "?action=query&format=json&formatversion=2&redirects=1&prop=extracts%7Cdescription%7Cpageprops&ppprop=disambiguation&exintro=1&explaintext=1&exlimit=max"
function buscarWikipedia(pedir, texto, esFrase, cb) {
    var titulos = esFrase ? [texto] : [texto, texto + " (nombre)", texto + " (apellido)"]
    pedir(WIKI + PROPS + "&titles=" + q(titulos.join("|")), function(e, t) {
        var j = json(t)
        if (e !== 200 || !j) { cb({ error: true }); return }
        var ps = leerPaginas(j), r = {}, ambigua = ""
        for (var i = 0; i < ps.length; i++) {
            if (ps[i].ambigua) { ambigua = ambigua || ps[i].titulo; continue }
            if (/\(nombre\)$/.test(ps[i].titulo)) r.nombre = ps[i]
            else if (/\(apellido\)$/.test(ps[i].titulo)) r.apellido = ps[i]
            else r.principal = ps[i]
        }
        if (r.principal) { cb(r); return }
        if (ambigua) {
            // Página con varios significados: se muestra la lista
            pedir(WIKI + "?action=query&format=json&formatversion=2&redirects=1&prop=extracts&explaintext=1&titles=" + q(ambigua), function(e3, t3) {
                var j3 = json(t3), p3 = j3 && j3.query && j3.query.pages && j3.query.pages[0]
                r.varios = leerVarios(p3 && p3.extract)
                if (r.varios.length || r.nombre || r.apellido) cb(r)
                else cercanos()
            })
            return
        }
        if (r.nombre || r.apellido) { cb(r); return }
        cercanos()
        function cercanos() {
        // No hay artículo directo: lo más cercano
        pedir(WIKI + PROPS + "&generator=search&gsrlimit=4&gsrsearch=" + q(texto), function(e2, t2) {
            var j2 = json(t2)
            if (e2 !== 200 || !j2) { cb({ error: true }); return }
            var c = leerPaginas(j2).filter(function(p) { return !p.ambigua })
            c.sort(function(a, b) { return a.indice - b.indice })
            // Mismo título salvo tildes: es el artículo buscado
            if (c.length && sinTildes(c[0].titulo) === sinTildes(texto)) { cb({ principal: c[0] }); return }
            cb({ cercanos: c.slice(0, 2).map(function(p) { return { titulo: p.titulo, desc: p.desc, texto: recortar(p.texto, 350) } }) })
        })
        }
    })
}

// ---------- Otros idiomas ----------
var IDIOMAS = { English: "Inglés", Spanish: "Español", Portuguese: "Portugués", Italian: "Italiano", French: "Francés", German: "Alemán",
    Latin: "Latín", Catalan: "Catalán", Galician: "Gallego", Dutch: "Neerlandés", Swedish: "Sueco", Danish: "Danés", Finnish: "Finés",
    Polish: "Polaco", Romanian: "Rumano", Turkish: "Turco", Hungarian: "Húngaro", Czech: "Checo", Basque: "Vasco", Quechua: "Quechua",
    Japanese: "Japonés", Chinese: "Chino", Russian: "Ruso", Greek: "Griego", Arabic: "Árabe", Hebrew: "Hebreo", Norwegian: "Noruego",
    "Norwegian Bokmål": "Noruego", Icelandic: "Islandés", Irish: "Irlandés", Indonesian: "Indonesio", Tagalog: "Tagalo", Esperanto: "Esperanto",
    "Classical Nahuatl": "Náhuatl clásico", Translingual: "Internacional", Hawaiian: "Hawaiano", Swahili: "Suajili", "Old English": "Inglés antiguo" }
var ORDEN = ["Spanish", "English", "Latin", "Italian", "Portuguese", "French", "German"]
function leerWikcionarioIngles(texto, soloIngles) {
    var j = json(texto), r = []
    if (!j) return r
    for (var k in j) {
        if (!(j[k] instanceof Array)) continue
        for (var i = 0; i < j[k].length; i++) {
            var b = j[k][i], ds = []
            if (soloIngles && b.language !== "English") continue
            for (var n = 0; n < (b.definitions || []).length && ds.length < 2; n++) {
                var d = sinHtml(b.definitions[n].definition)
                if (d) ds.push(d)
            }
            if (!ds.length) continue
            var ya = r.filter(function(x) { return x.idioma === b.language })[0]
            if (ya) { if (ya.defs.length < 3) ya.defs = ya.defs.concat(ds).slice(0, 3) }
            else r.push({ idioma: b.language, defs: ds })
        }
    }
    function peso(x) { var p = ORDEN.indexOf(x.idioma); return p < 0 ? 99 : p }
    r.sort(function(a, b) { return peso(a) - peso(b) })
    return r.slice(0, 3)
}
function traducir(pedir, texto, par, cb) {
    pedir(TRAD + "?q=" + q(texto.slice(0, 450)) + "&langpair=" + q(par), function(e, t) {
        var j = json(t)
        var r = j && String(j.responseStatus) === "200" && j.responseData ? sinHtml(j.responseData.translatedText) : ""
        cb(/MYMEMORY WARNING|INVALID/i.test(r) ? "" : r)
    })
}
function buscarOtroIdioma(pedir, palabra, original, idiomas, cb) {
    var otros = idiomas.filter(function(x) { return !/^espa[ñn]ol/i.test(x.idioma) && x.defs.length })
    if (otros.length) {
        cb({ lista: otros.slice(0, 4).map(function(x) {
            return { idioma: x.idioma, defs: x.defs.slice(0, 3).map(function(d) { return d.d }) } }) })
        return
    }
    var formas = [palabra.toLowerCase(), mayuscula(palabra.toLowerCase())].concat(original ? [original.toLowerCase()] : []), error = false
    function probar(i) {
        if (i >= formas.length) { cb({ lista: [], error: error }); return }
        pedir(WIKC_EN + q(formas[i].replace(/ /g, "_")) + "?redirect=true", function(e, t) {
            if (e !== 200 && e !== 404) error = true
            var ls = e === 200 ? leerWikcionarioIngles(t) : []
            if (!ls.length) { probar(i + 1); return }
            var faltan = ls.length
            ls.forEach(function(x) {
                traducir(pedir, x.defs.join("\n"), "en|es", function(tr) {
                    if (tr) x.defs = [tr]
                    else x.enIngles = true
                    x.idioma = IDIOMAS[x.idioma] || x.idioma
                    if (--faltan === 0) cb({ lista: ls })
                })
            })
        })
    }
    probar(0)
}
function buscarOtroIdiomaFrase(pedir, frase, cb) {
    traducir(pedir, frase, "en|es", function(aEs) {
        traducir(pedir, frase, "es|en", function(aEn) {
            var igual = sinTildes(frase), ls = []
            if (aEs && sinTildes(aEs) !== igual) ls.push({ idioma: "Si está en inglés, en español significa", defs: [aEs] })
            if (aEn && sinTildes(aEn) !== igual) ls.push({ idioma: "Si está en español, en inglés se dice", defs: [aEn] })
            cb({ lista: ls, error: !aEs && !aEn })
        })
    })
}

// ---------- Inglés: significado y pronunciación ----------
function sonidos(ipa) {
    // Saca lo que no es sonido: barras, puntos, enlaces, marcas opcionales
    var s = (ipa || "").split(/[,;~]/)[0].normalize("NFD").replace(/[\u0300-\u036f\u02b0\u02d1\/\[\]().\s\u203f\u2040]/g, "").replace(/:/g, "\u02d0").replace(/'/g, "\u02c8")
    var r = [], fuerza = false, i = 0
    while (i < s.length) {
        var c = s.charAt(i)
        if (c === "\u02c8") { fuerza = true; i++; continue }
        var hallado = null
        for (var k = 0; k < D.sonidosIngles.length; k++) {
            var x = D.sonidosIngles[k]
            if (s.substr(i, x[0].length) === x[0] && (!hallado || x[0].length > hallado[0].length)) hallado = x
        }
        if (!hallado) { i++; continue }
        r.push({ s: hallado[0], es: hallado[1], d: hallado[2], vocal: !!hallado[3], fuerte: fuerza && !!hallado[3] })
        if (hallado[3]) fuerza = false
        i += hallado[0].length
    }
    return r
}
function pronunciacion(palabra, ipa) {
    var letras = palabra.toUpperCase().split("").filter(function(c) { return D.letrasIngles[c.toLowerCase()] })
    var t = "Cómo se deletrea:\n" + letras.map(function(c) { return c + " (" + D.letrasIngles[c.toLowerCase()] + ")" }).join(", ") + "."
    var ss = sonidos(ipa)
    if (!ss.length) return t + "\n\nNo encontré su transcripción fonética."
    var vocales = ss.filter(function(x) { return x.vocal }).length
    // Tilde en la vocal fuerte, para que se lea con el acento correcto
    var suena = ss.map(function(x) {
        return x.fuerte && vocales > 1 ? x.es.replace(/[aeiou]/, function(v) { return "áéíóú".charAt("aeiou".indexOf(v)) }) : x.es
    }).join("")
    t += "\n\nCómo suena:\n" + suena + " (aproximado)\nFonética: /" + ipa.replace(/[\/\[\]]/g, "").trim() + "/"
    t += "\n\nSonido por sonido:\n" + ss.map(function(x, i) {
        return (i + 1) + ". " + (x.es ? x.es.toUpperCase() + ": " : "") + x.d + (x.fuerte && vocales > 1 ? ". Acá va la fuerza de la voz" : "") + "."
    }).join("\n")
    return t
}
function leerIngles(texto) {
    var j = json(texto)
    if (!(j instanceof Array) || !j.length) return null
    var ipa = "", defs = []
    j.forEach(function(en) {
        var fs = (en.phonetics || []).filter(function(f) { return f.text })
        // Se prefiere la pronunciación de Estados Unidos
        fs.sort(function(a, b) { return (/-us\./.test(b.audio || "") ? 1 : 0) - (/-us\./.test(a.audio || "") ? 1 : 0) })
        if (!ipa) ipa = (fs[0] && fs[0].text) || en.phonetic || ""
        ;(en.meanings || []).forEach(function(m) {
            var d = m.definitions && m.definitions[0] && prolijo(m.definitions[0].definition)
            if (d && defs.length < 3) defs.push(d)
        })
    })
    return defs.length ? { ipa: ipa, defs: defs } : null
}
function ipaDeWikcionario(texto) {
    var j = json(texto), p = j && j.query && j.query.pages && j.query.pages[0]
    var m = ((p && p.extract) || "").match(/(?:^|\n)== English ==\n([\s\S]*?)(?=\n== [^=]|$)/)
    var i = m && m[1].match(/IPA[^\/\[\n]*[\/\[]([^\/\]\n]+)[\/\]]/)
    return i ? i[1] : ""
}
function buscarIngles(pedir, r, cb) {
    var p = r.palabra.toLowerCase(), lisa = sinTildes(p)
    // El inglés casi no usa tildes: con tilde solo se busca si es un nombre o no es del español
    if (!/^[a-z'\-]+$/.test(lisa) || (p !== lisa && r.rae.estado === "si" && !N.nombres[lisa])) { cb(null); return }
    function completar(x) {
        x.palabra = N.nombres[lisa] ? mayuscula(lisa) : lisa
        function significado() {
            traducir(pedir, x.defs.join("\n"), "en|es", function(tr) {
                if (tr) x.defs = tr.split("\n").map(prolijo).filter(function(d) { return d !== "" })
                else x.enIngles = true
                cb(x)
            })
        }
        if (sonidos(x.ipa).length) { significado(); return }
        pedir(WIKC_EN_TEXTO + "?action=query&format=json&formatversion=2&redirects=1&prop=extracts&explaintext=1&titles=" + q(x.palabra), function(e, t) {
            x.ipa = ipaDeWikcionario(t)
            significado()
        })
    }
    pedir(INGLES + q(lisa), function(e, t) {
        var x = e === 200 ? leerIngles(t) : null
        if (x) { completar(x); return }
        // No está o no respondió: segunda fuente
        var formas = N.nombres[lisa] ? [mayuscula(lisa), lisa] : [lisa]
        function probar(i) {
            if (i >= formas.length) { cb(null); return }
            pedir(WIKC_EN + q(formas[i]) + "?redirect=true", function(e2, t2) {
                var en = (e2 === 200 ? leerWikcionarioIngles(t2, true) : [])[0]
                if (en) completar({ ipa: "", defs: en.defs })
                else probar(i + 1)
            })
        }
        probar(0)
    })
}

// ---------- Clase de conocimiento ----------
function clasificar(r) {
    if (r.esFrase && !(r.wiki && r.wiki.principal)) {
        // Nombre y apellido: todas las palabras son nombres conocidos
        var todas = partir(r.palabra).filter(function(p) { return !D.enlaces[p.toLowerCase()] })
        return todas.length > 1 && todas.every(function(p) { var l = sinTildes(p); return N.nombres[l] || patronimico(l) }) ? "nombre" : "frase"
    }
    var lisa = sinTildes(r.palabra)
    if (N.nombres[lisa] && !N.nombres[lisa][2]) return "nombre"
    if (patronimico(lisa)) return "apellido"
    var w = r.wiki || {}, p = w.principal, es = espanol(r)
    var cls = ((r.rae && r.rae.clase) || (es && es.defs.length ? es.defs[0].c : "") || "").toLowerCase()
    var propio = /propio/.test(cls)
    if (!r.rae || r.rae.estado !== "si" || propio || r.esFrase) {
        var d = p ? sinTildes(p.desc + " | " + p.texto.slice(0, 260)) : ""
        if (/\bapellido\b/.test(d.split("|")[0])) return "apellido"
        if (/nombre (de pila|propio)|antroponimo/.test(d) || (!p && w.nombre)) return "nombre"
        if (!p && w.apellido) return "apellido"
        if (p && /\([^()]*\d{1,2} de [a-z]+ de \d{3,4}/.test(d)) return "persona"
        if (/\b(ciudad|capital|pais|municipio|localidad|provincia|rio|montaña|cerro|volcan|barrio|isla|continente|departamento|estado|region|comuna|pueblo|lago|oceano|partido|distrito|puente|avenida|calle|planeta|parque)\b/.test(d.split("|")[0]) ||
            /\bes (un |una |el |la )?(ciudad|capital|pais|municipio|localidad|provincia|rio|barrio|isla|estado soberano|pueblo)\b/.test(d)) return "lugar"
        if (/\b(pelicula|novela|libro|cancion|album|serie|videojuego|pintura|obra|poema)\b/.test(d.split("|")[0])) return "obra"
        if (propio) return "nombre"
    }
    if (/verb/.test(cls) && !/adverb/.test(cls)) return "accion"
    if (/adjetiv|adverbi/.test(cls)) return "cualidad"
    if (/(dad|tad|ismo|cion|sion|eza|ncia|logia|sofia|tud)$/.test(sinTildes(r.palabra))) return "abstracto"
    if (D.conceptos[sinTildes(r.palabra)]) return "abstracto"
    if (cls || p) return "cosa"
    if (r.ingles || (r.wikc && r.wikc.idiomas.length) || (r.otro && r.otro.lista.length)) return "extranjera"
    return "desconocida"
}
// Apellidos de la lista, y los terminados en -ez que vienen de un nombre conocido
function patronimico(lisa) {
    if (N.apellidos[lisa]) return N.apellidos[lisa]
    var m = lisa.match(/^(.{3,})ez$/), n = m && (N.nombres[m[1]] ? m[1] : N.nombres[m[1] + "o"] ? m[1] + "o" : "")
    return n ? "Apellido patronímico: «hijo de " + mayuscula(n) + "»." : ""
}
function espanol(r) {
    var ids = (r.wikc && r.wikc.idiomas) || []
    return ids.filter(function(x) { return /^espa[ñn]ol/i.test(x.idioma) })[0] || null
}

// ---------- Búsqueda completa ----------
function nuevo(palabra, esFrase) { 
    var buena = corregirTildes(palabra), r = { v: VERSION, palabra: buena, esFrase: esFrase, listo: false }
    if (buena !== palabra) r.original = palabra
    return r
 }

// Cambia cuando cambia lo que se guarda: descarta respuestas de versiones anteriores
var VERSION = 2

// Llena r y llama a avisar() cada vez que llega algo
function buscar(pedir, r, avisar) {
    if (!r.esFrase && D.enlaces[r.palabra.toLowerCase()]) {
        r.enlace = D.enlaces[r.palabra.toLowerCase()]
        r.listo = true
        avisar()
        return
    }
    var faltan = r.esFrase ? 2 : 3
    function fin() { if (--faltan === 0) r.listo = true; avisar() }
    buscarWikipedia(pedir, r.palabra, r.esFrase, function(w) { r.wiki = w; fin() })
    function sigue() {
        var base = r.rae.estado === "si" && r.rae.palabra && sinTildes(r.rae.palabra) === sinTildes(r.palabra) ? r.rae.palabra : r.palabra
        buscarWikcionario(pedir, base, r.original, function(k) {
            r.wikc = k
            // La tilde invertida era correcta: es de otro idioma (voilà, città)
            if (r.original && k.forma === r.original.toLowerCase()) r.titulo = r.original
            if (r.rae.estado === "si") { fin(); return }
            avisar()
            buscarOtroIdioma(pedir, r.palabra, r.original, k.idiomas, function(o) {
                if (o.lista.length || !r.esFrase) { r.otro = o; fin(); return }
                buscarOtroIdiomaFrase(pedir, r.palabra, function(o2) { r.otro = o2; fin() })
            })
        })
    }
    // La RAE no registra oraciones largas: no se gasta una consulta
    if (r.esFrase && r.palabra.split(" ").length > 4) { r.rae = { estado: "no", sugerencias: [] }; sigue() }
    else buscarRae(pedir, r.palabra, function(x) {
        r.rae = x
        avisar()
        if (!r.esFrase) buscarIngles(pedir, r, function(i) { r.ingles = i; fin() })
        sigue()
    })
}
function huboError(r) {
    return !!((r.rae && (r.rae.estado === "error" || r.rae.estado === "limite")) || (r.wiki && r.wiki.error) ||
              (r.wikc && r.wikc.error) || (r.otro && r.otro.error))
}

// ---------- Armado de lo que se muestra ----------
function lista(defs) { return defs.map(function(d, i) { return defs.length > 1 ? (i + 1) + ". " + d : d }).join("\n\n") }

function resumen(r) {
    if (r.enlace) return r.enlace
    var lisa = sinTildes(r.palabra), nom = N.nombres[lisa]
    if (nom && !nom[2]) return "Nombre de persona. Origen: " + nom[0] + ". Significado: " + nom[1] + "."
    if (patronimico(lisa)) return patronimico(lisa)
    if (r.rae && r.rae.estado === "si") return r.rae.defs[0].replace(/^\([^)]*\) /, "").replace(/ Sinónimos:.*$/, "")
    var es = espanol(r)
    if (es && es.defs.length) return es.defs[0].d
    if (r.wiki && r.wiki.principal) return r.wiki.principal.desc ? mayuscula(r.wiki.principal.desc) + "." : recortar(r.wiki.principal.texto, 200)
    if (r.wiki && r.wiki.varios && r.wiki.varios.length) return r.wiki.varios[0]
    if (r.wiki && r.wiki.nombre) return recortar(r.wiki.nombre.texto, 200)
    if (r.otro && r.otro.lista.length) return r.otro.lista[0].idioma + ": " + recortar(r.otro.lista[0].defs[0], 200)
    if (!r.listo) return "Buscando…"
    return huboError(r) ? "No se pudo consultar." : "Sin significado encontrado."
}

function seccionEpistemologica(r) {
    var b = [], w = r.wiki || {}, es = espanol(r)
    var lisa = sinTildes(r.palabra), propio = D.conceptos[lisa], nom = N.nombres[lisa], ape = patronimico(lisa)
    var id = clasificar(r), c = D.clases[id], palabra = mayuscula(r.titulo || r.palabra)
    function con(t) { return t.split("{p}").join("«" + palabra + "»") }
    // La clase puede cambiar mientras llegan datos: se muestra al final, salvo que ya sea segura
    var segura = r.listo || (nom && !nom[2]) || ape
    if (propio) b.push(propio)
    if (nom) b.push((nom[2] ? "También es un nombre de persona." : palabra + " es un nombre de persona.") + "\nOrigen: " + nom[0] + ".\nSignificado: " + nom[1] + ".")
    if (ape) b.push(ape)
    if (w.principal) b.push("Qué se sabe:\n" + w.principal.texto + "\n(Wikipedia: " + w.principal.titulo + ")")
    if (w.nombre) b.push("Como nombre de persona:\n" + w.nombre.texto + "\n(Wikipedia: " + w.nombre.titulo + ")")
    if (w.apellido) b.push("Como apellido:\n" + w.apellido.texto + "\n(Wikipedia: " + w.apellido.titulo + ")")
    if (w.varios && w.varios.length) b.push("Puede referirse a (Wikipedia):\n\n• " + w.varios.join("\n\n• "))
    var origen = (es && es.etim) || (r.rae && r.rae.origen) || ""
    if (!origen && r.wikc && r.wikc.idiomas.length && r.wikc.idiomas[0].etim)
        origen = r.wikc.idiomas[0].etim + " (" + r.wikc.idiomas[0].idioma + ")"
    if (origen) b.push("Origen de la palabra:\n" + origen)
    if (segura) {
        if (id === "desconocida" && huboError(r)) b.push("No pude clasificar la palabra porque alguna fuente no respondió. Revisá la conexión y volvé a buscar.")
        else {
            b.push("Qué clase de conocimiento es: " + c.n + ".\n" + con(c.t))
            b.push("Cómo se llega a conocer:\n" + con(c.c))
            b.push("Qué se puede afirmar y qué no:\n" + con(c.v))
            b.push("Para pensar:\n" + con(c.q))
        }
    }
    if (w.cercanos && w.cercanos.length)
        b.push("Artículos de Wikipedia relacionados:\n\n" + w.cercanos.map(function(x) { return "• " + x.titulo + ": " + x.texto }).join("\n\n"))
    if (w.error) b.push("Wikipedia no respondió. Revisá la conexión y volvé a buscar.")
    if (!r.listo) b.push("Buscando más…")
    return { titulo: "EPISTEMOLÓGICA", texto: b.join("\n\n") }
}

// Lista de {titulo, texto, numero?, sugerencias?} para la pantalla
function secciones(r, palabras) {
    // La numerología va siempre primero
    var numero = seccionNumero(r.palabra)
    if (r.enlace) return [numero, { titulo: "PALABRA DE ENLACE", texto: r.enlace + "\n\nNo nombra una cosa: sirve para unir o precisar las demás palabras." }]
    var ss = [seccionEpistemologica(r)]
    if (r.esFrase && palabras && palabras.length)
        // Si la frase no tiene artículo propio, su sentido sale primero de sus palabras
        ss[r.wiki && r.wiki.principal ? "push" : "unshift"]({ titulo: "PALABRA POR PALABRA", texto: palabras.map(function(p) { return "• " + mayuscula(p.palabra) + ": " + resumen(p) }).join("\n\n") })
    var rae = r.rae
    if (!rae) ss.push({ titulo: "RAE", texto: "Buscando…" })
    else if (rae.estado === "si") {
        var otra = rae.palabra && rae.palabra.toLowerCase() !== r.palabra.toLowerCase() ? "Entrada: " + rae.palabra + "\n\n" : ""
        ss.push({ titulo: "RAE", texto: otra + lista(rae.defs) })
    } else {
        var aviso = rae.estado === "limite" ? "Se alcanzó el límite de consultas gratis a la RAE (10 por minuto, 100 por día). Probá más tarde."
                  : rae.estado === "error" ? "La RAE no respondió. Revisá la conexión y volvé a buscar."
                  : r.esFrase ? "La RAE no la tiene como expresión. Tocá cada palabra, arriba, para ver su definición."
                  : "No está en el diccionario de la RAE."
        ss.push({ titulo: "RAE", texto: aviso, sugerencias: r.esFrase ? [] : (rae.sugerencias || []) })
        var es = espanol(r)
        if (es && es.defs.length)
            ss.push({ titulo: "EN ESPAÑOL (WIKCIONARIO)", texto: lista(es.defs.slice(0, 6).map(function(d) { return "(" + d.c.toLowerCase() + ") " + d.d })) })
        var o = r.otro
        // El inglés tiene su propia sección
        if (o && r.ingles) o = { lista: o.lista.filter(function(x) { return x.idioma !== "Inglés" }), error: false }
        if (!(r.ingles && o && !o.lista.length))
        ss.push({ titulo: "EN OTRO IDIOMA", texto: !o ? "Buscando…"
            : o.lista.length ? o.lista.map(function(x) { return x.idioma + (x.enIngles ? " (explicado en inglés)" : "") + ":\n" + lista(x.defs) }).join("\n\n")
            : o.error ? "No se pudo consultar. Revisá la conexión y volvé a buscar."
            : "No encontré significado en otro idioma." })
    }
    if (r.ingles) {
        var en = r.ingles
        ss.push({ titulo: "EN INGLÉS", texto: "La palabra " + en.palabra + " existe en inglés." +
            "\n\nQué significa" + (en.enIngles ? " (explicado en inglés)" : "") + ":\n" + lista(en.defs) + "\n\n" + pronunciacion(en.palabra, en.ipa) })
    }
    ss.unshift(numero)
    return ss
}
function textoVoz(r, palabras) {
    var t = r.palabra + ". "
    secciones(r, palabras).forEach(function(s) {
        // La cuenta letra por letra no se lee: solo el resultado
        var x = s.titulo === "NUMEROLOGÍA" && s.numero ? "Número " + s.numero + ". " + s.texto.slice(s.texto.indexOf("Qué significa")) : s.texto
        t += s.titulo.toLowerCase() + ". " + x + " "
    })
    return t.replace(/•/g, "").replace(/\nFonética: .*/g, "")
}
