// Palabras - diccionario epistemológico para Runik
// Busca una palabra, un nombre, un lugar o una frase y muestra: explicación
// epistemológica, RAE, otro idioma (si no está en la RAE) y numerología.
import QtQuick
import QtCore
import "palabras.js" as P

Window {
    id: app
    width: 640
    height: 960
    visible: true
    visibility: Qt.platform.os === 'android' ? Window.FullScreen : Window.AutomaticVisibility
    title: "Palabras"
    color: "black"

    readonly property color cAcento: "#ffd54a"
    property real fs: Math.max(16, Math.min(width, height) * 0.055 * cfg.zoom)

    // Resultado en pantalla: la frase (si hay más de una palabra) y sus palabras
    property string consulta: ""
    property var conjunto: null
    property var palabras: []
    property int elegida: -1            // -1 = la frase en conjunto
    property int busqueda: 0            // para descartar respuestas de una búsqueda anterior
    property int cambios: 0             // sube con cada dato que llega
    property bool buscando: false
    readonly property var actual: conjunto && elegida < 0 ? conjunto : (palabras.length ? palabras[Math.max(0, elegida)] : null)
    readonly property bool enInicio: actual === null

    Settings {
        id: cfg
        category: "palabras"
        property real zoom: 1.0
        property string historial: "[]"
        property string guardadas: "[]"     // respuestas ya vistas, para no repetir consultas
    }

    // ---------- Voz ----------
    readonly property bool hayRunik: typeof accesibilidad !== "undefined"
    function decir(t) {
        try {
            if (hayRunik && accesibilidad.talkback === true) accesibilidad.anunciar(t)
            else if (hayRunik) accesibilidad.decir(t)
        } catch (e) { console.log("Voz no disponible: " + e) }
    }
    function avisarTalkback(t) {
        try { if (hayRunik && accesibilidad.talkback === true) accesibilidad.anunciar(t) } catch (e) {}
    }
    function callar() {
        try { if (hayRunik) accesibilidad.callar() } catch (e) {}
    }

    // ---------- Internet ----------
    Component {
        id: compEspera
        Timer { interval: 15000; running: true }
    }
    function pedir(url, cb) {
        const x = new XMLHttpRequest()
        let hecho = false
        const espera = compEspera.createObject(app)
        function fin(estado, texto) {
            if (hecho) return
            hecho = true
            espera.stop()
            espera.destroy()
            cb(estado, texto)
        }
        espera.triggered.connect(function() { fin(0, ""); x.abort() })
        x.onreadystatechange = function() {
            if (x.readyState === XMLHttpRequest.DONE) fin(x.status, x.responseText)
        }
        x.open("GET", url)
        // Wikipedia y Wikcionario piden que cada app se identifique
        try { x.setRequestHeader("Api-User-Agent", "Palabras-Runik/1.0 (https://github.com/nextsigner/palabras)") } catch (e) {}
        try { x.setRequestHeader("User-Agent", "Palabras-Runik/1.0 (https://github.com/nextsigner/palabras)") } catch (e) {}
        x.send()
    }

    // ---------- Guardado ----------
    function leerLista(s) { try { const l = JSON.parse(s); return l instanceof Array ? l : [] } catch (e) { return [] } }
    function guardada(r) {
        return leerLista(cfg.guardadas).find(function(g) { return g.v === r.v && g.palabra === r.palabra && g.esFrase === r.esFrase }) || null
    }
    function guardar(r) {
        if (r.enlace || P.huboError(r)) return
        const l = leerLista(cfg.guardadas).filter(function(g) { return g.v === r.v && (g.palabra !== r.palabra || g.esFrase !== r.esFrase) })
        l.unshift(r)
        cfg.guardadas = JSON.stringify(l.slice(0, 60))
    }
    function anotar(texto) {
        const l = leerLista(cfg.historial).filter(function(h) { return h.toLowerCase() !== texto.toLowerCase() })
        l.unshift(texto)
        cfg.historial = JSON.stringify(l.slice(0, 15))
    }

    // ---------- Búsqueda ----------
    function buscar(texto) {
        const ps = P.partir(texto).slice(0, 12)
        if (ps.length === 0) return
        callar()
        const limpio = P.limpiar(texto)
        const n = ++busqueda
        entrada.text = limpio
        entrada.focus = false
        Qt.inputMethod.hide()
        anotar(limpio)
        consulta = limpio
        elegida = -1
        const frase = P.limpiar(limpio).split(" ").length > 1 && ps.length > 1
        const nuevas = ps.map(function(p) { return P.nuevo(p, false) })
        const junto = frase ? P.nuevo(limpio.replace(/^[¿¡"«“]+|[?!.,;:"»”]+$/g, ""), true) : null
        const cola = (junto ? [junto] : []).concat(nuevas)
        for (let i = 0; i < cola.length; i++) {
            const g = guardada(cola[i])
            if (g) Object.assign(cola[i], g)
        }
        palabras = nuevas
        conjunto = junto
        flick.contentY = 0
        buscando = true
        cambios++
        // De a una, para no pasarse del límite de consultas de los diccionarios
        function siguiente(i) {
            if (n !== app.busqueda) return
            if (i >= cola.length) {
                app.buscando = false
                app.avisarTalkback("Listo. Resultado de " + app.consulta)
                return
            }
            const r = cola[i]
            if (r.listo) { siguiente(i + 1); return }
            let sigue = false
            P.buscar(app.pedir, r, function() {
                if (n !== app.busqueda) return
                app.cambios++
                if (r.listo && !sigue) {
                    sigue = true
                    app.guardar(r)
                    siguiente(i + 1)
                }
            })
        }
        siguiente(0)
    }
    function volver() {
        callar()
        if (enInicio) return false
        busqueda++
        buscando = false
        conjunto = null
        palabras = []
        elegida = -1
        entrada.text = ""
        flick.contentY = 0
        return true
    }
    function elegir(i) {
        callar()
        elegida = i
        flick.contentY = 0
    }

    onClosing: function(close) { if (app.volver()) close.accepted = false }

    // ---------- Componentes ----------
    component Texto: Text {
        color: "white"
        font.pixelSize: app.fs
        font.bold: true
        wrapMode: Text.Wrap
        textFormat: Text.PlainText
        lineHeight: 1.1
        Accessible.role: Accessible.StaticText
        Accessible.name: text
    }

    component Boton: Rectangle {
        id: b
        property string text: ""
        property bool marcado: false
        property color colorBorde: "white"
        signal click()
        width: parent ? parent.width : 100
        height: Math.max(app.fs * 2.6, et.contentHeight + app.fs * 1.1)
        radius: app.fs * 0.35
        color: marcado ? app.cAcento : (ma.pressed ? "#444444" : "black")
        border.width: 2
        border.color: marcado ? app.cAcento : colorBorde
        Accessible.role: Accessible.Button
        Accessible.name: text + (marcado ? ", elegido" : "")
        Accessible.focusable: true
        Accessible.onPressAction: b.click()
        Text {
            id: et
            anchors.centerIn: parent
            width: parent.width - app.fs * 0.8
            text: b.text
            color: b.marcado ? "black" : "white"
            font.pixelSize: app.fs
            font.bold: true
            wrapMode: Text.Wrap
            textFormat: Text.PlainText
            horizontalAlignment: Text.AlignHCenter
            Accessible.ignored: true
        }
        MouseArea { id: ma; anchors.fill: parent; onClicked: b.click() }
    }

    // ---------- Buscador, siempre arriba ----------
    Item {
        id: teclas
        anchors.fill: parent
        focus: true
        Keys.onBackPressed: function(e) { e.accepted = app.volver() }
        Keys.onEscapePressed: function(e) { e.accepted = app.volver() }

        Column {
            id: arriba
            x: app.fs * 0.6
            y: app.fs * 0.6
            width: parent.width - app.fs * 1.2
            spacing: app.fs * 0.5

            Rectangle {
                width: parent.width
                height: app.fs * 3
                color: "black"
                radius: app.fs * 0.35
                border.width: entrada.activeFocus ? 4 : 2
                border.color: app.cAcento
                TextInput {
                    id: entrada
                    anchors.fill: parent
                    anchors.leftMargin: app.fs * 0.6
                    anchors.rightMargin: app.fs * 3
                    verticalAlignment: TextInput.AlignVCenter
                    color: "white"
                    selectionColor: app.cAcento
                    selectedTextColor: "black"
                    font.pixelSize: app.fs * 1.15
                    font.bold: true
                    clip: true
                    selectByMouse: true
                    maximumLength: 200
                    EnterKey.type: Qt.EnterKeySearch
                    Accessible.role: Accessible.EditableText
                    Accessible.name: "Palabra o frase a buscar"
                    onAccepted: app.buscar(text)
                    Text {
                        anchors.verticalCenter: parent.verticalCenter
                        width: parent.width
                        elide: Text.ElideRight
                        visible: entrada.text === "" && entrada.preeditText === ""
                        text: "Palabra, nombre, lugar…"
                        color: "#b0b0b0"
                        font.pixelSize: app.fs
                        font.bold: true
                        Accessible.ignored: true
                    }
                }
                Boton {
                    visible: entrada.text !== "" || entrada.preeditText !== ""
                    anchors.right: parent.right
                    anchors.rightMargin: app.fs * 0.25
                    anchors.verticalCenter: parent.verticalCenter
                    width: app.fs * 2.5
                    height: app.fs * 2.5
                    text: "✕"
                    Accessible.name: "Borrar lo escrito"
                    onClick: { Qt.inputMethod.reset(); entrada.text = ""; entrada.forceActiveFocus() }
                }
            }
            Row {
                width: parent.width
                spacing: app.fs * 0.5
                Boton {
                    visible: !app.enInicio
                    width: (parent.width - parent.spacing) / 2
                    text: "‹ Volver"
                    onClick: app.volver()
                }
                Boton {
                    width: app.enInicio ? parent.width : (parent.width - parent.spacing) / 2
                    text: "Buscar"
                    colorBorde: app.cAcento
                    // commit(): toma también lo que el teclado predictivo tiene sin confirmar
                    onClick: { Qt.inputMethod.commit(); app.buscar(entrada.text) }
                }
            }
            Rectangle { width: parent.width; height: 2; color: "white" }
        }

        Flickable {
            id: flick
            anchors.top: arriba.bottom
            anchors.topMargin: app.fs * 0.3
            anchors.bottom: parent.bottom
            width: parent.width
            contentHeight: (app.enInicio ? inicio.height : resultado.height) + app.fs * 3
            clip: true
            boundsBehavior: Flickable.StopAtBounds

            // ---------- Inicio ----------
            Column {
                id: inicio
                visible: app.enInicio
                x: app.fs * 0.6
                y: app.fs * 0.4
                width: flick.width - app.fs * 1.2
                spacing: app.fs * 0.6
                property var historial: app.leerLista(cfg.historial)
                Texto { width: parent.width; text: "PALABRAS"; color: app.cAcento; font.pixelSize: app.fs * 1.4; Accessible.role: Accessible.Heading }
                Texto { width: parent.width; text: "Escribí una palabra o una frase para conocer su número, su explicación epistemológica, la RAE u otro idioma, y cómo se pronuncia si existe en inglés." }
                Texto { visible: inicio.historial.length > 0; width: parent.width; text: "ÚLTIMAS BÚSQUEDAS"; color: app.cAcento }
                Repeater {
                    model: inicio.historial
                    Boton { text: modelData; onClick: app.buscar(modelData) }
                }
                Boton {
                    visible: inicio.historial.length > 0
                    text: "Borrar búsquedas"
                    colorBorde: "#ff6b6b"
                    onClick: { cfg.historial = "[]"; cfg.guardadas = "[]" }
                }
                Texto { width: parent.width; text: "TAMAÑO DE LETRA"; color: app.cAcento }
                Row {
                    width: parent.width
                    spacing: app.fs * 0.5
                    Boton { width: (parent.width - parent.spacing) / 2; text: "A −"; Accessible.name: "Letra más chica"; onClick: cfg.zoom = Math.max(0.6, cfg.zoom - 0.1) }
                    Boton { width: (parent.width - parent.spacing) / 2; text: "A +"; Accessible.name: "Letra más grande"; onClick: cfg.zoom = Math.min(2.0, cfg.zoom + 0.1) }
                }
                Texto {
                    width: parent.width
                    color: "#c8c8c8"
                    font.pixelSize: app.fs * 0.8
                    text: "Fuentes: RAE (por rae-api.com, no oficial), Wikcionario, Wikipedia y Free Dictionary API (CC BY-SA), traducciones de MyMemory. La numerología es una tradición simbólica, no una ciencia."
                }
            }

            // ---------- Resultado ----------
            Column {
                id: resultado
                visible: !app.enInicio
                x: app.fs * 0.6
                y: app.fs * 0.4
                width: flick.width - app.fs * 1.2
                spacing: app.fs * 0.6
                property var secciones: {
                    app.cambios
                    return app.actual ? P.secciones(app.actual, app.actual.esFrase ? app.palabras : null) : []
                }

                // La frase en conjunto y cada palabra por separado
                Flow {
                    visible: app.conjunto !== null
                    width: parent.width
                    spacing: app.fs * 0.4
                    Boton { text: "TODO JUNTO"; marcado: app.elegida < 0; onClick: app.elegir(-1) }
                    Repeater {
                        model: app.conjunto ? app.palabras.map(function(p) { return p.palabra }) : []
                        Boton {
                            width: Math.min(parent.width, Math.max(app.fs * 4, medida.width + app.fs * 1.6))
                            text: modelData
                            marcado: app.elegida === index
                            onClick: app.elegir(index)
                            TextMetrics { id: medida; font.pixelSize: app.fs; font.bold: true; text: modelData }
                        }
                    }
                }
                Texto {
                    width: parent.width
                    text: app.actual ? (app.cambios, app.actual.titulo || app.actual.palabra) : ""
                    font.pixelSize: app.fs * 1.5
                    Accessible.role: Accessible.Heading
                }
                Texto { visible: app.buscando; width: parent.width; text: "Buscando…"; color: app.cAcento }
                Row {
                    width: parent.width
                    spacing: app.fs * 0.5
                    Boton {
                        width: (parent.width - parent.spacing) / 2
                        text: "Escuchar"
                        onClick: app.decir(P.textoVoz(app.actual, app.actual.esFrase ? app.palabras : null))
                    }
                    Boton { width: (parent.width - parent.spacing) / 2; text: "Callar"; onClick: app.callar() }
                }
                Repeater {
                    model: resultado.secciones
                    Column {
                        id: sec
                        property var s: modelData
                        width: resultado.width
                        spacing: app.fs * 0.5
                        Rectangle { width: parent.width; height: 2; color: app.cAcento }
                        Texto { width: parent.width; text: sec.s.titulo; color: app.cAcento; font.pixelSize: app.fs * 1.1; Accessible.role: Accessible.Heading }
                        Rectangle {
                            visible: !!sec.s.numero
                            anchors.horizontalCenter: parent.horizontalCenter
                            width: app.fs * 5
                            height: width
                            radius: width / 2
                            color: "black"
                            border.width: 4
                            border.color: app.cAcento
                            Texto { anchors.centerIn: parent; text: sec.s.numero || ""; font.pixelSize: app.fs * 3; lineHeight: 1; Accessible.name: "Número " + text }
                        }
                        Texto { width: parent.width; text: sec.s.texto }
                        Texto { visible: !!sec.s.sugerencias && sec.s.sugerencias.length > 0; width: parent.width; text: "¿Quisiste decir?" }
                        Repeater {
                            model: sec.s.sugerencias || []
                            Boton { width: sec.width; text: modelData; onClick: app.buscar(modelData) }
                        }
                    }
                }
            }
        }
    }
}
