<!-- Seite für TShirt -->
<script setup>
import { ref, computed } from 'vue'
import { useSchnittmuster } from '@/composables/useSchnittmuster'
import { bezierLaenge, drehe, pfadPunkte, rahmenVon } from '@/utils/geometrie'
import { teilDeko, erstellePDF } from '@/utils/pdfExport'
import logoKleinRaw from '@/assets/Logos/MLogoMiauMass.svg?raw'
import foto1 from '@/assets/FotosLangarmshirt/LangarmshirtFoto1.jpg'
import foto2 from '@/assets/FotosLangarmshirt/LangarmshirtFoto2.jpg'
import foto3 from '@/assets/FotosLangarmshirt/LangarmshirtFoto3.jpg'
import foto4 from '@/assets/FotosLangarmshirt/LangarmshirtFoto4.jpg'
import zeichnung from '@/assets/FotosLangarmshirt/LangarmshirtZeichnung.png'
import modelllaengeBild from '@/assets/IconsAlleSchnittmuster/Modelllaenge.svg'

const logoKleinInhalt = logoKleinRaw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')

// gemessene Masse aus Datenbank oder sonst Standartwert
const measurements = ref([
  { id: 'TaU', label: 'Taillenumfang', value: null, default: 72, unit: 'cm' },
  { id: 'HueU', label: 'Hüftumfang', value: null, default: 97, unit: 'cm' },
  { id: 'SiH',  label: 'Sitzhöhe', value: null, default: 26.1, unit: 'cm' },
  { id: 'iBN',  label: 'innere Beinnaht', value: null, default: 10, unit: 'cm' }
])

// korrigierte Masse nach Messung
const measurementsConstruction = computed(() => [
  
])

//Hilfsmasse
const measurementsCalc = computed(() => [
  
])

const { getVal, statusMessage, firstName, saveToFirebase } = useSchnittmuster(measurements, measurementsConstruction, measurementsCalc)

const innereBeinnaht = computed(() => measurements.value.find(m => m.id === 'iBN'))
const andereMasse = computed(() => measurements.value.filter(m => m.id !== 'iBN'))

//Ärmelpunkt (Äp)
const aepPunkt = () => {
  const p7x = getVal('BrW')/4 - getVal('ArD+')/2
  const p7y = getVal('AlT+')
  return { x: p7x, y: p7y - (p7y - getVal('HlB')/3)/4 }
}

//untere Armlochkurve: P6 → ÄP (nur Rumpf)
const armlochUnten = () => {
  const p6x = getVal('BrW')/4
  const p7y = getVal('AlT+')
  const aep = aepPunkt()
  const k = 0.55
  return `C ${p6x - k*(p6x-aep.x)} ${p7y}, ${aep.x} ${aep.y + k*(p7y-aep.y)}, ${aep.x} ${aep.y}`
}

//obere Armlochkurve: ÄP → Schulterpunkt (Rumpf und Ärmel)
const armlochOben = (Sx, Sy) => {
  const w = getVal('SuWi+')
  const aep = aepPunkt()
  const t = (aep.y - Sy)/3
  return `C ${aep.x} ${aep.y - t}, ${Sx - t*Math.sin(w)} ${Sy + t*Math.cos(w)}, ${Sx} ${Sy}`
}

// SVG's für die einzelnen Schnittteile
const vorderTeil = computed(() => {

  const p1x = 0
  const p1y = 0

  const p3x = 0.25*getVal('HueU')+1
  const p3y = -0.2

  const p4x = (0.25*getVal('HueU')+1)*1.33
  const p4y = getVal('SiH')

  const p7x = (0.25*getVal('HueU')+1)*1.33 - 2
  const p7y = getVal('SiH')+ getVal('iBN') + 2

  const p20x = 0
  const p20y = getVal('SiH')+ getVal('iBN')

  const kp1x = (0.25*getVal('HueU')+1)
  const kp1y = getVal('SiH') - 0.5*(getVal('HueU')/20+3)

  return `M ${p1x} ${p1y} L ${p20x} ${p20y} Q ${p20x} ${p20y}, ${p7x} ${p7y} L ${p4x} ${p4y} C ${p4x} ${p4y}, ${kp1x} ${kp1y}, ${p3x} ${p3y} L ${p1x} ${p1y}`
})

const hinterTeil = computed(() => {

  const p1x = 0
  const p1y = 0

  const p12x = 0.25*getVal('HueU')+1
  const p12y = -3

  const p4x = (0.25*getVal('HueU')+1)*1.33
  const p4y = getVal('SiH')

  const p7x = (0.25*getVal('HueU')+1)*1.33 - 2
  const p7y = getVal('SiH')+ getVal('iBN') + 2

  const p20x = 0
  const p20y = getVal('SiH')+ getVal('iBN')

  const kp1x = (0.25*getVal('HueU')+1)
  const kp1y = getVal('SiH') - 0.5*(getVal('HueU')/20+3)

  return `M ${p1x} ${p1y} L ${p20x} ${p20y} Q ${p20x} ${p20y}, ${p7x} ${p7y} L ${p4x} ${p4y} C ${p4x} ${p4y}, ${kp1x} ${kp1y}, ${p12x} ${p12y} L ${p1x} ${p1y}`

})



//Anordnung der Teile im PDF (in cm), oben links beginnend
const exportLayout = computed(() => {
  const abstand = 2       //zwischen den Teilen
  const rand = 1          //zum Rand vom Bogen
  const unterQuadrat = 13 //Vorder- und Rückenteil beginnen unter dem Kontrollquadrat auf A1

  const rV = rahmenVon(pfadPunkte(vorderTeil.value))
  const rH = rahmenVon(pfadPunkte(hinterTeil.value))
  //const rA = rahmenVon(pfadPunkte(aermel.value).map(p => drehe(p, aermelDrehung.value)))

  const vorder = { x: rand - rV.minX, y: unterQuadrat - rV.minY, rahmen: rV }
  const hinter = { x: vorder.x + rV.maxX + abstand - rH.minX, y: unterQuadrat - rH.minY, rahmen: rH }
  //const aermelTeil = { x: hinter.x + rH.maxX + abstand - rA.minX, y: rand - rA.minY, rahmen: rA }

  //Rahmen der Teile auf dem ganzen Bogen in mm
  const rahmenMm = [vorder, hinter].map(t => ({
    minX: (t.x + t.rahmen.minX)*10,
    minY: (t.y + t.rahmen.minY)*10,
    maxX: (t.x + t.rahmen.maxX)*10,
    maxY: (t.y + t.rahmen.maxY)*10
  }))

  return {
    vorder,
    hinter,
    rahmenMm,
    totalW: Math.ceil(Math.max(...rahmenMm.map(r => r.maxX)) + rand*10),
    totalH: Math.ceil(Math.max(...rahmenMm.map(r => r.maxY)) + rand*10)
  }
})

//Anordnung der Teile in der Vorschau (in cm): gleich wie im PDF, aber alle Teile oben bündig
const vorschauLayout = computed(() => {
  const abstand = 3 //zwischen den Teilen
  const rand = 2    //zum Rand der Vorschau

  const rV = exportLayout.value.vorder.rahmen
  const rH = exportLayout.value.hinter.rahmen
  //const rA = exportLayout.value.aermel.rahmen

  const vorder = { x: rand - rV.minX, y: rand - rV.minY }
  const hinter = { x: vorder.x + rV.maxX + abstand - rH.minX, y: rand - rH.minY }
  //const aermelTeil = { x: hinter.x + rH.maxX + abstand - rA.minX, y: rand - rA.minY }

  return {
    vorder,
    hinter,
    breite: hinter.x + rH.maxX + rand,
    hoehe: Math.max(rV.maxY - rV.minY, rH.maxY - rH.minY) + 2*rand
  }
})

//Position von Logo, Beschriftung, Fadenlauf und Bruchkante auf den Teilen (in cm, im Teil)
const exportDeko = computed(() => {
  const rV = exportLayout.value.vorder.rahmen
  const rH = exportLayout.value.hinter.rahmen
  //const rA = exportLayout.value.aermel.rahmen
  //const oben = drehe(aermelMitte.value.p8, aermelDrehung.value)
  //const unten = drehe(aermelMitte.value.p14, aermelDrehung.value)
  //Ärmel: Beschriftung in der Mitte der Saumweite, dort ist der Ärmel am schmalsten
  //const aermelTextX = oben.x - getVal('AESaW')/4

  return {
    vorder: teilDeko(rV, (rV.minX + rV.maxX)/2, 0, 0, getVal('SiH') + getVal('iBN'), 1),
    hinter: teilDeko(rH, (rH.minX + rH.maxX)/2, 0, 0, getVal('SiH') + getVal('iBN'), 1),
    //aermel: teilDeko(rA, aermelTextX, oben.x, oben.y, unten.y, -1)
  }
})

const downloadA4PDF = () => erstellePDF({
  layout: exportLayout.value,
  titel: `Shorts für ${firstName.value}`,
  dateiName: 'schnittmusterShorts.pdf',
  zuschnitt: ['Vorderteil - 2x gespiegelt', 'Rückenteil - 2x gespiegelt']
})
</script>


<template>
  <div class="app-container">
    <div class="info-header">
      <h1>T-Shirt</h1>

      <!-- Bildercollage: grosses Foto links, drei Fotos in der Mitte, Zeichnung rechts -->
      <div class="collage">
        <img :src="foto1" alt="Langarmshirt von vorne" class="collage-gross" />
        <img :src="foto3" alt="Langarmshirt von hinten" class="collage-oben" />
        <img :src="foto4" alt="Logo auf dem Langarmshirt" class="collage-unten1" />
        <img :src="foto2" alt="Langarmshirt getragen" class="collage-unten2" />
        <img :src="zeichnung" alt="Technische Zeichnung Langarmshirt" class="collage-zeichnung" />
      </div>

      <div class="info-text">
        <h2>Shorts</h2>
        <p>Bequem von morgens bis abends: Die Shorts hat einen lockeren, geraden Schnitt mit viel Bewegungsfreiheit und einen elastischen Gummibund, der angenehm sitzt, ohne einzuengen.</p>
        <p>Weil das Schnittmuster nach deinen eigenen Massen erstellt wird, passt die Shorts perfekt zu deinem Körper. Die Beinlänge bestimmst du selbst: von kurz und sportlich bis etwas länger, ganz wie du es magst.</p>
        <p>Die Shorts besteht aus wenigen Teilen und ist schnell genäht, also auch für Anfängerinnen und Anfänger geeignet. Am besten eignen sich leichte, atmungsaktive Stoffe wie Baumwolle oder Flanell. Für den Bund brauchst du zusätzlich ein Gummiband.</p>

        <h3>Auf einen Blick</h3>
        <ul>
          <li>Passform: locker, gerade, unisex</li>
          <li>Bund: elastisch mit Gummizug</li>
          <li>Saum: umgenäht</li>
          <li>Stoff: leichte, atmungsaktive wie Baumwolle oder Flanell</li>
          <li>Schwierigkeit: anfängerfreundlich</li>
          <li>Nahtzugabe: nicht enthalten, bitte beim Zuschneiden hinzufügen</li>
          <li>Nähanleitung: nicht enthalten</li>
        </ul>
      </div>
    </div>

    <!-- MAIN: Links SVG, Rechts Inputs -->
    <div class="content-layout">

      <!-- LINKS: SVG Anzeige (Verkleinert, mit weissem Hintergrund und 2 Pfaden) -->
      <div class="svg-container">
        <h2>Schnittmuster</h2>

        <!-- Für die sichtbare Vorschau -->
        <svg :viewBox="'0 0 ' + vorschauLayout.breite + ' ' + vorschauLayout.hoehe" class="pattern-svg">
          <!-- Weisser Hintergrund für das SVG -->
          <rect width="100%" height="100%" fill="white" />

          <!-- SVG's für Schnittteile -->
          <g :transform="`translate(${vorschauLayout.vorder.x}, ${vorschauLayout.vorder.y})`">
            <path :d="vorderTeil" stroke="#4f46e5" stroke-width="0.5" fill="none" />
            <text :x="exportDeko.vorder.textX" :y="exportDeko.vorder.textY" text-anchor="middle" font-size="2.5" fill="#4f46e5">Vorderteil</text>
          </g>

          <g :transform="`translate(${vorschauLayout.hinter.x}, ${vorschauLayout.hinter.y})`">
            <path :d="hinterTeil" fill="none" stroke="#10b981" stroke-width="0.5" />
            <text :x="exportDeko.hinter.textX" :y="exportDeko.hinter.textY" text-anchor="middle" font-size="2.5" fill="#10b981">Rückenteil</text>
          </g>
        </svg>

        <button @click="downloadA4PDF" class="btn-pdf">PDF herunterladen</button>
      </div>

      <div style="display:none;">
        <!-- Für das unsichtbare Export-SVG -->

        <!-- SVGs für Schnittteile -->
        <svg :viewBox="'0 0 ' + exportLayout.totalW + ' ' + exportLayout.totalH" class="pattern-svg-export">
          <rect width="100%" height="100%" fill="white" />
          <!-- Muster für Füllung -->
          <defs>
            <clipPath id="clip-vorder-pdf">
              <path :d="vorderTeil" />
            </clipPath>
            <clipPath id="clip-hinter-pdf">
              <path :d="hinterTeil" />
            </clipPath>
          </defs>

          <g transform="scale(10)">
            <g :transform="`translate(${exportLayout.vorder.x}, ${exportLayout.vorder.y})`">
              <g clip-path="url(#clip-vorder-pdf)" stroke="red" stroke-width="0.15" opacity="0.4">
                <line v-for="i in 800" :key="'vp'+i" :x1="-200 + i*1.5" y1="-100" :x2="i*1.5" y2="500" />
              </g>
              <path :d="vorderTeil" stroke="black" stroke-width="0.05" fill="none" />
              <!-- Fadenlauf -->
              <path :d="exportDeko.vorder.fadenlauf" stroke="black" stroke-width="0.05" fill="none" />
              <!-- Logo und Beschriftung -->
              <g :transform="exportDeko.vorder.logo" v-html="logoKleinInhalt"></g>
              <text :x="exportDeko.vorder.textX" :y="exportDeko.vorder.textY" text-anchor="middle" font-size="1.2" fill="black">Vorderteil</text>
              <text :x="exportDeko.vorder.textX" :y="exportDeko.vorder.textY + 1.2" text-anchor="middle" font-size="0.7" fill="black">2x gespiegelt</text>
              <text :x="exportDeko.vorder.textX" :y="exportDeko.vorder.textY + 2.2" text-anchor="middle" font-size="0.7" fill="black">{{ firstName }}</text>
            </g>

            <g :transform="`translate(${exportLayout.hinter.x}, ${exportLayout.hinter.y})`">
              <g clip-path="url(#clip-hinter-pdf)" stroke="blue" stroke-width="0.15" opacity="0.3">
                <line v-for="i in 800" :key="'hp1'+i" :x1="-200 + i*1.5" y1="-100" :x2="i*1.5 - 100" y2="500" />
                <line v-for="i in 800" :key="'hp2'+i" :x1="-200 + i*1.5" y1="500" :x2="i*1.5 - 100" y2="-100" />
              </g>
              <path :d="hinterTeil" fill="none" stroke="black" stroke-width="0.05" />
              <!-- Fadenlauf -->
              <path :d="exportDeko.hinter.fadenlauf" stroke="black" stroke-width="0.05" fill="none" />
              <!-- Logo und Beschriftung -->
              <g :transform="exportDeko.hinter.logo" v-html="logoKleinInhalt"></g>
              <text :x="exportDeko.hinter.textX" :y="exportDeko.hinter.textY" text-anchor="middle" font-size="1.2" fill="black">Rückenteil</text>
              <text :x="exportDeko.hinter.textX" :y="exportDeko.hinter.textY + 1.2" text-anchor="middle" font-size="0.7" fill="black">2x gespiegelt</text>
              <text :x="exportDeko.hinter.textX" :y="exportDeko.hinter.textY + 2.2" text-anchor="middle" font-size="0.7" fill="black">{{ firstName }}</text>
            </g>
          </g>

        </svg>
      </div>

      <!-- RECHTS: Inputs -->
      <div class="inputs-container">
        <!-- Spezialfeld Modelllänge -->
        <div class="modelllaenge-box">
          <img :src="modelllaengeBild" alt="innere Beinnaht" class="modelllaenge-bild" />
          <div>
            <h2>innere Beinnaht</h2>
            <p class="modelllaenge-text">Die innere Beinnaht beschreibt, wie lange das Hosenbein ist.</p>
            <div class="input-field-wrapper">
              <input
                type="number"
                :id="innereBeinnaht.id"
                v-model.number="innereBeinnaht.value"
                :placeholder="innereBeinnaht.default"
                step="0.5"
              />
              <span>{{ innereBeinnaht.unit }}</span>
            </div>
          </div>
        </div>

        <h2>Benötigte Masse</h2>

        <div class="inputs-scroll">
          <div v-for="item in andereMasse" :key="item.id" class="input-item">
            <label :for="item.id">{{ item.label }}</label>
            <div class="input-field-wrapper">
              <input 
                type="number" 
                :id="item.id" 
                v-model.number="item.value"
                :placeholder="item.default"
                step="0.5"
              />
              <span>{{ item.unit }}</span>
            </div>
          </div>
        </div>

        <div class="action-container">
          <button @click="saveToFirebase">Änderungen speichern</button>
          <span v-if="statusMessage">{{ statusMessage }}</span>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
/* Minimales Layout-Styling, Rest läuft über globales CSS */
.app-container {
  padding: 20px;
}

.info-header {
  margin-bottom: 20px;
}

/* Collage wie Vorlage: 4 Spalten, 2 Reihen */
.collage {
  display: grid;
  grid-template-columns: 1.7fr 1fr 1.15fr 2.5fr;
  grid-template-rows: 1fr 1fr;
  gap: 8px;
  height: 400px;
  max-width: 1000px;
}

.collage img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  min-height: 0;
}

.collage-gross {
  grid-column: 1;
  grid-row: 1 / 3;
}

.collage-oben {
  grid-column: 2 / 4;
  grid-row: 1;
}

.collage-unten1 {
  grid-column: 2;
  grid-row: 2;
}

.collage-unten2 {
  grid-column: 3;
  grid-row: 2;
}

.collage .collage-zeichnung {
  grid-column: 4;
  grid-row: 1 / 3;
  object-fit: contain;
  background: #fff;
}

.info-text {
  max-width: 1000px;
}

.action-container {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
}

.content-layout {
  display: flex;
  flex-direction: row;
  gap: 30px;
  align-items: flex-start;
}

.svg-container {
  flex: 1;
  background: #fff;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  max-width: 450px;
}

.pattern-svg {
  width: 100%;
  height: auto;
}

.inputs-container {
  flex: 1.2;
}

/* weisser Kasten, gleich wie bei der Vorschau */
.modelllaenge-box {
  display: flex;
  gap: 20px;
  align-items: center;
  background: #fff;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  margin-bottom: 20px;
}

.modelllaenge-bild {
  width: 100px;
  flex-shrink: 0;
}

/* gleicher Stil wie .instruction-placeholder bei Messen 3 */
.modelllaenge-text {
  background: #deccef;
  border-left: 4px solid #340064;
  padding: 10px;
  margin: 16px 0;
  color: #000000;
}

.inputs-scroll {
  max-height: 400px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 5px;
}

.input-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.input-item label {
  flex: 2;
  font-size: 0.9rem;
}

.input-field-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 5px;
}

.input-field-wrapper input {
  width: 80px;
  padding: 4px;
}
</style>