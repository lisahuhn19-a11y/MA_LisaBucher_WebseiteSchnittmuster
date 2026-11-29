import {jsPDF} from 'jspdf'
import 'svg2pdf.js'
import logoGross from '@/assets/Logos/MMLogoMiauMass.svg'
import { fadenlaufPfad, bruchPfad } from '@/utils/geometrie'

export const teilDeko = (rahmen, textX, bruchX, bruchOben, bruchUnten, richtung) => {
  const hoehe = rahmen.maxY - rahmen.minY
  const textY = rahmen.minY + hoehe*0.22
  const bruchL = bruchUnten - bruchOben
  return {
    logo: `translate(${textX - 1}, ${textY - 3.6}) scale(${2/33})`,
    textX,
    textY,
    fadenlauf: fadenlaufPfad(textX, rahmen.minY + hoehe*0.45, rahmen.minY + hoehe*0.85),
    bruch: bruchPfad(bruchX, bruchOben + bruchL*0.15, bruchUnten - bruchL*0.15, richtung),
    bruchTextX: bruchX + 2.9*richtung,
    bruchTextY: (bruchOben + bruchUnten)/2
  }
}

//SVG-Datei als PNG laden (das grosse Logo enthält ein Bild, so wird es zuverlässig ins PDF übernommen)
const svgAlsPng = (url, breitePx) => new Promise((resolve, reject) => {
  const img = new Image()
  img.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = breitePx
    canvas.height = Math.round(breitePx * img.height / img.width)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    resolve({ daten: canvas.toDataURL('image/png'), verhaeltnis: canvas.height / canvas.width })
  }
  img.onerror = reject
  img.src = url
})

export const erstellePDF = async ({ layout, titel, dateiName, zuschnitt }) => {
  const svgElement = document.querySelector('.pattern-svg-export')
  if (!svgElement) return

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  })

  const rand = 10       //Rand auf dem Blatt
  const a4Width = 190   //Ausschnitt pro Seite
  const a4Height = 277
  const ganzerBogen = `0 0 ${layout.totalW} ${layout.totalH}`

  const spalten = Math.ceil(layout.totalW / a4Width)
  const reihen = Math.ceil(layout.totalH / a4Height)
  const seitenName = (spalte, reihe) => String.fromCharCode(65 + spalte) + (reihe + 1)

  //Seite nur drucken, wenn der Rahmen von einem Teil darauf liegt (A1 immer wegen Kontrollquadrat)
  //Die Rahmen sind Rechtecke, darum liegt jedes Teil auf lückenlos zusammenhängenden Seiten
  const seiteNoetig = (spalte, reihe) => {
    if (spalte === 0 && reihe === 0) return true
    const x0 = spalte*a4Width
    const y0 = reihe*a4Height
    return layout.rahmenMm.some(r => r.minX < x0 + a4Width && r.maxX > x0 && r.minY < y0 + a4Height && r.maxY > y0)
  }

  // ---------- Titelseite ----------
  try {
    const logo = await svgAlsPng(logoGross, 600)
    const logoBreite = 50
    pdf.addImage(logo.daten, 'PNG', (210 - logoBreite)/2, 15, logoBreite, logoBreite*logo.verhaeltnis)
  } catch (e) {
    console.error('Logo konnte nicht geladen werden', e)
  }

  pdf.setTextColor(0)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(24)
  pdf.text(titel, 105, 58, { align: 'center' })
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(14)
  pdf.text('by MiauMass', 105, 66, { align: 'center' })

  pdf.setFontSize(10)
  const hinweise = [
    '- In tatsächlicher Grösse (100 %) drucken, nicht "An Seite anpassen". Mit dem Kontrollquadrat auf Seite A1 prüfen.',
    '- Die Kreuze markieren die Ecken jeder Seite. Seiten nach dem Klebeplan so aneinanderlegen, dass die Kreuze genau aufeinanderpassen, und zusammenkleben.',
    '- Die Schnittteile enthalten noch keine Nahtzugabe.'
  ]
  let textY = 78
  hinweise.forEach(h => {
    const zeilen = pdf.splitTextToSize(h, 170)
    pdf.text(zeilen, 20, textY)
    textY += zeilen.length * 5
  })

  //Klebeplan: verkleinerter Bogen mit Seitenraster
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(12)
  pdf.text('Klebeplan', 20, textY + 5)
  const planY = textY + 9
  const massstab = Math.min(170 / (spalten*a4Width), 120 / (reihen*a4Height))
  const planX = (210 - spalten*a4Width*massstab) / 2

  svgElement.setAttribute('viewBox', ganzerBogen)
  await pdf.svg(svgElement, {
    x: planX,
    y: planY,
    width: layout.totalW*massstab,
    height: layout.totalH*massstab
  })

  pdf.setDrawColor(0)
  pdf.setLineWidth(0.2)
  pdf.setTextColor(0)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(8)
  for (let reihe = 0; reihe < reihen; reihe++) {
    for (let spalte = 0; spalte < spalten; spalte++) {
      const x = planX + spalte*a4Width*massstab
      const y = planY + reihe*a4Height*massstab
      if (seiteNoetig(spalte, reihe)) {
        pdf.setLineDashPattern([], 0)
        pdf.rect(x, y, a4Width*massstab, a4Height*massstab)
        pdf.text(seitenName(spalte, reihe), x + 1, y + 3.5)
      } else {
        //weggelassene Seite gestrichelt
        pdf.setLineDashPattern([1, 1], 0)
        pdf.rect(x, y, a4Width*massstab, a4Height*massstab)
      }
    }
  }
  pdf.setLineDashPattern([], 0)

  //Zuschnitt
  let zuschnittY = planY + reihen*a4Height*massstab + 10
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(12)
  pdf.text('Zuschnitt', 20, zuschnittY)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  zuschnitt.forEach(zeile => {
    zuschnittY += 5.5
    pdf.text(zeile, 20, zuschnittY)
  })

  // ---------- Schnittseiten ----------
  for (let reihe = 0; reihe < reihen; reihe++) {
    for (let spalte = 0; spalte < spalten; spalte++) {
      if (!seiteNoetig(spalte, reihe)) continue
      pdf.addPage('a4', 'portrait')

      svgElement.setAttribute('viewBox', `${spalte*a4Width} ${reihe*a4Height} ${a4Width} ${a4Height}`)

      await pdf.svg(svgElement, {
        x: rand,
        y: rand,
        width: a4Width,
        height: a4Height
      })

      //Klebemarken: Mitte vom Kreuz genau auf den Ecken vom Ausschnitt
      pdf.setDrawColor(0)
      pdf.setLineWidth(0.2)
      const ecken = [[rand, rand], [rand + a4Width, rand], [rand, rand + a4Height], [rand + a4Width, rand + a4Height]]
      ecken.forEach(([x, y]) => {
        pdf.line(x - 5, y, x + 5, y)
        pdf.line(x, y - 5, x, y + 5)
      })

      //Seitenname klein unten rechts im Rand
      pdf.setTextColor(0)
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(9)
      pdf.text(seitenName(spalte, reihe), rand + a4Width - 8, rand + a4Height + 6, { align: 'right' })

      //Kontrollquadrat 10 x 10 cm auf A1
      if (spalte === 0 && reihe === 0) {
        pdf.setLineWidth(0.3)
        pdf.rect(rand + 10, rand + 10, 100, 100)
        pdf.setFontSize(12)
        pdf.text('Kontrollquadrat', rand + 60, rand + 55, { align: 'center' })
        pdf.text('10 x 10 cm', rand + 60, rand + 62, { align: 'center' })
        pdf.setFontSize(8)
        pdf.text('Wenn das Quadrat nicht genau 10 cm misst, wurde beim Drucken skaliert.', rand + 60, rand + 70, { align: 'center', maxWidth: 90 })
      }
    }
  }

  svgElement.setAttribute('viewBox', ganzerBogen)
  pdf.save(dateiName)
}
