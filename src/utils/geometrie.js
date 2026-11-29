//Punkt auf einer kubischen Kurve bei t (0 bis 1)
export const bezierPunkt = (p0, p1, p2, p3, t) => {
  const u = 1 - t
  return {
    x: u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x,
    y: u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y
  }
}

//Länge einer Kurve: in 100 kleine gerade Stücke teilen und zusammenzählen
export const bezierLaenge = (p0, p1, p2, p3) => {
  let laenge = 0
  let vorher = p0
  for (let i = 1; i <= 100; i++) {
    const p = bezierPunkt(p0, p1, p2, p3, i/100)
    laenge += Math.sqrt((p.x-vorher.x)**2 + (p.y-vorher.y)**2)
    vorher = p
  }
  return laenge
}

//Punkt um (0,0) drehen (Winkel in Grad, gleich wie rotate() im SVG)
export const drehe = (p, grad) => {
  const w = grad*Math.PI/180
  return { x: p.x*Math.cos(w) - p.y*Math.sin(w), y: p.x*Math.sin(w) + p.y*Math.cos(w) }
}

//alle Punkte aus einem Pfad (M, L, C, Q und Z haben nur x/y-Paare)
export const pfadPunkte = (d) => {
  const zahlen = d.match(/-?(\d*\.)?\d+(e[-+]?\d+)?|NaN|-?Infinity/gi) || []
  const punkte = []
  for (let i = 0; i + 1 < zahlen.length; i += 2) {
    const x = Number(zahlen[i])
    const y = Number(zahlen[i+1])
    if (Number.isFinite(x) && Number.isFinite(y)) punkte.push({x, y})
  }
  return punkte
}

//Rechteck um alle Punkte (mit Kontrollpunkten, darum eher etwas zu gross)
export const rahmenVon = (punkte) => {
  if (punkte.length === 0) return { minX: 0, minY: 0, maxX: 0, maxY: 0 }
  return {
    minX: Math.min(...punkte.map(p => p.x)),
    minY: Math.min(...punkte.map(p => p.y)),
    maxX: Math.max(...punkte.map(p => p.x)),
    maxY: Math.max(...punkte.map(p => p.y))
  }
}

//Fadenlauf: senkrechter Doppelpfeil
export const fadenlaufPfad = (x, y1, y2) =>
  `M ${x} ${y1} L ${x} ${y2} M ${x-0.4} ${y1+0.8} L ${x} ${y1} L ${x+0.4} ${y1+0.8} M ${x-0.4} ${y2-0.8} L ${x} ${y2} L ${x+0.4} ${y2-0.8}`

//Bruchkante: Linie neben der Kante mit zwei Pfeilen zur Kante
//richtung: 1 = Teil liegt rechts von der Kante, -1 = Teil liegt links
export const bruchPfad = (x, y1, y2, richtung) => {
  const a = x + 2*richtung
  const s = 0.6*richtung
  return `M ${x} ${y1} L ${a} ${y1} L ${a} ${y2} L ${x} ${y2} M ${x+s} ${y1-0.3} L ${x} ${y1} L ${x+s} ${y1+0.3} M ${x+s} ${y2-0.3} L ${x} ${y2} L ${x+s} ${y2+0.3}`
}
