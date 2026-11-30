<!-- Seite für Langarmshirt -->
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

// Inhalt vom kleinen Logo ohne äusseres <svg>-Tag, damit es direkt in die Schnittteile eingefügt werden kann
const logoKleinInhalt = logoKleinRaw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')

// gemessene Masse aus Datenbank oder sonst Standartwert
const measurements = ref([
  { id: 'MoL', label: 'Modelllänge', value: null, default: 50, unit: 'cm' },
  //{ id: 'KoeH', label: 'Körperhöhe', value: null, default: 168, unit: 'cm' },
  { id: 'BrU',  label: 'Brustumfang', value: null, default: 88, unit: 'cm' },
  //{ id: 'TaU',  label: 'Taillenumfang', value: null, default: 72, unit: 'cm' },
  //{ id: 'HueU', label: 'Hüftumfang', value: null, default: 97, unit: 'cm' },
  { id: 'AlT',  label: 'Armlochtiefe', value: null, default: 20.1, unit: 'cm' },
  //{ id: 'HueT', label: 'Hüfttiefe', value: null, default: 21, unit: 'cm' },
  //{ id: 'gBrT',  label: 'Brusttiefe', value: null, default: 28.1, unit: 'cm' },
  { id: 'gArD',  label: 'Armdurchmesser', value: null, default: 9.3, unit: 'cm' },
  //{ id: 'BrPA', label: 'Brustpunktabstand', value: null, default: 8.8, unit: 'cm' },
  { id: 'SuB',  label: 'Schulterbreite', value: null, default: 12.2, unit: 'cm' },
  { id: 'SuWi', label: 'Schulterwinkel', value: null, default: 20, unit: '°' },
  { id: 'gRueL', label: 'Rückenlänge', value: null, default: 41.6, unit: 'cm' },
  //{ id: 'gVL',   label: 'Vorderlänge', value: null, default: 45.3, unit: 'cm' },
  { id: 'ArL',  label: 'Armlänge', value: null, default: 60, unit: 'cm' },
  { id: 'OaU',  label: 'Oberarmumfang', value: null, default: 28, unit: 'cm' },
  { id: 'HagU',  label: 'Handgelenkumfang', value: null, default: 15.8, unit: 'cm' },
  { id: 'HlB',  label: 'Halslochbreite', value: null, default: 6.5, unit: 'cm' }
])

// korrigierte Masse nach Messung
const measurementsConstruction = computed(() => [
  {id: 'RueL', value: getVal('gRueL')},
  //{id: 'BrT', value: getVal('gBrT')-getVal('HlB')},
  //{id: 'VL', value: getVal('gVL')-getVal('HlB')},
  {id: 'ArD', value: getVal('gArD')},
  //{id: 'BrPa', value: getVal('BrPA')},
  {id: 'HgU', value: getVal('HagU')}
])

//Hilfsmasse
const measurementsCalc = computed(() => [
  {id: 'AlT+', value: getVal('AlT')+0.5},
  {id: 'BrW', value: getVal('BrU')+8},
  {id: 'SuNL', value: getVal('SuB')+1.5},
  {id: 'SuWi+', value: (getVal('SuWi')*Math.PI)/180},
  {id: 'AESaW', value: getVal('HgU')+6},
  {id: 'ArD+', value: getVal('ArD')+1.5},
  {id: 'OaW', value: getVal('OaU')}
])

const { getVal, statusMessage, firstName, saveToFirebase } = useSchnittmuster(measurements, measurementsConstruction, measurementsCalc)

// Modelllänge hat ein eigenes Feld, darum aus der normalen Liste nehmen
const modelllaenge = computed(() => measurements.value.find(m => m.id === 'MoL'))
const andereMasse = computed(() => measurements.value.filter(m => m.id !== 'MoL'))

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

  const p3x = 0
  const p3y = getVal('MoL')

  const p5y = getVal('RueL')

  const p6x = getVal('BrW')/4
  const p6y = getVal('AlT+')

  const p7x = p6x - getVal('ArD+')/2
  const p7y = getVal('AlT+')
  
  const p9x = getVal('HlB')+0.5
  const p9y = 0

  const p10vx = p9x - 1.5*Math.sin(getVal('SuWi+'))
  const p10vy = p9y + 1.5*Math.cos(getVal('SuWi+'))
  
  const p8vx = p10vx + getVal('SuNL')*Math.cos(getVal('SuWi+'))
  const p8vy = p10vy + getVal('SuNL')*Math.sin(getVal('SuWi+'))
  
  const p11x = 0
  const p11y = getVal('HlB') + 2.5

  const p12x = p6x - 1
  const p12y = p3y

  return `M ${p11x} ${p11y} L ${p3x} ${p3y} L ${p12x} ${p12y} C ${p12x} ${p12y}, ${p12x} ${p5y}, ${p6x} ${p6y} ${armlochUnten()} ${armlochOben(p8vx, p8vy)} L ${p10vx} ${p10vy} C ${p10vx} ${p10vy}, ${p10vx} ${p11y}, ${p11x} ${p11y}`
})

const hinterTeil = computed(() => {

  const p2x = 0
  const p2y = getVal('HlB')/3

  const p3x = 0
  const p3y = getVal('MoL')

  const p5x = 0
  const p5y = getVal('RueL')

  const p6x = getVal('BrW')/4
  const p6y = getVal('AlT+')

  const p7x = p6x - getVal('ArD+')/2
  const p7y = getVal('AlT+')
  
  const p9x = getVal('HlB')+0.5
  const p9y = 0

  const p10hx = p9x + 1.5*Math.sin(getVal('SuWi+'))
  const p10hy = p9y - 1.5*Math.cos(getVal('SuWi+'))

  const p8x = p9x + getVal('SuNL')*Math.cos(getVal('SuWi+'))
  const p8y = p9y + getVal('SuNL')*Math.sin(getVal('SuWi+'))
  
  const p8hx = p10hx + getVal('SuNL')*Math.cos(getVal('SuWi+'))
  const p8hy = p10hy + getVal('SuNL')*Math.sin(getVal('SuWi+'))

  const p12x = p6x - 1
  const p12y = p3y

  //return `M ${p2x} ${p2y} L ${p3x} ${p3y} L ${p12x} ${p12y} C ${p12x} ${p12y}, ${p12x} ${p5y}, ${p6x} ${p6y} C ${p6x} ${p6y}, ${p7x} ${p7y}, ${p8hx} ${p8hy} L ${p10hx} ${p10hy} C ${p10hx} ${p10hy}, ${p10hx} ${p2y}, ${p2x} ${p2y}`
  return `M ${p2x} ${p2y} L ${p3x} ${p3y} L ${p12x} ${p12y} C ${p12x} ${p12y}, ${p12x} ${p5y}, ${p6x} ${p6y} ${armlochUnten()} ${armlochOben(p8x, p8y)} L ${p8hx} ${p8hy} L ${p10hx} ${p10hy} C ${p10hx} ${p10hy}, ${p10hx} ${p2y}, ${p2x} ${p2y}`

})

const aermel = computed(() => {
  const p2x = 0
  const p2y = getVal('HlB')/3

  const p3x = 0
  const p3y = getVal('MoL')

  const p6x = getVal('BrW')/4
  const p6y = getVal('AlT+')

  const p7x = p6x - getVal('ArD+')/2
  const p7y = getVal('AlT+')

  const p9x = getVal('HlB')+0.5
  const p9y = 0

  const p8x = p9x + getVal('SuNL')*Math.cos(getVal('SuWi+'))
  const p8y = p9y + getVal('SuNL')*Math.sin(getVal('SuWi+'))

  const aep = aepPunkt()

  //P13: Schulterlinie um die Armlänge verlängern
  const p13x = p8x + Math.cos(getVal('SuWi+'))*getVal('ArL')
  const p13y = p8y + Math.sin(getVal('SuWi+'))*getVal('ArL')

  //P14: Ärmelmitte 2 cm tiefer stellen (rechtwinklig zur Schulterlinie)
  const p14x = p13x - 2*Math.sin(getVal('SuWi+'))
  const p14y = p13y + 2*Math.cos(getVal('SuWi+'))

  //Winkel der neuen Ärmelmitte P8 → P14
  const aeWi = Math.atan2(p14y-p8y, p14x-p8x)

  //P15: ½ Ärmelsaumweite rechtwinklig zur Ärmelmitte abtragen
  const p15x = p14x - getVal('AESaW')/2*Math.sin(aeWi)
  const p15y = p14y + getVal('AESaW')/2*Math.cos(aeWi)

  //Kreisbogen um ÄP durch P6, darauf ab P6 ½ ArD+ - 1 cm abtragen → P16
  const x = Math.sqrt((p6x-aep.x)**2 + (p6y-aep.y)**2)

  const alpha = 2*Math.asin(Math.min(1, (0.5*getVal('ArD+')-1)/(2*x)))
  const beta = Math.atan2(p6y-aep.y, p6x-aep.x)
  const gamma = beta + alpha   //Richtung Körpermitte drehen

  const p16x = aep.x + Math.cos(gamma) * x
  const p16y = aep.y + Math.sin(gamma) * x

  //Länge der unteren Rumpfkurve (ÄP bis P6), gleiche Kontrollpunkte wie armlochUnten
  const k = 0.55
  const laengeRumpf = bezierLaenge(
    {x: p6x, y: p6y}, {x: p6x - k*(p6x-aep.x), y: p6y},
    {x: aep.x, y: aep.y + k*(p6y-aep.y)}, aep)

  //Senkrechte zur Ärmelmitte, Richtung Unterarm
  const nx = -Math.sin(aeWi)
  const ny = Math.cos(aeWi)

  //Richtung ÄP → P17: zwischen senkrecht und der Senkrechten zur Ärmelmitte
  const rl = Math.sqrt((nx/2)**2 + ((1+ny)/2)**2)
  const rx = (nx/2)/rl
  const ry = ((1+ny)/2)/rl

  //Ärmelkurve ÄP → P17 (hohler Teil der S-Form): senkrecht weg vom ÄP,
  //kommt bei P17 rechtwinklig zur Ärmelmitte an
  //P17 so weit setzen, bis die Ärmelkurve gleich lang ist wie die Rumpfkurve
  let d = laengeRumpf
  let p17x, p17y, kp1y, kp2x, kp2y
  for (let i = 0; i < 10; i++) {
    p17x = aep.x + d*rx
    p17y = aep.y + d*ry
    kp1y = aep.y + d/3
    kp2x = p17x - d/3*nx
    kp2y = p17y - d/3*ny
    d = d * laengeRumpf / bezierLaenge(aep, {x: aep.x, y: kp1y}, {x: kp2x, y: kp2y}, {x: p17x, y: p17y})
  }

  //P19: bei ¼ der Ärmelmitte ½ Oberarmweite abwinkeln (Kontrollpunkt für die Ärmelnaht)
  const aeMitteL = Math.sqrt((p14x-p8x)**2 + (p14y-p8y)**2)
  const p19x = p8x + aeMitteL/4*Math.cos(aeWi) + getVal('OaW')/2*nx
  const p19y = p8y + aeMitteL/4*Math.sin(aeWi) + getVal('OaW')/2*ny

  return `M ${aep.x} ${aep.y} ${armlochOben(p8x, p8y)} L ${p14x} ${p14y} L ${p15x} ${p15y} Q ${p19x} ${p19y}, ${p17x} ${p17y} C ${kp2x} ${kp2y}, ${aep.x} ${kp1y}, ${aep.x} ${aep.y} Z`

})

//console.log(alpha, beta)

//Ärmelmitte P8 → P14 (Bruchkante vom Ärmel), gleiche Formeln wie beim Ärmel
const aermelMitte = computed(() => {
  const w = getVal('SuWi+')
  const p8x = getVal('HlB')+0.5 + getVal('SuNL')*Math.cos(w)
  const p8y = getVal('SuNL')*Math.sin(w)
  const p13x = p8x + Math.cos(w)*getVal('ArL')
  const p13y = p8y + Math.sin(w)*getVal('ArL')
  const p14x = p13x - 2*Math.sin(w)
  const p14y = p13y + 2*Math.cos(w)
  return { p8: {x: p8x, y: p8y}, p14: {x: p14x, y: p14y}, winkel: Math.atan2(p14y-p8y, p14x-p8x) }
})

//Drehung vom Ärmel in Grad, damit die Ärmelmitte senkrecht steht
const aermelDrehung = computed(() => 90 - aermelMitte.value.winkel*180/Math.PI)

//Anordnung der Teile im PDF (in cm), oben links beginnend
const exportLayout = computed(() => {
  const abstand = 2       //zwischen den Teilen
  const rand = 1          //zum Rand vom Bogen
  const unterQuadrat = 13 //Vorder- und Rückenteil beginnen unter dem Kontrollquadrat auf A1

  const rV = rahmenVon(pfadPunkte(vorderTeil.value))
  const rH = rahmenVon(pfadPunkte(hinterTeil.value))
  const rA = rahmenVon(pfadPunkte(aermel.value).map(p => drehe(p, aermelDrehung.value)))

  const vorder = { x: rand - rV.minX, y: unterQuadrat - rV.minY, rahmen: rV }
  const hinter = { x: vorder.x + rV.maxX + abstand - rH.minX, y: unterQuadrat - rH.minY, rahmen: rH }
  const aermelTeil = { x: hinter.x + rH.maxX + abstand - rA.minX, y: rand - rA.minY, rahmen: rA }

  //Rahmen der Teile auf dem ganzen Bogen in mm
  const rahmenMm = [vorder, hinter, aermelTeil].map(t => ({
    minX: (t.x + t.rahmen.minX)*10,
    minY: (t.y + t.rahmen.minY)*10,
    maxX: (t.x + t.rahmen.maxX)*10,
    maxY: (t.y + t.rahmen.maxY)*10
  }))

  return {
    vorder,
    hinter,
    aermel: aermelTeil,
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
  const rA = exportLayout.value.aermel.rahmen

  const vorder = { x: rand - rV.minX, y: rand - rV.minY }
  const hinter = { x: vorder.x + rV.maxX + abstand - rH.minX, y: rand - rH.minY }
  const aermelTeil = { x: hinter.x + rH.maxX + abstand - rA.minX, y: rand - rA.minY }

  return {
    vorder,
    hinter,
    aermel: aermelTeil,
    breite: aermelTeil.x + rA.maxX + rand,
    hoehe: Math.max(rV.maxY - rV.minY, rH.maxY - rH.minY, rA.maxY - rA.minY) + 2*rand
  }
})

//Position von Logo, Beschriftung, Fadenlauf und Bruchkante auf den Teilen (in cm, im Teil)
const exportDeko = computed(() => {
  const rV = exportLayout.value.vorder.rahmen
  const rH = exportLayout.value.hinter.rahmen
  const rA = exportLayout.value.aermel.rahmen
  const oben = drehe(aermelMitte.value.p8, aermelDrehung.value)
  const unten = drehe(aermelMitte.value.p14, aermelDrehung.value)
  //Ärmel: Beschriftung in der Mitte der Saumweite, dort ist der Ärmel am schmalsten
  const aermelTextX = oben.x - getVal('AESaW')/4

  return {
    vorder: teilDeko(rV, (rV.minX + rV.maxX)/2, 0, getVal('HlB') + 2.5, getVal('MoL'), 1),
    hinter: teilDeko(rH, (rH.minX + rH.maxX)/2, 0, getVal('HlB')/3, getVal('MoL'), 1),
    aermel: teilDeko(rA, aermelTextX, oben.x, oben.y, unten.y, -1)
  }
})

const downloadA4PDF = () => erstellePDF({
  layout: exportLayout.value,
  titel: `Langarmshirt für ${firstName.value}`,
  dateiName: 'schnittmusterLangarmshirt.pdf',
  zuschnitt: ['Vorderteil - 1x im Stoffbruch', 'Rückenteil - 1x im Stoffbruch', 'Ärmel - 2x im Stoffbruch']
})
</script>


<template>
  <div class="app-container">
    <div class="info-header">
      <h1>Langarmshirt</h1>

      <!-- Bildercollage: grosses Foto links, drei Fotos in der Mitte, Zeichnung rechts -->
      <div class="collage">
        <img :src="foto1" alt="Langarmshirt von vorne" class="collage-gross" />
        <img :src="foto3" alt="Langarmshirt von hinten" class="collage-oben" />
        <img :src="foto4" alt="Logo auf dem Langarmshirt" class="collage-unten1" />
        <img :src="foto2" alt="Langarmshirt getragen" class="collage-unten2" />
        <img :src="zeichnung" alt="Technische Zeichnung Langarmshirt" class="collage-zeichnung" />
      </div>

      <div class="info-text">
        <h2>Langarmshirt</h2>
        <p>Ein lockeres Basic für jeden Tag: Das Langarmshirt hat einen geraden, bequemen Schnitt, einen Rundhalsausschnitt mit Bündchen und einen einfachen, angesetzten Ärmel. Der Schnitt ist unisex und passt deshalb für Damen und Herren gleichermassen.</p>
        <p>Weil das Schnittmuster nach deinen eigenen Massen erstellt wird, sitzt es genau so, wie es soll. Die Länge bestimmst du selbst über die Modelllänge: von hüftlang bis länger, ganz nach deinem Geschmack.</p>
        <p>Die Konstruktion ist einfach und gut zu nähen, ideal also auch für Anfänger:innen. Nähen kannst du das Shirt aus Jersey oder Sweat, wichtig ist nur, dass der Stoff dehnbar ist.</p>

        <h3>Auf einen Blick</h3>
        <ul>
          <li>Passform: locker, gerade, unisex</li>
          <li>Ausschnitt: Rundhals mit Bündchen</li>
          <li>Ärmel und Saum: umgenäht</li>
          <li>Stoff: dehnbare Stoffe wie Jersey oder Sweat</li>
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

          <g :transform="`translate(${vorschauLayout.aermel.x}, ${vorschauLayout.aermel.y})`">
            <!-- nur der Ärmel selbst wird gedreht, Beschriftung bleibt waagrecht -->
            <path :d="aermel" :transform="`rotate(${aermelDrehung})`" fill="none" stroke="#676767" stroke-width="0.5" />
            <text :x="exportDeko.aermel.textX" :y="exportDeko.aermel.textY" text-anchor="middle" font-size="2.5" fill="#676767">Ärmel</text>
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
            <clipPath id="clip-aermel-pdf">
              <path :d="aermel" />
            </clipPath>
          </defs>

          <g transform="scale(10)">
            <g :transform="`translate(${exportLayout.vorder.x}, ${exportLayout.vorder.y})`">
              <g clip-path="url(#clip-vorder-pdf)" stroke="red" stroke-width="0.15" opacity="0.4">
                <line v-for="i in 800" :key="'vp'+i" :x1="-200 + i*1.5" y1="-100" :x2="i*1.5" y2="500" />
              </g>
              <path :d="vorderTeil" stroke="black" stroke-width="0.05" fill="none" />
              <!-- Bruchkante und Fadenlauf -->
              <path :d="exportDeko.vorder.bruch" stroke="black" stroke-width="0.05" fill="none" />
              <text :transform="`translate(${exportDeko.vorder.bruchTextX}, ${exportDeko.vorder.bruchTextY}) rotate(-90)`" text-anchor="middle" font-size="0.6" fill="black">Stoffbruch</text>
              <path :d="exportDeko.vorder.fadenlauf" stroke="black" stroke-width="0.05" fill="none" />
              <!-- Logo und Beschriftung -->
              <g :transform="exportDeko.vorder.logo" v-html="logoKleinInhalt"></g>
              <text :x="exportDeko.vorder.textX" :y="exportDeko.vorder.textY" text-anchor="middle" font-size="1.2" fill="black">Vorderteil</text>
              <text :x="exportDeko.vorder.textX" :y="exportDeko.vorder.textY + 1.2" text-anchor="middle" font-size="0.7" fill="black">1x im Stoffbruch</text>
              <text :x="exportDeko.vorder.textX" :y="exportDeko.vorder.textY + 2.2" text-anchor="middle" font-size="0.7" fill="black">{{ firstName }}</text>
            </g>

            <g :transform="`translate(${exportLayout.hinter.x}, ${exportLayout.hinter.y})`">
              <g clip-path="url(#clip-hinter-pdf)" stroke="blue" stroke-width="0.15" opacity="0.3">
                <line v-for="i in 800" :key="'hp1'+i" :x1="-200 + i*1.5" y1="-100" :x2="i*1.5 - 100" y2="500" />
                <line v-for="i in 800" :key="'hp2'+i" :x1="-200 + i*1.5" y1="500" :x2="i*1.5 - 100" y2="-100" />
              </g>
              <path :d="hinterTeil" fill="none" stroke="black" stroke-width="0.05" />
              <!-- Bruchkante und Fadenlauf -->
              <path :d="exportDeko.hinter.bruch" stroke="black" stroke-width="0.05" fill="none" />
              <text :transform="`translate(${exportDeko.hinter.bruchTextX}, ${exportDeko.hinter.bruchTextY}) rotate(-90)`" text-anchor="middle" font-size="0.6" fill="black">Stoffbruch</text>
              <path :d="exportDeko.hinter.fadenlauf" stroke="black" stroke-width="0.05" fill="none" />
              <!-- Logo und Beschriftung -->
              <g :transform="exportDeko.hinter.logo" v-html="logoKleinInhalt"></g>
              <text :x="exportDeko.hinter.textX" :y="exportDeko.hinter.textY" text-anchor="middle" font-size="1.2" fill="black">Rückenteil</text>
              <text :x="exportDeko.hinter.textX" :y="exportDeko.hinter.textY + 1.2" text-anchor="middle" font-size="0.7" fill="black">1x im Stoffbruch</text>
              <text :x="exportDeko.hinter.textX" :y="exportDeko.hinter.textY + 2.2" text-anchor="middle" font-size="0.7" fill="black">{{ firstName }}</text>
            </g>

            <g :transform="`translate(${exportLayout.aermel.x}, ${exportLayout.aermel.y})`">
              <!-- nur der Ärmel selbst wird gedreht, Beschriftung bleibt waagrecht -->
              <g :transform="`rotate(${aermelDrehung})`">
                <g clip-path="url(#clip-aermel-pdf)" stroke="green" stroke-width="0.15" opacity="0.4">
                  <line v-for="i in 800" :key="'ap'+i" :x1="i*1.0" y1="-100" :x2="i*1.0" y2="500" />
                </g>
                <path :d="aermel" fill="none" stroke="black" stroke-width="0.05" />
              </g>
              <!-- Bruchkante und Fadenlauf -->
              <path :d="exportDeko.aermel.bruch" stroke="black" stroke-width="0.05" fill="none" />
              <text :transform="`translate(${exportDeko.aermel.bruchTextX}, ${exportDeko.aermel.bruchTextY}) rotate(-90)`" text-anchor="middle" font-size="0.6" fill="black">Stoffbruch</text>
              <path :d="exportDeko.aermel.fadenlauf" stroke="black" stroke-width="0.05" fill="none" />
              <!-- Logo und Beschriftung -->
              <g :transform="exportDeko.aermel.logo" v-html="logoKleinInhalt"></g>
              <text :x="exportDeko.aermel.textX" :y="exportDeko.aermel.textY" text-anchor="middle" font-size="1.2" fill="black">Ärmel</text>
              <text :x="exportDeko.aermel.textX" :y="exportDeko.aermel.textY + 1.2" text-anchor="middle" font-size="0.7" fill="black">2x im Stoffbruch</text>
              <text :x="exportDeko.aermel.textX" :y="exportDeko.aermel.textY + 2.2" text-anchor="middle" font-size="0.7" fill="black">{{ firstName }}</text>
            </g>
          </g>

        </svg>
      </div>

      <!-- RECHTS: Inputs -->
      <div class="inputs-container">
        <!-- Spezialfeld Modelllänge -->
        <div class="modelllaenge-box">
          <img :src="modelllaengeBild" alt="Modelllänge am Körper" class="modelllaenge-bild" />
          <div>
            <h2>Modelllänge</h2>
            <p class="modelllaenge-text">Die Modelllänge beschreibt die Länge vom oberen Ende der Schulternaht zum unteren Rand des Kleidungsstücks.</p>
            <div class="input-field-wrapper">
              <input
                type="number"
                :id="modelllaenge.id"
                v-model.number="modelllaenge.value"
                :placeholder="modelllaenge.default"
                step="0.5"
              />
              <span>{{ modelllaenge.unit }}</span>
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