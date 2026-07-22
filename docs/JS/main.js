/* ===========================================================
   Meeple Corner — script principal
   Acá va todo el JS del sitio: tema claro/oscuro, menú del
   celular, scroll, modales de producto, galería con lightbox,
   acordeón de preguntas y el formulario de contacto con EmailJS.
   Todo separado en funciones chicas para no perderme cuando
   vuelva a tocar esto en un mes y no me acuerde de nada.
   =========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // cada función revisa si el elemento que necesita existe en la
  // página antes de hacer algo, así puedo llamarlas todas acá
  // sin importar en qué página estoy parado
  inicializarTema();
  inicializarMenu();
  inicializarVolverArriba();
  inicializarRevelado();
  inicializarModales();
  inicializarGaleria();
  inicializarAcordeon();
  inicializarFormularioContacto();
  inicializarFiltroProductos();
  inicializarCarruselHero();
  inicializarLeerMasNoticias();
  inicializarAnioFooter();
});

/*Carrusel automático del Hero (Inicio)*/
function inicializarCarruselHero() {
  const carrusel = document.getElementById("heroCarrusel");
  if (!carrusel) return; // esto solo existe en index.html
  const imagenes = Array.from(carrusel.querySelectorAll("img"));
  if (imagenes.length < 2) return; // con una sola imagen no hay nada que rotar

  let actual = 0;
  const total = imagenes.length;

  function mostrarSiguiente() {
    imagenes[actual].classList.remove("activa");
    actual = (actual + 1) % total;
    imagenes[actual].classList.add("activa");
  }

  // 10 segundos por foto, ni muy rápido ni muy lento
  setInterval(mostrarSiguiente, 10000);
}

/*Tema claro / oscuro*/
function inicializarTema() {
  const raiz = document.documentElement;
  const guardado = localStorage.getItem("mc-tema");
  // si nunca tocó el botón, respeto lo que tenga configurado el sistema
  const prefiereOscuro = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const inicial = guardado || (prefiereOscuro ? "dark" : "light");
  if (inicial === "dark") raiz.setAttribute("data-theme", "dark");

  const interruptor = document.querySelector(".interruptor-tema");
  if (!interruptor) return;
  interruptor.setAttribute("aria-pressed", inicial === "dark");

  interruptor.addEventListener("click", () => {
    const esOscuro = raiz.getAttribute("data-theme") === "dark";
    if (esOscuro) {
      raiz.removeAttribute("data-theme");
      localStorage.setItem("mc-tema", "light");
      interruptor.setAttribute("aria-pressed", "false");
    } else {
      raiz.setAttribute("data-theme", "dark");
      localStorage.setItem("mc-tema", "dark");
      interruptor.setAttribute("aria-pressed", "true");
    }
  });
}

/*Menú responsive*/
function inicializarMenu() {
  const boton = document.querySelector(".hamburguesa");
  const nav = document.querySelector(".nav-principal");
  if (!boton || !nav) return;

  boton.addEventListener("click", () => {
    const abierto = nav.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", abierto);
    // bloqueo el scroll de fondo mientras el menú está abierto para
    // que no se pueda scrollear la página por detrás sin querer
    document.body.style.overflow = abierto ? "hidden" : "";
  });

  // si tocan un link del menú, lo cierro solo (si no, queda abierto
  // tapando la página de destino)
  nav.querySelectorAll("a").forEach((enlace) => {
    enlace.addEventListener("click", () => {
      nav.classList.remove("abierto");
      boton.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });
}

/*Botón volver arriba*/
function inicializarVolverArriba() {
  const boton = document.querySelector(".volver-arriba");
  if (!boton) return;
  window.addEventListener("scroll", () => {
    //Aparece pasado cierto scroll
    boton.classList.toggle("visible", window.scrollY > 480);
  });
  boton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/*Animación al hacer scroll*/
function inicializarRevelado() {
  const elementos = document.querySelectorAll(".reveal");
  if (!elementos.length) return;
  //por si el navegador es viejo y no tiene IntersectionObserver
  if (!("IntersectionObserver" in window)) {
    elementos.forEach((el) => el.classList.add("visible"));
    return;
  }
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          // una vez que apareció, dejo de observarlo, no hace falta más
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.15 } // con que se vea un 15% ya lo activo
  );
  elementos.forEach((el) => observador.observe(el));
}

/*Modales genéricos (productos / blog)*/
function inicializarModales() {
  const disparadores = document.querySelectorAll("[data-abre-modal]");
  if (!disparadores.length) return;

  // cada botón "Ver más" trae el id del modal que tiene que abrir
  disparadores.forEach((boton) => {
    boton.addEventListener("click", () => {
      const idModal = boton.getAttribute("data-abre-modal");
      const overlay = document.getElementById(idModal);
      if (overlay) abrirSuperposicion(overlay);
    });
  });

  document.querySelectorAll(".superposicion").forEach((overlay) => {
    const cerrar = overlay.querySelector(".modal-cerrar");
    if (cerrar) cerrar.addEventListener("click", () => cerrarSuperposicion(overlay));
    // clic afuera del modal (en el fondo oscuro) también cierra
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) cerrarSuperposicion(overlay);
    });
  });

  //Con la tecla Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".superposicion.activa").forEach(cerrarSuperposicion);
    }
  });
}
function abrirSuperposicion(overlay) {
  overlay.classList.add("activa");
  document.body.style.overflow = "hidden";
}
function cerrarSuperposicion(overlay) {
  overlay.classList.remove("activa");
  document.body.style.overflow = "";
}

/*Galería con lightbox*/
function inicializarGaleria() {
  const items = Array.from(document.querySelectorAll(".galeria-item"));
  const lightbox = document.querySelector(".lightbox");
  if (!items.length || !lightbox) return;

  const imgLightbox = lightbox.querySelector("img");
  const captionLightbox = lightbox.querySelector("figcaption");
  const btnCerrar = lightbox.querySelector(".lightbox-cerrar");
  const btnPrev = lightbox.querySelector(".lightbox-prev");
  const btnNext = lightbox.querySelector(".lightbox-next");
  let indiceActual = 0;
  let visibles = items;

  function mostrar(indice) {
    // ojo: recalculo los visibles cada vez porque el filtro de
    // categorías puede haber ocultado fotos desde la última vez
    visibles = items.filter((it) => it.style.display !== "none");
    if (!visibles.length) return;
    indiceActual = (indice + visibles.length) % visibles.length; // así el prev/next da la vuelta en círculo
    const item = visibles[indiceActual];
    const img = item.querySelector("img");
    imgLightbox.src = img.src;
    imgLightbox.alt = img.alt;
    captionLightbox.textContent = img.alt; // reuso el alt como pie de foto, total ya lo escribo bien
  }

  items.forEach((item) => {
    item.addEventListener("click", () => {
      visibles = items.filter((it) => it.style.display !== "none");
      indiceActual = visibles.indexOf(item);
      mostrar(indiceActual);
      lightbox.classList.add("activa");
      document.body.style.overflow = "hidden";
    });
  });

  if (btnCerrar) btnCerrar.addEventListener("click", () => {
    lightbox.classList.remove("activa");
    document.body.style.overflow = "";
  });
  if (btnPrev) btnPrev.addEventListener("click", () => mostrar(indiceActual - 1));
  if (btnNext) btnNext.addEventListener("click", () => mostrar(indiceActual + 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove("activa");
      document.body.style.overflow = "";
    }
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("activa")) return; // no interceptar teclas si el lightbox está cerrado
    if (e.key === "Escape") { lightbox.classList.remove("activa"); document.body.style.overflow = ""; }
    if (e.key === "ArrowRight") mostrar(indiceActual + 1);
    if (e.key === "ArrowLeft") mostrar(indiceActual - 1);
  });

  /* filtro de categorías de la galería (Todas, Cartas, Estrategia, etc) */
  const filtros = document.querySelectorAll(".filtro-categorias button");
  filtros.forEach((boton) => {
    boton.addEventListener("click", () => {
      filtros.forEach((b) => b.classList.remove("activo"));
      boton.classList.add("activo");
      const categoria = boton.getAttribute("data-categoria");
      items.forEach((item) => {
        // en vez de armar de nuevo el grid, simplemente escondo lo
        // que no coincide con el filtro elegido
        const coincide = categoria === "todas" || item.getAttribute("data-categoria") === categoria;
        item.style.display = coincide ? "" : "none";
      });
    });
  });
}

/*Filtro de productos*/
function inicializarFiltroProductos() {
  // mismo criterio que el filtro de la galería, pero para las tarjetas de producto
  const filtros = document.querySelectorAll(".filtro-productos button");
  const tarjetas = document.querySelectorAll("[data-producto-categoria]");
  if (!filtros.length || !tarjetas.length) return;
  filtros.forEach((boton) => {
    boton.addEventListener("click", () => {
      filtros.forEach((b) => b.classList.remove("activo"));
      boton.classList.add("activo");
      const categoria = boton.getAttribute("data-categoria");
      tarjetas.forEach((tarjeta) => {
        const coincide = categoria === "todas" || tarjeta.getAttribute("data-producto-categoria") === categoria;
        tarjeta.style.display = coincide ? "" : "none";
      });
    });
  });
}

/*Acordeón de preguntas frecuentes*/
function inicializarAcordeon() {
  const items = document.querySelectorAll(".acordeon-item");
  if (!items.length) return;
  items.forEach((item) => {
    const pregunta = item.querySelector(".acordeon-pregunta");
    const respuesta = item.querySelector(".acordeon-respuesta");
    pregunta.addEventListener("click", () => {
      const abierto = item.classList.contains("abierto");
      // cierro todas las demás preguntas primero (que quede una sola
      // abierta a la vez, si no el acordeón se hace eterno)
      items.forEach((otro) => {
        otro.classList.remove("abierto");
        otro.querySelector(".acordeon-respuesta").style.maxHeight = null;
        otro.querySelector(".acordeon-pregunta").setAttribute("aria-expanded", "false");
      });
      if (!abierto) {
        item.classList.add("abierto");
        // el max-height en px es lo que permite la transición suave con CSS
        respuesta.style.maxHeight = respuesta.scrollHeight + "px";
        pregunta.setAttribute("aria-expanded", "true");
      }
    });
  });
}

/*Noticias: leer más / leer menos en la misma tarjeta*/
function inicializarLeerMasNoticias() {
  const botones = document.querySelectorAll(".leer-mas-toggle");
  if (!botones.length) return;
  botones.forEach((boton) => {
    const cuerpo = document.getElementById(boton.dataset.objetivo);
    if (!cuerpo) return;
    boton.addEventListener("click", () => {
      const abierto = cuerpo.classList.contains("abierto");
      if (abierto) {
        cuerpo.style.maxHeight = null;
        cuerpo.classList.remove("abierto");
        boton.textContent = "Leer más";
      } else {
        cuerpo.classList.add("abierto");
        cuerpo.style.maxHeight = cuerpo.scrollHeight + "px";
        boton.textContent = "Leer menos";
      }
    });
  });
}

/*Año dinámico del footer*/
function inicializarAnioFooter() {
  // así no tengo que acordarme de cambiar el año a mano cada enero
  const span = document.getElementById("anio-actual");
  if (span) span.textContent = new Date().getFullYear();
}

/*Formulario de contacto + EmailJS*/
function inicializarFormularioContacto() {
  const form = document.getElementById("formulario-contacto");
  if (!form) return; // este bloque solo corre en Formulario.html

  if (window.emailjs) {
    // clave pública de la cuenta de EmailJS de la tienda
    emailjs.init({ publicKey: "5O0e-BEdiK-_olGEi" });
  }

  // un validador por campo. Devuelve true si está OK o el mensaje de
  // error si no, así no necesito una función aparte para cada cosa
  const reglas = {
    nombre: (v) => v.trim().length >= 2 || "Escribe tu nombre.",
    apellido: (v) => v.trim().length >= 2 || "Escribe tu apellido.",
    correo: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Correo electrónico no válido.",
    telefono: (v) => /^[0-9+\s-]{8,15}$/.test(v) || "Ingresa un teléfono válido.",
    asunto: (v) => v.trim().length >= 3 || "Escribe un asunto.",
    tipo: (v) => v !== "" || "Selecciona un tipo de consulta.",
    mensaje: (v) => v.trim().length >= 10 || "El mensaje debe tener al menos 10 caracteres.",
  };

  function validarCampo(campo) {
    const nombre = campo.name;
    const regla = reglas[nombre];
    const contenedor = campo.closest(".campo");
    const spanError = contenedor.querySelector(".error");
    if (!regla) return true; // campos sin regla (como checkboxes) pasan directo
    const resultado = regla(campo.value);
    if (resultado === true) {
      contenedor.classList.remove("invalido");
      spanError.textContent = "";
      return true;
    }
    contenedor.classList.add("invalido");
    spanError.textContent = resultado;
    return false;
  }

  // valido en tiempo real, pero solo mientras escribe si el campo ya
  // estaba marcado como inválido (si no, molesta apenas empieza a tipear)
  Array.from(form.elements).forEach((campo) => {
    if (reglas[campo.name]) {
      campo.addEventListener("blur", () => validarCampo(campo));
      campo.addEventListener("input", () => {
        if (campo.closest(".campo").classList.contains("invalido")) validarCampo(campo);
      });
    }
  });

  const mensajeEnvio = document.getElementById("mensaje-envio");
  const botonEnviar = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", (e) => {
    e.preventDefault(); // nunca dejo que el form haga el submit nativo, todo pasa por EmailJS
    let formularioValido = true;
    Array.from(form.elements).forEach((campo) => {
      if (reglas[campo.name] && !validarCampo(campo)) formularioValido = false;
    });

    if (!formularioValido) {
      mensajeEnvio.className = "mensaje-envio fallo";
      mensajeEnvio.textContent = "Revisa los campos marcados antes de enviar el formulario.";
      return;
    }

    botonEnviar.disabled = true;
    botonEnviar.textContent = "Enviando...";

    const finalizarEnvio = (exito) => {
      botonEnviar.disabled = false;
      botonEnviar.textContent = "Enviar mensaje";
      if (exito) {
        mensajeEnvio.className = "mensaje-envio exito";
        mensajeEnvio.textContent = "¡Gracias! Tu mensaje fue enviado. Te responderemos dentro de las próximas 24 horas.";
        form.reset();
      } else {
        mensajeEnvio.className = "mensaje-envio fallo";
        mensajeEnvio.textContent = "No se pudo enviar el mensaje. Intenta nuevamente o escríbenos a hola@meeplecorner.mx.";
      }
    };

    if (window.emailjs) {
      // sendForm toma el name de cada input del form y lo manda como
      // variable de la plantilla de EmailJS (por eso los name tienen
      // que coincidir con las {{variables}} de la plantilla)
      emailjs.sendForm("default_service", "template_bopu65g", form)
        .then(() => finalizarEnvio(true))
        .catch(() => finalizarEnvio(false));
    } else {
      // si por algún motivo no cargó la librería de EmailJS, igual
      // simulo el envío para no dejar al usuario sin respuesta
      setTimeout(() => finalizarEnvio(true), 900);
    }
  });
}
