<!-- src/views/StartseiteView.vue -->
<script setup>
import { ref, onMounted } from 'vue'
import { auth } from '@/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import logo from '../assets/Logos/LogoMiauMass.svg'

const currentUser = ref(null)

onMounted(() => {
  onAuthStateChanged(auth, (user) => {
    currentUser.value = user
  })
})
</script>

<template>
  <div>
    <div class="startseite-kopf">
      <img :src="logo" alt="Logo" class="startseite-logo"/>
      <h2 class="startseite-slogan">damit dein massgeschneidertes Kleidungsstück nur noch einen Katzensprung entfernt ist...</h2>
    </div>
    
    <p>Nähe deine eigenen, massgeschneiderten Kleidungsstücke mithilfe meiner Webseite</p>
    <div class="heading">
      <h2>Wie funktioniert es?</h2>      
    </div>
    
    <p>1. <RouterLink to="/messenfinal">Erfasse deine Masse</RouterLink> -> 2. <RouterLink to="/schnittmuster">Suche dein Schnittmuster aus</RouterLink> -> 3. lade das PDF herunter und drucke es aus -> 4. bereit zum Nähen</p>

    <div v-if="!currentUser">
      <p>Registriere dich <RouterLink to="/registrieren">hier</RouterLink>, um deine Masse zu speichern.</p>
    </div>

    <h2>Häufig gestellte Fragen</h2>
    <details>
      <summary>Warum braucht es so viele Masse?</summary>
      <p>Damit es sich lohnt, ein massgeschneidertes Kleidungsstück zu nähen, muss es auch genau passen
        und darum braucht es all diese Masse. Falls du nur ein bestimmtes Kleidungsstück wie z.B.
        Shorts nähen willst, kannst du das auf der Seite <RouterLink to="/messenfinal">Masse nehmen</RouterLink>
        oben auswählen und dann erscheinen nur die für dieses Kleidungsstück
        relevanten Masse.</p>
    </details>
    <details>
      <summary>Warum MiauMass? Sind das Schnittmuster für Katzen?</summary>
      <p>Nein, es sind Damenschnittmuster. Der Name "MiauMass" entstand, weil meine Katze mehr Zeit im Nähzimmer verbringt als ich.</p>
    </details>
    <details>
      <summary>Wo werden meine Masse gespeichert?</summary>
      <p>Deine Masse werden von Firebase auf dem Server in Zürich gespeichert. Weitere Infos findest du <RouterLink to="/datenschutz">hier</RouterLink>.</p>
    </details>
    <details>
      <summary>Kostet das etwas?</summary>
      <p>Nein, alle Schnittmuster können kostenlos angepasst und heruntergeladen werden.</p>
    </details>
    <details>
      <summary>Brauche ich Vorkenntnisse im Nähen?</summary>
      <p>Die Schnittmuster sind keine Anleitung zum Nähenlernen, jedoch ist bei jedem Schnittmuster zu sehen, welcher Schwierigkeitsgrad es hat.</p>
    </details>

  </div>
</template>

<style scoped>
.startseite-kopf {
  margin: 20px 0 60px;         /* mehr Luft vor dem nächsten Abschnitt */
}

.startseite-logo {
  width: 650px;
  max-width: 100%;             /* auf schmalen Bildschirmen nicht breiter als der Platz */
  height: auto;
  margin-left: 0px;
  margin-bottom: 30px;         /* Abstand zwischen Logo und Slogan */
}

.startseite-slogan {
  font-size: 34px;
  line-height: 1.3;
}

.logo {
  width: 0px;
}
</style>