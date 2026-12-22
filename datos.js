.pragma library
// Datos propios de Palabras: conceptos de teoría del conocimiento, clases de
// palabra, palabras de enlace y significado de los números. Funcionan sin internet.

// Explicación epistemológica escrita para esta app. Claves sin tildes y en minúscula.
var conceptos = {
    "conocimiento": "Es el objeto mismo de la epistemología. La definición clásica, discutida desde el Teeteto de Platón, dice que saber algo es creerlo, que sea verdad y tener una justificación. Edmund Gettier mostró en 1963 que esas tres condiciones pueden no alcanzar.",
    "epistemologia": "Rama de la filosofía que estudia el conocimiento: qué es, de dónde sale, qué lo justifica y hasta dónde llega. En un sentido más estrecho, se ocupa de cómo trabaja y se valida la ciencia.",
    "verdad": "Hay varias teorías. Correspondencia: es verdadero lo que coincide con los hechos. Coherencia: lo que encaja sin contradicción con lo demás que sabemos. Pragmatismo: lo que funciona al ponerlo a prueba. Sin verdad puede haber creencia, pero no conocimiento.",
    "mentira": "Es afirmar algo que quien habla cree falso, con intención de engañar. No es lo mismo que el error: quien se equivoca cree decir la verdad. Importa al conocimiento porque gran parte de lo que sabemos depende del testimonio de otros.",
    "creencia": "Es aceptar que algo es verdad. Es la base del conocimiento, pero no alcanza: una creencia puede ser falsa, o ser verdadera por casualidad. Para volverse saber necesita razones que la sostengan.",
    "opinion": "Los griegos la llamaron doxa y la opusieron a la episteme, el saber fundado. Puede acertar, pero no puede dar razón completa de por qué acierta.",
    "fe": "Es confianza o adhesión a algo sin exigir una prueba concluyente. Se discute si es una fuente de conocimiento distinta de la razón, como sostuvo Tomás de Aquino, o si pertenece a otro orden que el saber.",
    "razon": "Capacidad de inferir, relacionar y justificar. Para el racionalismo (Descartes, Spinoza, Leibniz) es la fuente principal del conocimiento seguro. Kant le puso límites: sin experiencia, la razón gira en el vacío.",
    "experiencia": "Es el contacto con las cosas por los sentidos o por lo vivido. Para el empirismo (Locke, Berkeley, Hume) todo conocimiento del mundo nace de ella. Kant respondió que empieza con la experiencia, pero no todo procede de ella.",
    "duda": "Es suspender el juicio. En Descartes es un método: dudar de todo lo dudable hasta hallar algo firme, el «pienso, luego existo». En ciencia es una virtud: obliga a poner a prueba lo que se da por sabido.",
    "certeza": "Es la seguridad plena de que algo es verdad. Conviene separarla de la verdad misma: se puede estar seguro y equivocado. Hoy se acepta que hay conocimiento sin certeza absoluta.",
    "ciencia": "Forma de conocimiento que explica con teorías, las pone a prueba y las corrige. Popper propuso que lo científico se distingue por poder ser refutado. Kuhn mostró que además avanza por cambios de paradigma.",
    "metodo": "Es el camino ordenado para llegar a un conocimiento y para que otros puedan revisarlo. Ejemplos: la deducción, la inducción, la experimentación, la interpretación de textos.",
    "teoria": "Conjunto organizado de ideas que explica hechos y permite prever otros. En ciencia no significa simple suposición: una teoría fuerte resistió muchas pruebas.",
    "hipotesis": "Respuesta provisional a un problema, formulada para ponerla a prueba. Todavía no es conocimiento: es una candidata.",
    "hecho": "Lo que ocurre o es el caso, con independencia de la opinión. Se discute si hay hechos puros, porque toda observación se hace desde ciertos conceptos previos.",
    "prueba": "Aquello que justifica aceptar algo como verdadero. En matemática es una demostración; en ciencia, evidencia que apoya o refuta; en un juicio, lo que alcanza un nivel exigido de convicción.",
    "evidencia": "Lo que apoya una afirmación. En Descartes es lo que la mente ve con claridad y distinción; en el uso científico actual son los datos que hacen más o menos probable una hipótesis.",
    "logica": "Estudia cuándo una conclusión se sigue de sus premisas. No dice qué es verdad en el mundo: garantiza que, si partimos de verdades, el razonamiento no nos saque de ellas.",
    "intuicion": "Conocimiento inmediato, sin pasos de razonamiento. Para algunos es la base de las primeras verdades; el problema es cómo distinguir una intuición acertada de un prejuicio.",
    "percepcion": "Captar el mundo por los sentidos. El problema clásico es si percibimos las cosas mismas o una imagen que arma la mente, algo que las ilusiones ponen en evidencia.",
    "memoria": "Conserva lo ya conocido. Es fuente de justificación, porque casi todo lo que sabemos lo recordamos, pero es falible: cada recuerdo se reconstruye.",
    "conciencia": "Es darse cuenta: de las cosas, de los propios estados y de uno mismo. Es un caso especial de conocimiento, porque el que conoce y lo conocido parecen ser el mismo.",
    "ignorancia": "Es la falta de conocimiento. Reconocerla ya es un saber: es la enseñanza que Platón pone en boca de Sócrates. Lo más difícil de corregir es ignorar que se ignora.",
    "error": "Es tomar por verdadero lo falso. Para Popper no es un simple fracaso: detectar errores es la manera en que el conocimiento avanza.",
    "sabiduria": "No es solo acumular datos. Aristóteles distinguió la sophia, saber de los principios, de la phrónesis, saber prudente sobre cómo vivir.",
    "filosofia": "Reflexión racional sobre las preguntas más generales: qué hay, qué podemos saber, qué debemos hacer. Su nombre griego significa amor a la sabiduría: buscarla, más que poseerla.",
    "realidad": "Lo que existe con independencia de que lo pensemos, según el realismo. El idealismo responde que solo accedemos a ella a través de la mente. La pregunta epistemológica es cuánto de lo real podemos conocer.",
    "objetividad": "Que un conocimiento valga para cualquiera y no dependa del gusto o interés de uno. En la práctica se busca con crítica entre muchos, datos públicos y pruebas repetibles.",
    "subjetividad": "Lo propio del punto de vista de cada uno. No equivale a falso: el dolor es subjetivo y real. El límite está en querer que valga para todos sin más prueba que sentirlo.",
    "idea": "Para Platón, realidad perfecta que las cosas imitan y que se conoce con la razón. Para los modernos, contenido de la mente. El debate es si algunas ideas son innatas o si todas vienen de la experiencia.",
    "concepto": "Representación general que reúne muchos casos bajo un mismo rasgo. Conocer, decía Kant, exige unir conceptos con lo dado por los sentidos.",
    "lenguaje": "Es medio y límite del conocimiento: con palabras ordenamos y transmitimos lo que sabemos. Wittgenstein pasó de ver el lenguaje como figura del mundo a verlo como un conjunto de usos.",
    "palabra": "Es un signo que une una forma con un significado. Saber una palabra no es solo repetir su definición, sino saber usarla. Platón ya discute en el Crátilo si los nombres son naturales o acordados.",
    "causa": "Lo que produce algo. Hume señaló que nunca vemos la causa misma, solo que una cosa sigue a otra; Kant respondió que la causalidad es una forma con que la mente ordena la experiencia.",
    "tiempo": "San Agustín notó que creemos saber qué es hasta que nos lo preguntan. Para Kant no es una cosa, sino la forma en que ordenamos la experiencia; para la física es una magnitud que se mide y depende del observador.",
    "espacio": "Newton lo pensó como un recipiente absoluto y Leibniz como la relación entre las cosas. Para Kant es la forma con que percibimos lo exterior.",
    "dios": "En epistemología la pregunta es si su existencia se puede conocer, y cómo: por la razón, por la revelación, por la experiencia religiosa, o si excede lo que podemos saber. Teísmo, ateísmo y agnosticismo responden distinto.",
    "alma": "Se la entendió como principio de vida (Aristóteles) o como sustancia que piensa (Descartes). Kant sostuvo que no podemos conocerla como a un objeto. Hoy buena parte de sus preguntas se tratan como el problema de la mente.",
    "mente": "Conocemos la propia desde adentro y la ajena por lo que otros hacen y dicen. De ahí el problema de las otras mentes: qué justifica creer que los demás también sienten.",
    "libertad": "No se la observa como a una cosa: nos sabemos libres al deliberar y decidir. El problema es cómo conciliar esa vivencia con una naturaleza explicada por causas. Kant la consideró condición de la moral más que objeto de conocimiento teórico.",
    "justicia": "Es un concepto normativo: no describe solo lo que hay, sino lo que debería haber. Se discute si puede conocerse por la razón, si nace de un acuerdo o si varía con cada cultura.",
    "amor": "Se lo conoce sobre todo desde lo vivido, y se lo estudia desde la psicología, la biología y la filosofía. En el Banquete de Platón es además un impulso hacia el conocimiento de lo bello.",
    "belleza": "¿Está en la cosa o en quien mira? Para Kant el juicio de gusto es subjetivo y, aun así, pretende que los demás estén de acuerdo.",
    "bien": "Platón lo puso como lo más alto que se puede conocer. Hume advirtió que de lo que es no se deduce sin más lo que debe ser: conocer hechos no basta para conocer el bien.",
    "vida": "La biología la conoce por sus rasgos (metabolismo, herencia, evolución), sin una definición única aceptada. Desde adentro se la conoce viviéndola: son dos accesos distintos a lo mismo.",
    "muerte": "Es un caso límite del conocimiento: la conocemos por la de otros y por la biología, nunca como experiencia propia que luego se pueda contar.",
    "numero": "Los números no se ven ni se tocan y aun así la matemática parece segura. Para el platonismo existen por sí mismos; para otros son construcciones de la mente o reglas de un lenguaje.",
    "numerologia": "Práctica que asigna sentidos simbólicos a los números. Desde la epistemología se la clasifica como creencia o tradición y no como ciencia, porque sus afirmaciones no pasaron pruebas controladas.",
    "astrologia": "Sistema simbólico que relaciona las posiciones de los astros con la vida humana. Popper la usó como ejemplo de saber no científico, por la dificultad de refutar sus afirmaciones. Tiene valor histórico y cultural.",
    "inteligencia": "Capacidad de comprender, resolver y aprender. No se observa en forma directa: se la infiere de lo que alguien hace, y por eso se discute qué miden exactamente las pruebas.",
    "informacion": "Datos con forma y sentido. No es todavía conocimiento: puede ser falsa o no entendida. Pasa a serlo cuando alguien la comprende y tiene razones para aceptarla.",
    "paradigma": "En Kuhn, conjunto de teorías, ejemplos y métodos que comparte una comunidad científica. Define qué preguntas valen y qué cuenta como respuesta, hasta que una crisis lo reemplaza.",
    "escepticismo": "Postura que duda de que podamos alcanzar conocimiento seguro. En su forma radical lo niega; en su forma moderada es una exigencia sana de razones.",
    "empirismo": "Doctrina según la cual el conocimiento del mundo procede de la experiencia. Sus grandes nombres son Locke, Berkeley y Hume.",
    "racionalismo": "Doctrina que ve en la razón la fuente principal del conocimiento y toma a la matemática como modelo. Sus grandes nombres son Descartes, Spinoza y Leibniz."
}

// Qué clase de conocimiento es, según el tipo de palabra
var clases = {
    persona: { n: "Persona", t: "Es un nombre propio que señala a un individuo. A una persona se la conoce de dos maneras: por trato directo, o por testimonios, documentos y obras. Lo que se afirma de ella es conocimiento histórico: vale lo que valgan sus fuentes." },
    nombre: { n: "Nombre de persona", t: "Es un nombre propio: señala a alguien, no describe cómo es. Conocer el origen del nombre es un saber histórico y lingüístico sobre la palabra; no es un saber sobre quien lo lleva." },
    lugar: { n: "Lugar", t: "Es un nombre propio que señala un punto del mundo. Se lo conoce por experiencia, al estar ahí, y por descripción: mapas, geografía e historia. Sus límites y su nombre son en parte una convención humana." },
    accion: { n: "Acción o proceso", t: "Nombra algo que se hace o que pasa. Se lo conoce observándolo y también practicándolo: es la diferencia entre saber qué es algo y saber cómo hacerlo." },
    cualidad: { n: "Cualidad", t: "Nombra una propiedad, algo que solo existe en otra cosa. Se la conoce comparando casos, y conviene preguntar si es medible (como el peso) o si depende de quien juzga (como lo lindo)." },
    abstracto: { n: "Idea abstracta", t: "No se la puede señalar con el dedo: se la conoce pensando, a partir de muchos casos, y su sentido se fija con definiciones y discusión. Por eso cambia según la época y la teoría." },
    obra: { n: "Obra o creación", t: "Es algo hecho por alguien. Se la conoce por contacto directo (leerla, verla, escucharla) y por interpretación: quién la hizo, cuándo y con qué sentido." },
    cosa: { n: "Cosa o hecho del mundo", t: "Es un nombre común: agrupa muchos casos por sus rasgos compartidos. Se lo conoce por los sentidos y por el estudio, y la definición resume qué hace falta para entrar en el grupo." },
    frase: { n: "Expresión de varias palabras", t: "El sentido de una frase nace de sus palabras y de cómo se combinan, pero a veces no es la suma: los refranes, los modismos y los nombres compuestos se aprenden enteros, por el uso." },
    extranjera: { n: "Palabra de otro idioma", t: "Se la conoce por traducción: buscando en nuestra lengua algo que cumpla el mismo papel. La traducción acerca el sentido, pero no siempre lo agota, porque cada idioma reparte el mundo a su manera." },
    desconocida: { n: "Sin clasificar", t: "No encontré con qué clasificarla. Puede ser una palabra nueva, muy local, de otro idioma o escrita de otra manera. Una palabra tiene significado cuando una comunidad la usa con algún acuerdo." }
}

// Palabras de enlace: se explican sin consultar internet
var enlaces = {
    "el": "Artículo: señala algo ya conocido o único.", "la": "Artículo: señala algo ya conocido o único. También pronombre.",
    "los": "Artículo plural: señala varios ya conocidos.", "las": "Artículo plural: señala varias ya conocidas.",
    "lo": "Artículo neutro o pronombre: «lo bueno», «lo vi».", "un": "Artículo: presenta algo no nombrado antes.",
    "una": "Artículo: presenta algo no nombrado antes.", "unos": "Artículo plural: algunos.", "unas": "Artículo plural: algunas.",
    "de": "Preposición: indica pertenencia, origen, materia o tema.", "del": "Unión de «de» y «el».",
    "a": "Preposición: indica dirección, destino o a quién afecta la acción.", "al": "Unión de «a» y «el».",
    "en": "Preposición: indica lugar, tiempo o modo.", "con": "Preposición: indica compañía o instrumento.",
    "sin": "Preposición: indica falta.", "por": "Preposición: indica causa, medio o paso.",
    "para": "Preposición: indica finalidad o destino.", "y": "Conjunción: suma.", "e": "Conjunción: suma, delante del sonido i.",
    "o": "Conjunción: presenta una alternativa.", "u": "Conjunción: alternativa, delante del sonido o.",
    "ni": "Conjunción: suma negaciones.", "que": "Une una parte de la oración con otra, o retoma algo ya nombrado.",
    "se": "Pronombre: la acción recae sobre quien la hace, o no se dice quién la hace.",
    "su": "Posesivo: de él, de ella, de ellos o de usted.", "sus": "Posesivo plural: de él, de ella, de ellos o de usted.",
    "mi": "Posesivo: que me pertenece.", "mis": "Posesivo plural: que me pertenecen.", "tu": "Posesivo: que te pertenece.",
    "tus": "Posesivo plural: que te pertenecen.", "me": "Pronombre: a mí.", "te": "Pronombre: a ti, a vos.",
    "le": "Pronombre: a él, a ella o a usted.", "les": "Pronombre: a ellos o a ustedes.", "nos": "Pronombre: a nosotros."
}

// Significado de los números en la tradición numerológica
var numeros = {
    "1": { n: "Inicio y voluntad", t: "Es el número del comienzo. Simboliza la iniciativa, la independencia, la originalidad y el impulso de abrir camino. Su lado difícil es el egoísmo, la terquedad y el aislamiento." },
    "2": { n: "Unión y equilibrio", t: "Es el número del encuentro con el otro. Simboliza la cooperación, la sensibilidad, la paciencia y la diplomacia. Su lado difícil es la dependencia, la indecisión y el miedo al conflicto." },
    "3": { n: "Expresión y creación", t: "Es el número de la palabra y el arte. Simboliza la comunicación, la alegría, la imaginación y lo social. Su lado difícil es la dispersión, la superficialidad y la exageración." },
    "4": { n: "Orden y base firme", t: "Es el número de la construcción. Simboliza el trabajo, la disciplina, la constancia y lo concreto. Su lado difícil es la rigidez, la rutina y la resistencia al cambio." },
    "5": { n: "Libertad y cambio", t: "Es el número del movimiento. Simboliza la aventura, la curiosidad, los sentidos y la adaptación. Su lado difícil es la inquietud, el exceso y la falta de compromiso." },
    "6": { n: "Amor y responsabilidad", t: "Es el número del hogar y el cuidado. Simboliza la familia, la armonía, el servicio y la belleza. Su lado difícil es el control, el sacrificio de más y la culpa." },
    "7": { n: "Búsqueda interior", t: "Es el número del pensamiento. Simboliza el análisis, el estudio, el silencio y lo espiritual. Su lado difícil es el aislamiento, la desconfianza y la frialdad." },
    "8": { n: "Poder y logro", t: "Es el número de la realización material. Simboliza la autoridad, la organización, la justicia y la abundancia. Su lado difícil es la ambición sin medida y el autoritarismo." },
    "9": { n: "Entrega y cierre", t: "Es el número que completa el ciclo. Simboliza la compasión, la generosidad, la sabiduría y el saber soltar. Su lado difícil es el idealismo sin base y el apego al pasado." },
    "11": { n: "Número maestro: la intuición", t: "Lleva la sensibilidad del 2 a su grado más alto. Simboliza la inspiración, la visión y el ejemplo que ilumina a otros. Su riesgo es la tensión nerviosa." },
    "22": { n: "Número maestro: el gran constructor", t: "Lleva el orden del 4 a gran escala. Simboliza la capacidad de volver realidad grandes ideas. Su riesgo es el peso de exigirse demasiado." },
    "33": { n: "Número maestro: el servicio", t: "Lleva el amor del 6 a su grado más alto. Simboliza la entrega, la enseñanza y el consuelo. Su riesgo es olvidarse de sí mismo." },
    "44": { n: "Número maestro: la obra material", t: "Lleva el logro del 8 a su grado más alto. Simboliza la disciplina puesta al servicio de una obra que dure. Su riesgo es la dureza." },
    "13": { n: "Número kármico: el esfuerzo", t: "Habla de transformar con trabajo paciente lo que se quiso obtener por el camino corto." },
    "14": { n: "Número kármico: la medida", t: "Habla de aprender a usar la libertad con moderación." },
    "16": { n: "Número kármico: la caída del orgullo", t: "Habla de lo que se derrumba para volver a construirse con más humildad." },
    "19": { n: "Número kármico: el uso del poder", t: "Habla de aprender a valerse por sí mismo sin dejar de contar con los demás." }
}
