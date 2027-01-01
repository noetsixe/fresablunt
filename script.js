/* =========================================
   FRESA BLUNT — INTRO GAME
   ========================================= */
const strawberry = document.getElementById("strawberry");
const blunt = document.getElementById("blunt");
const intro = document.getElementById("intro");
const introBackground = document.getElementById("intro-background");
const impact = document.getElementById("impact");
const impactFlash = document.querySelector(".impact-flash");
const transition = document.getElementById("transition");
const mainSite = document.getElementById("main-site");
const chakanaButton = document.getElementById("chakana-button");
const chakanaMenu = document.getElementById("chakana-menu");
const chakanaItems = chakanaMenu.querySelectorAll("button");


function closeChakanaMenu() {
    if (!chakanaMenu.classList.contains("open")) return;

    chakanaMenu.classList.remove("open");
    chakanaButton.classList.remove("menu-active");
    chakanaMenu.classList.add("closing");

    setTimeout(() => {
        chakanaMenu.classList.remove("closing");
    }, 1000);
}

chakanaButton.addEventListener("click", (event) => {
    event.stopPropagation();

    if (chakanaMenu.classList.contains("open")) {
        closeChakanaMenu();
        chakanaButton.classList.remove("menu-active");
        return;
    }

    chakanaMenu.classList.remove("closing");
    chakanaMenu.classList.add("open");
    chakanaButton.classList.add("menu-active");
});

chakanaMenu.addEventListener("click", (event) => {
    event.stopPropagation();
});

chakanaItems.forEach((item) => {
    item.addEventListener("click", () => {
        const sectionId = item.dataset.section;
        const section = document.getElementById(sectionId);

        if (!section) return;

        section.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        closeChakanaMenu();
    });
});

document.addEventListener("click", () => {
    closeChakanaMenu();
});

mainSite.addEventListener("scroll", () => {
    if (chakanaMenu.classList.contains("open")) {
        closeChakanaMenu();
    }
});
const strawberryImage = document.querySelector(".pixel-strawberry");
const shineCanvas = document.getElementById("strawberry-shine");
const shineCtx = shineCanvas.getContext("2d");
const scoreValue = document.getElementById("score-value");
const bgMusic = document.getElementById("bg-music");
const gameMortal = new Audio("./GAMEMORTAL.mp3");
gameMortal.preload = "auto"; // Mantiene el navegador listo

// 1. Descarga automática de respaldo a los 1.5 segundos por si el usuario tarda en hacer clic
window.addEventListener("load", () => {
  setTimeout(() => {
    if (gameMortal.readyState < 2) {
      gameMortal.load();
    }
  }, 1500);
});
const soundToggle = document.getElementById("sound-toggle");
const focusVignette = document.getElementById("focus-vignette");
const soundLabel = document.getElementById("sound-label");
const splashBrand = document.getElementById("splash-brand");
const splashName = document.getElementById("splash-name");
const splashYear = document.getElementById("splash-year");
const hAnimation = document.getElementById("h-animation");

let spotifyController = null;
let spotifyReplayBlocked = false;
let spotifyPlayRequest = 0;
let spotifyEmbedReady = false;

let mainSiteHasBeenEntered = false;

/* =========================================================
   ⭐⭐⭐ ACTUALIZAR ESTRENO AQUÍ ⭐⭐⭐
   Cambia SOLO estos enlaces cuando salga un nuevo estreno.
   ========================================================= */

const currentRelease = {
    youtube: "fNXCnsTqnLw",

    spotify: "https://open.spotify.com/intl-es/album/3GzvBeOCDJqpzjaTQEdE4M?si=CDnFyGyTQ9CIIK-hoehT0Q",

    appleMusic: "https://music.apple.com/bo/song/la-nueva-saya/6843093495",

    amazonMusic: "https://music.amazon.es/tracks/B0HTX77NQX/?ref=dm_sh_5TFCn5CAGCUCiNQ0jfOcJc0Wm",

    youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_mcIYbSRvlje6qmtyhS2wAc18ACd6n8oK4&si=eg0m0CdQF1lK8iGJ&drli=1",

    deezer: "https://link.deezer.com/s/35oRM45JqcAeG0cqSTiLa"
};
/* =========================================
   MEMORIA DE ENTRADA — 24 HORAS
   ========================================= */

const ENTRY_MEMORY_KEY = "fresaEnteredAt";
const ENTRY_MEMORY_TIME = 24 * 60 * 60 * 1000;

const savedEntryTime = Number(
  localStorage.getItem(ENTRY_MEMORY_KEY)
);

const replayIntro =
  sessionStorage.getItem("fresaReplayIntro") === "true";

if (replayIntro) {
  sessionStorage.removeItem("fresaReplayIntro");
}

const returningVisitor =
  !replayIntro &&
  Number.isFinite(savedEntryTime) &&
  Date.now() - savedEntryTime < ENTRY_MEMORY_TIME;

mainSiteHasBeenEntered = returningVisitor;


bgMusic.volume = 0.60;
let audioStartTime = performance.now();
let audioMuted = true;
let audioUnlocked = false;

/* =========================================
   AUDIO: EMPEZAR DESDE LA ENTRADA
   ========================================= */
bgMusic.muted = true;
bgMusic.play()
  .then(() => {
    /* El navegador permitió el autoplay. La canción avanza desde 0:00, pero está silenciosa. */
    audioUnlocked = true;
  })
  .catch(() => {
    /* El navegador bloqueó el autoplay. El tiempo seguirá contando desde que entró la página. */
    audioUnlocked = false;
  });

/* =========================================
   CONTROL DE SONIDO
   ========================================= */
soundToggle.addEventListener("click", async () => {
  if (audioMuted) {
    /* Si el autoplay fue bloqueado, calculamos en qué segundo debería estar. */
    if (!audioUnlocked) {
      const elapsed = (performance.now() - audioStartTime) / 1000;
      if (Number.isFinite(bgMusic.duration) && bgMusic.duration > 0) {
        bgMusic.currentTime = elapsed % bgMusic.duration;
      } else {
        bgMusic.currentTime = elapsed;
      }
    }
    bgMusic.muted = false;
    try {
      await bgMusic.play();
      audioUnlocked = true;
      audioMuted = false;
      soundToggle.classList.add("is-on");
      soundToggle.setAttribute("aria-pressed", "true");
      soundToggle.setAttribute("aria-label", "Apagar sonido");
      soundLabel.textContent = "ON";
    } catch (error) {
    }
  } else {
    /* No detenemos la canción. Solo quitamos el sonido. */
    bgMusic.muted = true;
    audioMuted = true;
    soundToggle.classList.remove("is-on");
    soundToggle.setAttribute("aria-pressed", "false");
    soundToggle.setAttribute("aria-label", "Activar sonido");
    soundLabel.textContent = "OFF";
  }
});

/* =========================================
SPOTIFY — REPRODUCIR AL ENTRAR AL SITIO (OPTIMIZADO)
========================================= */

function startSpotifyOnMainEntry() {
  if (
    !spotifyController ||
    typeof spotifyController.play !== "function" ||
    !spotifyEmbedReady ||
    !mainSiteHasBeenEntered ||
    spotifyReplayBlocked
  ) {
    return;
  }

  try {
    spotifyController.play().catch((error) => {
      // Silencia cualquier bloqueo del navegador sin romper nada
    });
  } catch (e) {
    // Protección adicional
  }
}

// Carga optimizada de Spotify al entrar al sitio principal sin bloquear el hilo principal
function loadSpotifyPlayerAPI() {
  if (window._spotifyApiLoaded) return;
  window._spotifyApiLoaded = true;

  const loadScript = () => {
    if (document.getElementById("spotify-iframe-api")) return;
    const script = document.createElement('script');
    script.id = "spotify-iframe-api";
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    document.body.appendChild(script);
  };

  // Usamos requestIdleCallback si está disponible para no competir con la renderización visual, o un pequeño retardo de seguridad
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(() => loadScript(), { timeout: 1000 });
  } else {
    setTimeout(loadScript, 500);
  }
}

window.onSpotifyIframeApiReady = (IFrameAPI) => {
  const element = document.getElementById("spotify-embed");
  if (!element) return;

  const options = {
    width: "100%",
    height: "152",
    uri: "spotify:playlist:5d1xHYxXLiQb480Zs9787P"
  };

  IFrameAPI.createController(
    element,
    options,
    (EmbedController) => {
      spotifyController = EmbedController;

      const originalPause = spotifyController.pause.bind(spotifyController);
      spotifyController.pause = function (...args) {
        return originalPause(...args);
      };

      spotifyController.addListener("playback_started", () => {
        if (spotifyReplayBlocked) {
          spotifyController.pause();
        }
      });

      spotifyController.addListener("playback_update", (event) => {
        if (spotifyReplayBlocked && !event.data.isPaused) {
          spotifyController.pause();
        }
      });

      spotifyEmbedReady = true;

      if (spotifyReplayBlocked || !mainSiteHasBeenEntered) {
        spotifyController.pause();
        return;
      }

      startSpotifyOnMainEntry();
    }
  );
};




let visits = Number(localStorage.getItem("fresaVisits") || 0);
visits++;
localStorage.setItem("fresaVisits", visits);
scoreValue.textContent = String(visits).padStart(6, "0");

const shineColors = [
  "#ff6bb5",
  "#ff9d5c",
  "#ffe66d",
  "#8ee6a0",
  "#70d9e8",
  "#819cff",
  "#bd82ed"
];
const shineImages = [];
let shineReady = false;
let shineStart = performance.now();
let started = false;
let strawberryPaused = false;
let frame = 1;
let direction = 1;


/* =========================================
   MENSAJES ALEATORIOS DEL INTRO
   ========================================= */
 
const introMessages = [
   
    "recuerda presionar la fresa.",
    "¿ya has estado aquí antes?",
    "quédate y disfrutemos el espacio.",
    "no te vayas.",
    "demasiado tarde para irte.",
    "buena suerte. la vas a necesitar.",
    "si estás esperando algo, nosotros también.",
    "¿estás seguro de que sabes dónde estás?",
    "se filtró la experiencia definitiva.",
    "¿este es un videojuego o qué?",
    "si estás leyendo esto, probablemente estás ignorando el objetivo principal.",
    "no sabemos cuántas vidas te quedan, pero esta pantalla no va a esperar para siempre.",
    "si algo parece fuera de lugar, probablemente lo pusimos ahí a propósito.",
    "no sabemos qué pasa después, pero sería muy raro que te fueras ahora.",
    "¿qué esperas para activar el audio?",
    "no sabemos quién programó esto, pero tenía buen gusto.",
    "recuerda guardar tu partida.",
    "cargando... tu destino está en manos de nadie.",
    "¿qué #%& es tundara?",
    "y... ¿qué haces?",
    "anorrisssss.",
    "TRAKA.",
    "pure fb.",
    "too sweet.",
    "no todo lo dulce es suave.",
    "humareda, i love u.",
    "¿odias el reguetón?",
    "¡que viva el rock!",
    "¿te gustan los videojuegos?",
    "me siento solo. ¿te quedas conmigo?",
    "hmmm... cancacho.",
    "hmmm... ¿un cevichito?",
    "espera el tumpa tumpa.",
    "PUM PUM... pum pum... PUM PUM...pum, pum...",
    "solo en tu mirar...",
    "...fantasía lunar.",
    "¿sabías que existen fresas blancas conocidas como pineberries, cuyo aroma puede recordar al de la piña?",
    "una fresa puede tener alrededor de 200 semillas en su superficie.",
    "la tuntuna está ligada a la historia musical y dancística del altiplano. su relación con el tundique y la historia de los caporales tiene distintas interpretaciones.",
    "en 1977, el guitarrista paco de lucía y el percusionista rubem dantas incorporaron el cajón peruano al flamenco. un instrumento afroperuano terminó transformando el sonido de una tradición musical española.",
    "la luz visible es solo una fracción del espectro electromagnético. las ondas de radio, los rayos x y la radiación infrarroja también forman parte de él, aunque nuestros ojos no puedan verlas."

];

const introMessage = document.getElementById("intro-message");

let messageTimer = null;
let lastMessageIndex = -1;
let messagesStopped = false;

function showRandomMessage() {
  if (messagesStopped || !introMessage) return;

  let index;

  do {
    index = Math.floor(Math.random() * introMessages.length);
  } while (index === lastMessageIndex && introMessages.length > 1);

  lastMessageIndex = index;

  introMessage.textContent = introMessages[index];
  introMessage.classList.add("message-visible");

  messageTimer = setTimeout(() => {
    introMessage.classList.remove("message-visible");

    messageTimer = setTimeout(() => {
      showRandomMessage();
    }, 2500);

  }, 8000);
}

function stopIntroMessages() {
  messagesStopped = true;

  if (messageTimer) {
    clearTimeout(messageTimer);
    messageTimer = null;
  }

  if (introMessage) {
    introMessage.classList.remove("message-visible");
  }
}

setTimeout(() => {
  showRandomMessage();
}, 5000);

/* =========================================
   ANIMACIÓN IDLE DE LA FRESA
   ========================================= */
function animateStrawberry() {
   if (strawberryPaused) return;
  const sprite = `url("./Fresa${frame}.png")`;
  strawberryImage.style.backgroundImage = sprite;
  strawberryImage.style.setProperty("--strawberry-mask", sprite);
  frame += direction;
  if (frame >= 6) {
    frame = 6;
    direction = -1;
  }
  if (frame <= 1) {
    frame = 1;
    direction = 1;
  }
  setTimeout(animateStrawberry, 110);
}
strawberryImage.style.backgroundImage = 'url("./Fresa1.png")';
strawberryImage.style.setProperty(
  "--strawberry-mask",
  'url("./Fresa1.png")'
);

requestAnimationFrame(() => {
  animateStrawberry();
});
/* =========================================
   PREPARAR DESTELLO
   ========================================= */
for (let i = 1; i <= 6; i++) {
  const img = new Image();
  img.onload = () => {
    shineImages[i] = img;
    if (i === 6) {
      shineReady = true;
      shineCanvas.width = img.naturalWidth;
      shineCanvas.height = img.naturalHeight;
      shineCtx.imageSmoothingEnabled = false;
      animateRainbowShine();
    }
  };
  img.src = `./Fresa${i}.png`;
}

/* =========================================
   PRECARGAR FRAMES DE LA FRESA
   ========================================= */
for (let i = 1; i <= 6; i++) {
  const img = new Image();
  img.src = `./Fresa${i}.png`;
}

/* =========================================
   CLICK / TOUCH EN LA FRESA
   ========================================= */
function vibrateDevice(pattern = 100) {
  try {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      navigator.vibrate(pattern);
    }
  } catch (e) {
    // El dispositivo simplemente no soporta vibración
  }
}

strawberry.addEventListener("click", () => {
   
  // ---> BLINDAJE EXTRA: Si el usuario tocó la fresa de inmediato, forzamos la carga por si acaso <---
  if (gameMortal.readyState < 2) {
    gameMortal.load();
  }

  // ---> AGREGA ESTA LÍNEA AQUÍ <---
  preloadHeavyAnimationAssets();

   spotifyReplayBlocked = false;
  spotifyPlayRequest++;
   
  stopIntroMessages();
  vibrateDevice([80, 40, 140]);

  gameMortal.currentTime = 0;
  gameMortal.muted = false;
  gameMortal.play().catch(() => {});
   
  starfieldPaused = true;
   
  const hud = document.querySelector(".arcade-hud");
  const soundToggle = document.getElementById("sound-toggle");
  hud.classList.add("hud-vanish");
  soundToggle.classList.add("hud-vanish");
  intro.classList.add("press-start-hide");
  bgMusic.pause();
  bgMusic.currentTime = 0;
  bgMusic.muted = true;
  soundToggle.classList.remove("is-on");
  soundToggle.setAttribute("aria-pressed", "false");
  soundToggle.setAttribute("aria-label", "Activar sonido");
  soundLabel.textContent = "OFF";

  if (started) return;
  started = true;
strawberryPaused = true;
  strawberry.style.pointerEvents = "none";
  strawberry.classList.add("strawberry-hit");

  setTimeout(() => {
    // Primer parpadeo
    vibrateDevice([25]);
strawberry.style.visibility = "hidden";
    setTimeout(() => {
      strawberry.style.visibility = "visible";
      // Segundo parpadeo
      setTimeout(() => {
        vibrateDevice([25]);
strawberry.style.visibility = "hidden";
        setTimeout(() => {
  strawberry.style.visibility = "visible";

setTimeout(() => {
  strawberryPaused = false;
  animateStrawberry();
}, 500);

  const introBackground = document.getElementById("intro-background");
  introBackground.classList.add("stars-fade-out");
  focusVignette.classList.add("focus-active");

  setTimeout(() => {
    dropBlunt();
  }, 300);
}, 180);
      }, 180);
    }, 180);
  }, 600);
});

/* =========================================
   CAÍDA DEL BLUNT (OPTIMIZADO PARA EL HILO PRINCIPAL)
   ========================================= */
const bluntFrames = [];
for (let i = 0; i < 6; i++) { // Precargamos solo la mitad inicial para liberar el hilo principal
  const img = new Image();
  img.src = `./pixil-frame-${i}.png`;
  bluntFrames.push(img);
}

// Contenedores vacíos para las animaciones pesadas
const bbFrames = [];
const a1Frames = [];
const hFrames = [];
let heavyAssetsLoaded = false;

// Función para cargar los frames pesados solo cuando el usuario interactúa
function preloadHeavyAnimationAssets() {
  if (heavyAssetsLoaded) return;
  heavyAssetsLoaded = true;

  // Resto de frames de blunt
  for (let i = 6; i < 12; i++) {
    const img = new Image();
    img.src = `./pixil-frame-${i}.png`;
    bluntFrames.push(img);
  }

  /* FRAMES BB 14 → 21 */
  for (let i = 14; i <= 21; i++) {
    const img = new Image();
    img.src = `./BB (${i}).png`;
    bbFrames.push(img);
  }

  /* FRAMES A1 1 → 31 */
  for (let i = 1; i <= 31; i++) {
    const img = new Image();
    img.src = `./A1 (${i}).png`;
    a1Frames.push(img);
  }

  /* FRAMES H */
  for (let i = 1; i <= 4; i++) {
    const img = new Image();
    img.src = `./H (${i}).png`;
    hFrames.push(img);
  }
}

function dropBlunt() {
  blunt.style.opacity = "1";
blunt.classList.remove("blunt-falling");

requestAnimationFrame(() => {
  blunt.style.backgroundImage = 'url("./pixil-frame-0.png")';
  blunt.classList.add("blunt-falling");
});

  let bluntFrame = 0;
  let bluntAnimation;
  let lastFrameTime = performance.now();

  const bbFrameDuration = 30;
  const a1FrameDuration = 100;

  let bbStarted = false;

  function startBBSequence() {
    if (bbStarted) return;
    bbStarted = true;

    /* Guardamos EXACTAMENTE la posición actual */
    const currentTop = blunt.getBoundingClientRect().top;

    /* Quitamos la animación CSS sin mover el blunt */
    blunt.classList.remove("blunt-falling");
    blunt.style.top = `${currentTop}px`;

    const targetTop = window.innerHeight / 2 - 60;
    const startTop = currentTop;

    let bbFrame = 0;
    let lastBBFrameTime = performance.now();

     blunt.style.backgroundImage =
  `url("${bbFrames[0].src}")`;

    function animateBB(now) {
      if (now - lastBBFrameTime >= bbFrameDuration) {
        bbFrame++;

        if (bbFrame >= bbFrames.length) {
          bbFrame = bbFrames.length - 1;
        }

        blunt.style.backgroundImage =
          `url("${bbFrames[bbFrame].src}")`;

        const progress = bbFrame / (bbFrames.length - 1);

        const top =
          startTop + (targetTop - startTop) * progress;

        blunt.style.top = `${top}px`;

        lastBBFrameTime = now;

        if (bbFrame === bbFrames.length - 1) {
          cancelAnimationFrame(bbAnimation);
          startA1Sequence();
          return;
        }
      }

      bbAnimation = requestAnimationFrame(animateBB);
    }

    let bbAnimation = requestAnimationFrame(animateBB);
  }

function startA1Sequence() {
  let a1Frame = 0;
  let loopMode = false;
  let loopFrame = 25;
   let hStarted = false;
let hFrame = 0;

  strawberry.style.visibility = "hidden";
  shineCanvas.style.visibility = "hidden";

  blunt.classList.add("a1-sequence");

  const strawberrySize =
    parseFloat(getComputedStyle(strawberry).width);

  const a1Size =
    strawberrySize * (96 / 64);

  blunt.style.backgroundSize =
    `${a1Size}px ${a1Size}px`;

  blunt.style.backgroundImage =
    `url("${a1Frames[0].src}")`;

  const a1Interval = setInterval(() => {

    if (!loopMode) {

      a1Frame++;

      if (a1Frame >= a1Frames.length) {
        return;
      }

      blunt.style.backgroundImage =
        `url("${a1Frames[a1Frame].src}")`;

       if (a1Frame === 13 && !hStarted) {
  hStarted = true;

  const bluntRect = blunt.getBoundingClientRect();

  hAnimation.style.left =
  `${bluntRect.left + bluntRect.width * -0.25}px`;

hAnimation.style.top =
  `${bluntRect.top + bluntRect.height * -0.30}px`;

hAnimation.style.width =
  `${bluntRect.width * 0.55}px`;

hAnimation.style.height =
  `${bluntRect.height * 0.55}px`;

  hAnimation.style.backgroundImage =
    `url("${hFrames[0].src}")`;

  hAnimation.style.opacity = "1";

  hFrame = 0;

  setInterval(() => {
    hFrame++;

    if (hFrame >= hFrames.length) {
      hFrame = 0;
    }

    hAnimation.style.backgroundImage =
      `url("${hFrames[hFrame].src}")`;
  }, 100);
}

      if (a1Frame === 1) {
        focusVignette.classList.remove("focus-active");
        vibrateDevice([120, 50, 180, 50, 220]);
        createImpact();
      }

      // A1 (31) → comenzar bucle A1 (26 → 31)
if (a1Frame === 30) {
    loopMode = true;
    loopFrame = 25;

    /* =========================================
       TRANSICIÓN SUAVE DENTRO DE LOS 4 SEGUNDOS
       ========================================= */

    setTimeout(() => {
        startMainFade();
    }, 3000);

    setTimeout(() => {
        enterMainSite();

        setTimeout(() => {
            clearInterval(a1Interval);
        }, 500);
    }, 4000);
}

      return;
    }

    // Bucle A1 (26 → 31)
    blunt.style.backgroundImage =
      `url("${a1Frames[loopFrame].src}")`;

    loopFrame++;

    if (loopFrame > 30) {
      loopFrame = 25;
    }

  }, a1FrameDuration);
}

  function animateBlunt(now) {
    if (now - lastFrameTime >= 100) {
      bluntFrame++;

      if (bluntFrame > 11) {
        bluntFrame = 0;
      }

      /*
       * Cuando llegamos al momento elegido de la caída,
       * mostramos pixil-frame-1 y pasamos inmediatamente
       * a BB14 desde esa misma posición.
       */
      if (bluntFrame === 1 && now - fallStartTime >= transitionTime) {
        blunt.style.backgroundImage =
          'url("./pixil-frame-1.png")';

        startBBSequence();
        return;
      }

      blunt.style.backgroundImage =
        `url("${bluntFrames[bluntFrame].src}")`;

      lastFrameTime = now;
    }

    bluntAnimation = requestAnimationFrame(animateBlunt);
  }

  /*
   * La caída CSS dura 10 segundos.
   * Entramos a BB aproximadamente a la mitad del recorrido.
   */
  const fallStartTime = performance.now();
  const transitionTime = 5000;

  bluntAnimation = requestAnimationFrame(animateBlunt);
}

/* =========================================
   IMPACTO
   ========================================= */
function createImpact() {
  impact.style.opacity = "1";
  impactFlash.animate(
    [
      { opacity: 0 },
      { opacity: 0.9 },
      { opacity: 0 }
    ],
    { duration: 280, easing: "ease-out" }
  );
  intro.animate(
    [
      { transform: "translate(0, 0)" },
      { transform: "translate(-10px, 5px)" },
      { transform: "translate(10px, -6px)" },
      { transform: "translate(-8px, -5px)" },
      { transform: "translate(7px, 6px)" },
      { transform: "translate(-5px, -3px)" },
      { transform: "translate(4px, 2px)" },
      { transform: "translate(0, 0)" }
    ],
    { duration: 450, easing: "linear" }
  );
  introBackground.animate(
  [
    { background: "#000" },
    { background: "#FFFFFF" },
    { background: "#FFFFFF" },
    { background: "#FFFFFF" }
  ],
  { duration: 500, fill: "forwards", easing: "ease-out" }
);

   splashBrand.style.visibility = "visible";

setTimeout(() => {
    splashName.style.opacity = "1";
}, 1500);

setTimeout(() => {
    splashYear.style.opacity = "1";
}, 2500);
   
}


/* =========================================
   ENTRADA AL SITIO
   ========================================= */
function startMainFade() {
  /* El main ya empieza a existir debajo del intro */
  mainSite.style.visibility = "visible";
  mainSite.style.opacity = "0";

  /* El sitio principal aparece durante el último segundo */
  mainSite.animate(
    [
      { opacity: 0 },
      { opacity: 1 }
    ],
    {
      duration: 1000,
      easing: "ease-in-out",
      fill: "forwards"
    }
  );

  /* El intro desaparece exactamente durante ese mismo segundo */
  intro.animate(
    [
      { opacity: 1 },
      { opacity: 0 }
    ],
    {
      duration: 1000,
      easing: "ease-in-out",
      fill: "forwards"
    }
  );
}

function enterMainSite() {
  /* Aquí ya terminó el segundo de transición */
  localStorage.setItem(
    ENTRY_MEMORY_KEY,
    String(Date.now())
  );
   
  intro.style.display = "none";

  mainSite.style.visibility = "visible";
  mainSite.style.opacity = "1";

  document.body.style.overflow = "auto";
 
  mainSiteHasBeenEntered = true;
  
  // ---> AQUÍ ACTIVAMOS SPOTIFY DE FORMA DIFERIDA <---
  loadSpotifyPlayerAPI();
  
  startSpotifyOnMainEntry();
  startReleaseBackground();
}

/* =========================================
   ENTRADA DIRECTA SI YA ENTRÓ HACE MENOS DE 24 H
   ========================================= */

if (returningVisitor) {
  intro.style.display = "none";

  mainSite.style.visibility = "visible";
  mainSite.style.opacity = "1";

  document.body.style.overflow = "auto";

  // ---> AQUÍ TAMBIÉN ACTIVAMOS SPOTIFY SI ENTRA DIRECTO <---
  loadSpotifyPlayerAPI();
}

/* =========================================
   REPLAY — VOLVER AL INTRO
   ========================================= */

const replayButton = document.getElementById("replay-button");

if (replayButton) {
  replayButton.addEventListener("click", () => {

    spotifyReplayBlocked = true;
    spotifyPlayRequest++;

    if (spotifyController) {
  spotifyController.pause();
}

    sessionStorage.setItem("fresaReplayIntro", "true");

    window.location.reload();
  });
}
/* =========================================
   DESTELLO ARCOÍRIS PIXELADO
   ========================================= */
function animateRainbowShine() {
  if (
    !shineReady ||
    returningVisitor ||
    (started && shineCanvas.style.visibility === "hidden")
  ) return;
  const now = performance.now();
  const cycle = 10000;
  const duration = 1700;
  const elapsed = (now - shineStart) % cycle;

  shineCtx.clearRect(0, 0, shineCanvas.width, shineCanvas.height);

  if (elapsed < duration) {
    const progress = elapsed / duration;
    drawRainbowShine(progress);
  }
  requestAnimationFrame(animateRainbowShine);
}

function drawRainbowShine(progress) {
  const img = shineImages[frame];
  if (!img) return;

  const w = shineCanvas.width;
  const h = shineCanvas.height;
  shineCtx.clearRect(0, 0, w, h);

  /* POSICIÓN DEL BAÑO DE LUZ IZQUIERDA → DERECHA */
  const centerX = -w * 0.35 + (w * 1.7) * progress;
  const centerY = h * 0.5;
  const radiusX = w * 0.28;
  const radiusY = h * 0.75;
  const pixel = 4;

  /* COLORES QUE VAN APARECIENDO */
  const colors = [
    "#ff3b9d",
    "#ff7a24",
    "#ffd21f",
    "#39d353",
    "#00d9ff",
    "#3867ff",
    "#a855f7"
  ];

  /* POSICIÓN DEL CICLO DE COLOR */
  const colorFlow = progress * 7;

  /* DIBUJAR EL BAÑO DE LUZ */
  for (let y = 0; y < h; y += pixel) {
    for (let x = 0; x < w; x += pixel) {
      const dx = (x - centerX) / radiusX;
      const dy = (y - centerY) / radiusY;
      const distance = dx * dx + dy * dy;

      if (distance > 1) continue;

      /* INTENSIDAD DEL HALO */
      const intensity = 1 - distance;

      /* CADA ZONA DE LA LUZ TIENE UN MOMENTO DIFERENTE DEL CICLO DE COLOR. */
      const localPosition = (x - centerX) / radiusX;
      const colorPosition = colorFlow + localPosition * 5.2;

      /* ÍNDICE DEL COLOR NORMALIZADO PARA EVITAR HUECOS */
      const colorIndex =
        ((Math.floor(colorPosition) % colors.length) + colors.length) %
        colors.length;
      const color = colors[colorIndex];

      /* TRANSICIÓN ENTRE COLORES SIN LLEGAR A CERO */
      const colorPhase = ((colorPosition % 1) + 1) % 1;
      const colorIntensity = 0.25 + Math.sin(colorPhase * Math.PI) * 0.25;

      /* INTENSIDAD FINAL */
      shineCtx.globalAlpha = colorIntensity * (0.04 + intensity * 0.14);
      shineCtx.fillStyle = color;
      shineCtx.fillRect(x, y, pixel + 1, pixel + 1);
    }
  }

  shineCtx.globalAlpha = 1;

  /* RECORTAR A LA SILUETA DE LA FRESA */
  shineCtx.globalCompositeOperation = "destination-in";
  shineCtx.drawImage(img, 0, 0, w, h);
  shineCtx.globalCompositeOperation = "source-over";
}

/* =========================================
   GALAGA STYLE STARFIELD
   ========================================= */
const starCanvas = document.getElementById("starfield");
const starCtx = starCanvas.getContext("2d");
starCtx.imageSmoothingEnabled = false;

const stars = [];

function resizeStarfield() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  starCanvas.width = width;
  starCanvas.height = height;
  stars.length = 0;

  const amount = Math.floor((width * height) / 9000);

  for (let i = 0; i < amount; i++) {
    stars.push({
      x: Math.floor(Math.random() * width),
      y: Math.floor(Math.random() * height),
      size: Math.random() < 0.88 ? 1 : 2,
      speed:
        Math.random() < 0.75
          ? 0.18 + Math.random() * 0.18
          : 0.4 + Math.random() * 0.3,
      brightness:
        Math.random() < 0.85
          ? 0.45 + Math.random() * 0.3
          : 0.8 + Math.random() * 0.2
    });
  }
}

let starfieldPaused = false;


function animateStarfield() {
  // Si la pestaña está oculta, frenamos el bucle para liberar CPU de inmediato
  if (document.hidden) {
    setTimeout(animateStarfield, 1000);
    return;
  }

  if (starfieldPaused) {
    requestAnimationFrame(animateStarfield);
    return;
  }

  starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);

  for (const star of stars) {
    star.y += star.speed;
    if (star.y > starCanvas.height) {
      star.y = -2;
      star.x = Math.floor(Math.random() * starCanvas.width);
    }
    starCtx.globalAlpha = star.brightness;
    starCtx.fillStyle = "#FFFFFF";
    starCtx.fillRect(
      Math.floor(star.x),
      Math.floor(star.y),
      star.size,
      star.size
    );
  }

  starCtx.globalAlpha = 1;
  requestAnimationFrame(animateStarfield);
}

resizeStarfield();
animateStarfield();
window.addEventListener("resize", resizeStarfield);

/* =========================================
   BOOT SEQUENCE MEMORY
   ========================================= */
if (!localStorage.getItem("fresaBootSeen")) {
  localStorage.setItem("fresaBootSeen", "true");
}

/* =========================================
   BARRIDO OCASIONAL DE COLORES
   ========================================= */
const colorWave = document.getElementById("color-wave");


function triggerColorWave() {
  colorWave.classList.remove("active");

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      colorWave.classList.add("active");
    });
  });

  // Quitar active cuando termine la animación
  setTimeout(() => {
    colorWave.classList.remove("active");
  }, 2500);
}


/* Primera aparición después de 3 segundos */
setTimeout(() => {
  triggerColorWave();
  setInterval(() => {
    triggerColorWave();
  }, 70000);
}, 60000);


const releaseYoutube = document.getElementById("release-youtube");

if (releaseYoutube) {
    releaseYoutube.src =
        `https://www.youtube-nocookie.com/embed/${currentRelease.youtube}`;
}

const releaseSpotify = document.getElementById("release-spotify");
const releaseApple = document.getElementById("release-apple");
const releaseAmazon = document.getElementById("release-amazon");
const releaseYoutubeMusic = document.getElementById("release-youtube-music");
const releaseDeezer = document.getElementById("release-deezer");

if (releaseSpotify) {
    releaseSpotify.href = currentRelease.spotify;
}

if (releaseApple) {
    releaseApple.href = currentRelease.appleMusic;
}

if (releaseAmazon) {
    releaseAmazon.href = currentRelease.amazonMusic;
}
if (releaseYoutubeMusic) {
    releaseYoutubeMusic.href = currentRelease.youtubeMusic;
}

if (releaseDeezer) {
    releaseDeezer.href = currentRelease.deezer;
}




let releaseBackgroundStarted = false;


function startReleaseBackground() {

    if (
        releaseBackgroundStarted ||
        !window.YT ||
        typeof window.YT.Player !== "function"
    ) return;

    const releaseBackground =
        document.getElementById("release-background-youtube");

    if (!releaseBackground) return;

    releaseBackgroundStarted = true;

    new window.YT.Player(releaseBackground, {
    host: "https://www.youtube-nocookie.com",

    videoId: currentRelease.youtube,

        playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            loop: 1,
            playlist: currentRelease.youtube,
            modestbranding: 1,
            rel: 0,
            playsinline: 1
        },

        events: {

            onReady: function(event) {

                event.target.mute();

                const duration = event.target.getDuration();
                const startTime = duration * 0.25;

                event.target.seekTo(startTime, true);
                event.target.playVideo();
            },

            onStateChange: function(event) {

                if (
                    event.data ===
                    window.YT.PlayerState.ENDED
                ) {

                    const duration = event.target.getDuration();
                    const startTime = duration * 0.25;

                    event.target.seekTo(startTime, true);
                    event.target.playVideo();
                }
            }
        }
    });
}

function onYouTubeIframeAPIReady() {
    if (mainSiteHasBeenEntered) {
        startReleaseBackground();
    }
}


const releaseBackgroundWait = setInterval(() => {

    if (!mainSiteHasBeenEntered) return;

    if (
        window.YT &&
        typeof window.YT.Player === "function"
    ) {

        clearInterval(releaseBackgroundWait);
        startReleaseBackground();
    }

}, 500);



/* =========================================
   CONTACTO: COPIAR CORREO
========================================= */

const contactCopyButton = document.querySelector(".contact-copy");

if (contactCopyButton) {
    contactCopyButton.addEventListener("click", async () => {
        const email = "callourecords@gmail.com";
        const label = contactCopyButton.querySelector(".contact-copy-label");

        try {
            await navigator.clipboard.writeText(email);
            label.textContent = "COPIADO";

            setTimeout(() => {
                label.textContent = "COPIAR";
            }, 1800);
        } catch (error) {
            window.location.href = `mailto:${email}`;
        }
    });
}







/* =========================================
   ARCHIVE · REPRODUCCIÓN POR ZONA VISIBLE
   Prioridad: fluidez y estabilidad
========================================= */

function initArchiveVideos() {
    const videos = [
        ...document.querySelectorAll("#archive .archive-item video")
    ];

    if (!videos.length) return;

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const MAX_PLAYING = isMobile ? 1 : 2;

    let pageIsActive = !document.hidden;
    let updateTimer = null;
   let scrollSafetyActive = false;
let scrollSafetyTimer = null;
const scrollTrackers = new WeakMap();

    const states = new WeakMap();

    videos.forEach((video) => {
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
       video.preload = "none";

        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");

        states.set(video, {
            requested: false,
            loading: false,
            ready: video.readyState >= 3,
            failed: false
        });

        video.addEventListener("canplay", () => {
            const state = states.get(video);
            if (!state) return;

            state.loading = false;
            state.ready = true;

            video.dataset.archiveReady = "true";
            video.dataset.archiveLoading = "false";

            scheduleUpdate();
        });

       video.addEventListener("loadeddata", () => {
    video.dataset.archiveFrameReady = "true";
});

        video.addEventListener("error", () => {
            const state = states.get(video);
            if (!state) return;

            state.loading = false;
            state.failed = true;

            video.dataset.archiveLoading = "false";
        });
    });

    /* Mide cuánto espacio útil ocupa cada video */
    function getVisibility(video) {
        const rect = video.getBoundingClientRect();

        const left = Math.max(0, rect.left);
        const right = Math.min(window.innerWidth, rect.right);
        const top = Math.max(0, rect.top);
        const bottom = Math.min(window.innerHeight, rect.bottom);

        const width = Math.max(0, right - left);
        const height = Math.max(0, bottom - top);
        const visibleArea = width * height;

        const videoArea = Math.max(1, rect.width * rect.height);
        const viewportArea = Math.max(
            1,
            window.innerWidth * window.innerHeight
        );

        const score = visibleArea / Math.min(videoArea, viewportArea);
        const visibleCenterY = (top + bottom) / 2;
        const centerPosition = visibleCenterY / window.innerHeight;

        const insidePriorityZone =
            centerPosition >= 0.18 &&
            centerPosition <= 0.82;

        return {
            score,
            eligible:
                visibleArea > 0 &&
                score >= 0.35 &&
                insidePriorityZone,
            centerPosition
        };
    }

    /* Carga un video de forma anticipada para evitar demoras */
   function prepareVideo(video) {
    const state = states.get(video);

    if (!state || state.failed || state.loading || state.ready) return;

    state.loading = true;
    video.dataset.archiveLoading = "true";

    const source = video.querySelector("source[data-src]");

    if (source) {
        source.src = source.dataset.src;
        source.removeAttribute("data-src");
    }

    state.requested = true;
    video.preload = "auto"; // Carga automática anticipada
    video.load();
}

    function pauseVideo(video) {
        if (!video.paused) {
            video.pause();
        }
    }

    function updateVideos() {
    if (scrollSafetyActive) {
        videos.forEach(pauseVideo);
        return;
    }

    if (!pageIsActive || document.hidden) {
            videos.forEach(pauseVideo);
            return;
        }

                let candidates = videos
            .map((video) => ({
                video,
                visibility: getVisibility(video),
                state: states.get(video)
            }))
            .filter((item) =>
                item.visibility.eligible &&
                item.state &&
                !item.state.failed
            )
            .sort((a, b) =>
                b.visibility.score - a.visibility.score
            );

               /* MÓVIL · PRIORIDAD AL FINAL DE ARCHIVE */
        const archive = document.getElementById("archive");
        const archiveRect = archive
            ? archive.getBoundingClientRect()
            : null;

        const archiveAtEnd =
            isMobile &&
            archiveRect &&
            archiveRect.bottom <= window.innerHeight + 80;

        if (archiveAtEnd) {
            const lastVideo = videos[videos.length - 1];
            const lastState = states.get(lastVideo);

            if (lastVideo && lastState && !lastState.failed) {
                candidates = [{
                    video: lastVideo,
                    visibility: getVisibility(lastVideo),
                    state: lastState
                }];
            }
        }

        const selected = candidates
            .slice(0, MAX_PLAYING)
            .map((item) => item.video);

        const selectedSet = new Set(selected);

        /* Pausa los que salen de la zona prioritaria */
        videos.forEach((video) => {
            if (!selectedSet.has(video)) {
                pauseVideo(video);
            }
        });

        /* Reproduce solo los videos prioritarios */
        selected.forEach((video) => {
            const state = states.get(video);

            if (!state.ready) {
    prepareVideo(video);
    return;
}

            if (video.paused) {
                video.play().catch(() => {});
            }
        });
    }

    function scheduleUpdate() {
        if (updateTimer !== null) return;

        updateTimer = setTimeout(() => {
            updateTimer = null;
            updateVideos();
        }, 180); // <--- Mayor respiro para el procesador móvil durante el scroll
    }

   
/* SEGURO · DESPLAZAMIENTO RÁPIDO */


function handleArchiveScroll(event) {
    const archive = document.getElementById("archive");
    if (!archive) return;

    const rect = archive.getBoundingClientRect();

    const archiveIsVisible =
        rect.top < window.innerHeight &&
        rect.bottom > 0;

    const target = event.currentTarget;
    const now = performance.now();

    const currentPosition =
        target === window
            ? window.scrollY
            : target.scrollTop;

    const previous = scrollTrackers.get(target);

    scrollTrackers.set(target, {
        position: currentPosition,
        time: now
    });

    /* Fuera de ARCHIVE, el seguro no interviene */
    if (!archiveIsVisible) {
        if (scrollSafetyTimer !== null) {
            clearTimeout(scrollSafetyTimer);
            scrollSafetyTimer = null;
        }

        scrollSafetyActive = false;
        scheduleUpdate();
        return;
    }

    if (previous) {
        const elapsed = now - previous.time;
        const distance = Math.abs(
            currentPosition - previous.position
        );

        if (elapsed > 0 && elapsed < 100 && distance > 80) {
            scrollSafetyActive = true;

            videos.forEach(pauseVideo);

            if (updateTimer !== null) {
                clearTimeout(updateTimer);
                updateTimer = null;
            }
        }
    }

    if (scrollSafetyTimer !== null) {
        clearTimeout(scrollSafetyTimer);
    }

    scrollSafetyTimer = setTimeout(() => {
        scrollSafetyTimer = null;
        scrollSafetyActive = false;
        scheduleUpdate();
    }, 500);
}



    /* Detecta cambios de visibilidad */
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            scheduleUpdate,
            { threshold: [0, 0.25, 0.5, 0.75, 1] }
        );

        videos.forEach((video) => observer.observe(video));
    }

    /* Compatible con scroll normal y contenedores internos */
    const mainSite = document.getElementById("main-site");

   if (mainSite) {
    mainSite.addEventListener(
        "scroll",
        handleArchiveScroll,
        { passive: true }
    );
}

window.addEventListener(
    "scroll",
    scheduleUpdate,
    { passive: true }
);

window.addEventListener(
    "scroll",
    handleArchiveScroll,
    { passive: true }
);

    window.addEventListener(
        "resize",
        scheduleUpdate,
        { passive: true }
    );

    document.addEventListener("visibilitychange", () => {
        pageIsActive = !document.hidden;

        if (!pageIsActive) {
            if (updateTimer !== null) {
                clearTimeout(updateTimer);
                updateTimer = null;
            }

            videos.forEach(pauseVideo);
            return;
        }

        scheduleUpdate();
    });

    updateVideos();
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initArchiveVideos,
        { once: true }
    );
} else {
    initArchiveVideos();
}
