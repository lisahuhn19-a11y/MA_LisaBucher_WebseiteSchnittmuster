<!-- src/views/UeberMichView.vue -->
<script setup>
import { ref } from 'vue';

import palmeImg from '@/assets/FotosUeberMich/KostuemPalme.jpg';
import coronaImg from '@/assets/FotosUeberMich/NaehenCorona.jpg';
import lisaImg from '@/assets/FotosUeberMich/NaehenLisa.jpg';
import ballettImg from '@/assets/FotosUeberMich/TascheBallett.jpg';

const bilder = [
  {
    src: palmeImg,
    alt: 'Selbstgenähtes Palmenkostüm',
    caption: 'selbstgenähtes Palmenkostüm für die Fasnacht',
  },
  {
    src: coronaImg,
    alt: 'Nähen während des Corona-Lockdowns',
    caption: 'Nähen während des Corona-Lockdowns. Es entstanden Hosen und T-Shirts',
  },
  {
    src: lisaImg,
    alt: 'Nähen an der Erwachsenen-Nähmaschine',
    caption: 'Nähen mit der grossen «Erwachsenen-Nähmaschine»',
  },
  {
    src: ballettImg,
    alt: 'Selbstgenähte Tasche mit Spitzenschuhen',
    caption: 'selbstgenähte Tasche mit Spitzenschuhen drauf',
  },
];

const karussellRef = ref(null);
const scrollSchritt = 296; // 280px Kartenbreite + 16px Gap

function scrollWeiter() {
  karussellRef.value?.scrollBy({ left: scrollSchritt, behavior: 'smooth' });
}

function scrollZurueck() {
  karussellRef.value?.scrollBy({ left: -scrollSchritt, behavior: 'smooth' });
}
</script>

<template>
  <div>
    <h1>Über mich</h1>
    <h2>Biografie</h2>
    <p>Ich bin Lisa Bucher und habe im Rahmen meiner Maturaarbeit diese Webseite erstellt.</p>
    <p>Als kleines Mädchen habe ich meiner Mutter oft beim Nähen zugeschaut und durfte es auch selber ausprobieren. Zu meinem vierten Geburtstag bekam ich dann eine Kindernähmaschine, mit der ich Kleider für meinen Teddybären und andere kleine Stofftiere nähte. So habe ich mir das Nähen mit ein wenig Unterstützung grösstenteils selber beigebracht. Schon bald bekam ich zu Weihnachten eine «Erwachsenen-Nähmaschine», mit der meine kleinen Projekte noch besser wurden. Ich nähte Taschen, Etuis, Rucksäcke und vieles mehr.</p>
    <p>Meine ersten Kleider nähte ich mithilfe von Schnittmustern. Doch es nervte mich, lange suchen zu müssen, bis ich etwas fand, das mir gefiel, und danach in diesem Linienwirrwarr die richtige Linie zu finden. Auch die Unsicherheit, ob ich die richtige Grösse gewählt hatte und mir das Kleidungsstück überhaupt passen würde, frustrierte mich. Oft nähte ich zu grosse Kleider, die dann eher meiner Mutter anstelle von mir passten.</p>
    <p>Deshalb habe ich selber begonnen, Schnittmuster zu konstruieren. Dies geschah ziemlich unprofessionell mit einem einfachen Massband, Klebeband und einem Geodreieck. Darum fragte ich mich, ob es nicht eine andere Möglichkeit gäbe.</p>
    <p>In der Informatik haben wir das Programmieren gelernt, wo wir mithilfe von Variablen und der sogenannten «Turtle» Linien gezeichnet haben. Das hat mich an die Linien der Schnittmuster erinnert. Ich dachte mir, dass es doch möglich sein müsste, mithilfe von Körpermassen die Schnittmuster direkt digital zeichnen zu lassen und mithilfe von Variablen anzupassen. So bin ich dann auf das Thema meiner Maturaarbeit gekommen.</p>
    <div class="karussell-wrapper">
      <button type="button" class="karussell-btn prev" aria-label="Zurück" @click="scrollZurueck">&#10094;</button>

      <div ref="karussellRef" class="bild-karussell">
        <figure v-for="bild in bilder" :key="bild.src">
          <img :src="bild.src" :alt="bild.alt">
          <figcaption>{{ bild.caption }}</figcaption>
        </figure>
      </div>

      <button type="button" class="karussell-btn next" aria-label="Weiter" @click="scrollWeiter">&#10095;</button>
      </div>
    <h2>Finale Version der Masseingabe</h2>
    <p>Hier erfährst du, wie die finale Version der Masseingabe entstanden ist: <RouterLink to="/alteVersionen">Masseingabe</RouterLink></p>

    <h2>GitHub</h2>
    <a href="https://github.com/lisahuhn19-a11y/MA_LisaBucher_WebseiteSchnittmuster.git" target="_blank">GitHub MA_LisaBucher_WebseiteSchnittmuster.git</a>

  </div>
</template>
<style scoped>
.karussell-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.bild-karussell {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;  /* Wichtig für weiches Scrollen per Button */
  padding-bottom: 10px;
  scrollbar-width: none;    /* Scrollbar ausblenden (Firefox, Chrome, Edge) */
}

.bild-karussell::-webkit-scrollbar {
  display: none;            /* Scrollbar ausblenden (Safari, ältere Chrome) */
}

/* Bestehendes Styling für figure, img und figcaption bleibt unverändert */
.bild-karussell figure {
  margin: 0;
  flex: 0 0 auto;
  width: 280px;
  scroll-snap-align: start;
}

.bild-karussell img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
  display: block;
}

.bild-karussell figcaption {
  margin-top: 8px;
  font-size: 0.9rem;
  color: #333;
  text-align: center;
}

/* Styling der Pfeil-Buttons */
.karussell-btn {
  position: absolute;
  top: 80px;                /* Mittig auf Höhe der 200px hohen Bilder */
  z-index: 10;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.karussell-btn:hover {
  background-color: rgba(0, 0, 0, 0.9);
}

.karussell-btn.prev {
  left: 8px;
}

.karussell-btn.next {
  right: 8px;
}
</style>