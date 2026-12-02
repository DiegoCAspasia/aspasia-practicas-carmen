// Seleccionamos los elementos HTML
const dominio = document.getElementById("dominio");
const codigoHTML = document.getElementById("codigoHTML");
const analizar = document.getElementById("analizar");
const informe = document.getElementById("informe");
const mensaje = document.getElementById("mensaje");

// Función para crear un párrafo con la etiqueta en negrita
function crearParrafo(etiqueta, texto) {
    const parrafo = document.createElement("p");
    const negrita = document.createElement("strong");
    negrita.textContent = etiqueta + " ";
    parrafo.append(negrita, document.createTextNode(String(texto)));
    return parrafo;
}

// Función para crear cualquier elemento HTML de forma segura
function crearElemento(etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto) elemento.textContent = texto;
    return elemento;
}

// Función para crear una sección desplegable 
function crearSeccion(titulo, estado, contenido) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const indicador = document.createElement("span");

    summary.textContent = titulo + " ";
    indicador.className = "indicador " + estado;
    indicador.textContent =
       estado === "verde" ? "Correcto" :
       estado === "naranja" ? "Revisar" : "Problema";

    summary.appendChild(indicador);
    const div = crearElemento("div", "", "contenido-seccion");
    div.appendChild(contenido);
    details.append(summary, div);
    return details;
}    

// Función principal para analizar la página
function analizarPagina() {

    // Recogemos los datos introducidos
    const direccion = dominio.value.trim();
    const html = codigoHTML.value.trim();

    // Comprobamos que se ha introducido el dominio
    if (direccion === "") {
        mensaje.textContent = "Introduce el dominio de la página web.";
        return;
    }

    // Comprobamos que se ha pegado el código HTML
    if (html === "") {
        mensaje.textContent = "Pega el código fuente HTML de la página.";
        return;
    }

    // Comprobamos que el dominio tiene un formato válido
    let url;
    try {
        url = new URL(direccion.includes("://") ? direccion : 
        "https://" + direccion
        );
        if (!["http:", "https:"].includes(url.protocol)) {
            throw new Error("Protocolo no válido");
        }
    } catch (error) {
        mensaje.textContent = "Introduce un dominio válido.";
        return;
    }

    // Convertimos el texto HTML en un documento
    const parser = new DOMParser();
    const documento = parser.parseFromString(html, "text/html");

    mensaje.textContent = "HTML recibido y preparado para analizar.";

    // Extraer el título de la página
    const elementoTitle = documento.querySelector("title");
    const title = elementoTitle ? elementoTitle.textContent.trim() : "";

    // Calcular la longitud del título
    const longitudTitle = title.length;

    // Comprobar el título
    let estadoTitle;
    if (title === "") {
        estadoTitle = "rojo";
    } else if (longitudTitle >= 30 && longitudTitle <= 60) {
        estadoTitle = "verde";
    } else {
        estadoTitle = "naranja";
    }
    const contenidoTitle = document.createElement("div");
    contenidoTitle.append(
        crearParrafo("Título:", title || "No encontrado"),
        crearParrafo("Longitud:", longitudTitle + " caracteres")
    );

    // Extraer la meta description
    const elementoDescription = documento.querySelector(`meta[name="description"]`);
    const description = elementoDescription 
    ? elementoDescription.getAttribute("content") || "" : "";

    // Calcular su longitud
    const longitudDescription = description.trim().length;

    // Comprobar la meta description
    let estadoDescription;
    if (description.trim() === "") {
        estadoDescription = "rojo";
    } else if (
        longitudDescription >= 120 &&
        longitudDescription <= 160
    ) {
        estadoDescription = "verde";
    } else {
        estadoDescription = "naranja";
    }
    const contenidoDescription = document.createElement("div");
    contenidoDescription.append(
        crearParrafo("Descripción:", description || "No encontrada"),
        crearParrafo("Longitud:", longitudDescription + " caracteres")
    );
    
    // Extraer la meta robots
    const elementoRobots = documento.querySelector(`meta[name="robots"]`);
    const robots = elementoRobots ? elementoRobots.getAttribute("content") || "" : "";

    // Comprobar la meta robots
    let estadoRobots;
    if (robots === "") {
        estadoRobots = "verde";
    } else if (/noindex|nofollow/i.test(robots)) {
        estadoRobots = "naranja";
    } else {
        estadoRobots = "verde";
    }
    const contenidoRobots = document.createElement("div");
    contenidoRobots.append(
        crearParrafo("Interpretación:", robots === "" 
            ? "Por defecto: index, follow"
            : "Revisa las instrucciones indicadas para los buscadores."
        )
    );

    // Extraer la etiqueta canonical
    const elementoCanonical = documento.querySelector(`link[rel="canonical"]`);
    const canonical = elementoCanonical ? elementoCanonical.getAttribute("href") || "" : "";

    // Comprobar la canonical
    let canonicalFinal = "";
    let estadoCanonical;
    if (canonical.trim() === "") {
        estadoCanonical = "naranja";
    } else {
        try {
            const urlCanonical = new URL(canonical, url.href);
            if (!["http:", "https:"].includes(urlCanonical.protocol)) {
                throw new Error("URL no válida");
            }
            canonicalFinal = urlCanonical.href;
            estadoCanonical = "verde";
        } catch (error) {
            estadoCanonical = "rojo";
        }
    }
    const contenidoCanonical = document.createElement("div");
    contenidoCanonical.appendChild(
        crearParrafo("URL canonical:", canonicalFinal || "No encontrada o no válida")
    );

// Extraer todos los encabezados H1 hasta H6
const encabezados = documento.querySelectorAll("h1, h2, h3, h4, h5, h6");

// Contar cuántos encabezados H1 hay
const cantidadH1 = documento.querySelectorAll("h1").length;

// Comprobar el estado de los encabezados H1
let estadoEncabezados;
if (cantidadH1 === 0){
    estadoEncabezados = "rojo";
} else if (cantidadH1 > 1) {
    estadoEncabezados = "naranja";
} else {
    estadoEncabezados = "verde";
}
const listaEncabezados = document.createElement("div");
let nivelAnterior = 0;
let haySaltos = false;

encabezados.forEach(encabezado => {
  const nivel = Number(encabezado.tagName.substring(1));
  const texto = encabezado.textContent.trim();
  const div = document.createElement("div");

  div.style.marginLeft = (nivel - 1) * 20 + "px";
  const etiqueta = crearElemento("strong", encabezado.tagName + ": ");

  div.append(etiqueta, document.createTextNode(texto));

  // Comprobar saltos de jerarquía
  if (nivelAnterior !== 0 && nivel > nivelAnterior + 1) {
    haySaltos = true;
    const aviso = crearElemento("p", "Aviso: salto de jerarquía de H" +
        nivelAnterior + " a H" + nivel, "texto error"
    );
    div.appendChild(aviso);
  }
  nivelAnterior = nivel;
  listaEncabezados.appendChild(div);    
});

// Si hay saltos de jerarquía, marcar para revisar
if (haySaltos && estadoEncabezados === "verde") {
    estadoEncabezados = "naranja";
}
const contenidoEncabezados = document.createElement("div");
contenidoEncabezados.append(
    crearParrafo("Total de encabezados:", encabezados.length),
    crearParrafo("Número de H1:", cantidadH1)
);
if (haySaltos) {
    contenidoEncabezados.appendChild(
        crearElemento("p", 
          "Se han detectado saltos en la jerarquía de encabezados.", "texto error")
    );
}
if (encabezados.length === 0) {
    contenidoEncabezados.appendChild(
        crearElemento("p", "No se han encontrado encabezados.")
    );
}
contenidoEncabezados.appendChild(listaEncabezados);

// Extraer todas las imágenes
const imagenes = documento.querySelectorAll("img");
let imagenesSinAlt = 0;
const listaImagenes = document.createElement("div");
imagenes.forEach((imagen, indice) => {
    const origen = imagen.getAttribute("src") || "Sin URL";
    const alt = imagen.getAttribute("alt");
    if (alt === null) {
        imagenesSinAlt++;
    }
    const tarjeta = crearElemento("div", "", "imagen-item");
    tarjeta.appendChild(
        crearElemento("p", "Imagen " + (indice + 1))
    );
    tarjeta.appendChild(
        crearParrafo("URL:", origen)
    );
    const parrafoAlt = document.createElement("p");
    parrafoAlt.appendChild(
        crearElemento("strong", "Texto alternativo: ")
    );
    if (alt === null) {
        parrafoAlt.appendChild(
            crearElemento("span", "Sin atributo alt", "texto error")
        );
    } else {
        parrafoAlt.appendChild(
            document.createTextNode(alt === "" ? "Alt vacío" : alt)
        );
    }
    tarjeta.appendChild(parrafoAlt);
    listaImagenes.appendChild(tarjeta);
});

let estadoImagenes;
if (imagenes.length === 0) {
    estadoImagenes = "naranja";
} else if (imagenesSinAlt === 0) {
    estadoImagenes = "verde";
} else {
    estadoImagenes = "naranja";
}

const contenidoImagenes = document.createElement("div");
contenidoImagenes.append(
    crearParrafo("Total de imágenes:", imagenes.length),
    crearParrafo("Imágenes sin atributo alt:", imagenesSinAlt)
);
if (imagenes.length === 0) {
    listaImagenes.appendChild(
        crearElemento("p", "No se han encontrado imágenes.")
    );
}
contenidoImagenes.appendChild(listaImagenes);

// Extraer todos los enlaces
const enlaces = documento.querySelectorAll("a[href]");

// Contadores de enlaces
let enlacesInternos = 0;
let enlacesExternos = 0;
let enlacesOtros = 0;

let internosNofollow = 0;
let externosNofollow = 0;

const listaInternos = document.createElement("div");
const listaExternos = document.createElement("div");
const listaOtros = document.createElement("div");

enlaces.forEach(enlace => {
    const href = enlace.getAttribute("href");
    const textoEnlace = enlace.textContent.trim() || "Sin texto";
    const rel = enlace.getAttribute("rel") || "";
    const tieneNofollow = rel.toLowerCase().split(/\s+/).includes("nofollow");

    let urlEnlace;
    try {
        urlEnlace = new URL(href, url.href);
    } catch (error) {
        urlEnlace = null;
    }
    let tipo = "otros";

    // Solo HTTP y HTTPS se clasifican como internos o externos
    if (urlEnlace &&
        ["http:", "https:"].includes(urlEnlace.protocol)
    ) {
        if (urlEnlace.hostname === url.hostname) {
            tipo = "interno";
        } else {
            tipo = "externo";
        }
    }
    const tarjeta = crearElemento("div", "", "enlace-item");
    tarjeta.append(
        crearElemento("strong", textoEnlace),
        crearParrafo("URL:", href),
        crearParrafo(
            "Atributo rel:", tieneNofollow ? "Nofollow" : "Follow")
    );
    if (tipo === "interno") {
        enlacesInternos++;
        if (tieneNofollow) {
            internosNofollow++;
        }
        listaInternos.appendChild(tarjeta);
    } else if (tipo === "externo") {
        enlacesExternos++;
        if(tieneNofollow) {
            externosNofollow++;
        }
        listaExternos.appendChild(tarjeta);
    } else {
        enlacesOtros++;
        listaOtros.appendChild(tarjeta);
    }
});

// Preparar el contenido de los enlaces
const contenidoEnlaces = document.createElement("div");
contenidoEnlaces.append(
    crearParrafo("Total de enlaces:", enlaces.length),
    crearParrafo("Enlaces internos:", enlacesInternos),
    crearParrafo("Enlaces externos:", enlacesExternos),
    crearParrafo("Otros Enlaces :", enlacesOtros),
    crearParrafo("Internos con nofollow:", internosNofollow),
    crearParrafo("Externos con nofollow:", externosNofollow),
);
contenidoEnlaces.appendChild(
    crearElemento("h3", "Enlaces internos")
);
if (enlacesInternos === 0) {
    listaInternos.appendChild(
        crearElemento("p", "No se han encontrado enlaces internos.")
    );
}
contenidoEnlaces.appendChild(listaInternos);
contenidoEnlaces.appendChild(
    crearElemento("h3", "Enlaces externos")
);
if (enlacesExternos === 0) {
    listaExternos.appendChild(
        crearElemento("p", "No se han encontrado enlaces externos",)
    );
}
contenidoEnlaces.appendChild(listaExternos);
contenidoEnlaces.appendChild(
    crearElemento("h3", "Otros enlaces")
);
if (enlacesOtros === 0) {
    listaOtros.appendChild(
        crearElemento("p", "No se han encontrado otros enlaces",)
    );
}
contenidoEnlaces.appendChild(listaOtros);    

// Extraer las etiquetas hreflang
const etiquetasHreflang = documento.querySelectorAll(`link[rel~="alternate"][hreflang]`
    );
let estadoHreflang = "verde";


const listaHreflang = document.createElement("div");
etiquetasHreflang.forEach((etiqueta, indice) => {
    const idioma = etiqueta.getAttribute("hreflang") || "";
    const href = etiqueta.getAttribute("href") || "";

if (idioma.trim() === "" || href.trim() === "") {
    estadoHreflang = "rojo";
}
const tarjeta = crearElemento("div", "", "enlace-item");
tarjeta.append(
    crearElemento("strong", "Etiqueta " + (indice + 1)),
    crearParrafo("Idioma:", idioma || "No especificado"),
    crearParrafo("URL:", href || "No especificada")
);
listaHreflang.appendChild(tarjeta);
});
const contenidoHreflang = document.createElement("div");
contenidoHreflang.appendChild(
    crearParrafo("Total de etiquetas:", etiquetasHreflang.length)
);
if (etiquetasHreflang.length === 0) {
    listaHreflang.appendChild(
        crearElemento("p", "No se han encontrado etiquetas hreflang.")
    );
}
contenidoHreflang.appendChild(listaHreflang);

// Generar el informe SEO
const tituloInforme = crearElemento("h2", "Informe SEO");

// Limpiamos el informe anterior y conservamos el mensaje
informe.replaceChildren(tituloInforme, mensaje);
mensaje.textContent = "Análisis completado correctamente.";
informe.append(
     crearSeccion("Title", estadoTitle, contenidoTitle),
     crearSeccion("Meta description", estadoDescription, contenidoDescription),
     crearSeccion("Meta robots", estadoRobots, contenidoRobots),
     crearSeccion("Canonical", estadoCanonical, contenidoCanonical),
     crearSeccion("Encabezados H1-H6", estadoEncabezados, contenidoEncabezados),
     crearSeccion("Imágenes", estadoImagenes, contenidoImagenes),
     crearSeccion("Enlaces internos y externos", "verde", contenidoEnlaces),
     crearSeccion("Etiquetas hreflang", estadoHreflang, contenidoHreflang)
);    
}

// Ejecutamos el análisis al pulsar el botón
analizar.addEventListener("click", analizarPagina);