<script setup>
// Hier kannst du später Skripte oder Daten hinzufügen
</script>

<template>
  <div>
    <h1>Alte Versionen</h1>
    <p>Um herauszufinden, welche Art der Masseingabe am nutzerfreundlichsten ist, wurden zuerst drei Versionen der Masseingabe erstellt. Mittels einer Umfrage mit 18 Testpersonen wurde anschliessend eine möglichst optimale Version herausgearbeitet. Hier findest du die drei alten Varianten:</p>
    <RouterLink to="/messen1">Messen 1</RouterLink><br>
    <RouterLink to="/messen2">Messen 2</RouterLink><br>
    <RouterLink to="/messen3">Messen 3</RouterLink><br>
    <br>
    <p>Die Nutzer testeten die drei Varianten und bewerteten zu jeder Variante folgende vier Aussagen auf einer 7-stufigen Skala von "stimme gar nicht zu" bis "stimme voll zu".</p>
    <ul>
        <li>Ich konnte meine Masse mit dieser Variante schnell erfassen</li>
        <li>Ich war mir sicher, dass ich die Masse an der richtigen Stelle gemessen und eingetragen habe</li>
        <li>Es war für mich einfach, die geforderten Masse zu verstehen</li>
        <li>Die Reihenfolge der Masse ermöglichte einen unterbrechungsfreien Messablauf und wirkte intuitiv</li>
    </ul>
    <p>Bei der Auswertung kam schliesslich heraus, dass die Variante 2 am besten war, gefolgt von Variante 3. Besonders bei der Schnelligkeit war die 2. Variante besser als die dritte. Darum wurde für die finale Version der Webseite ein einseitiges Formular gewählt, welches durch die Textbeschreibungen und Fehlermeldungen für unrealistische Masse ergänzt wurde.</p>
  </div>
</template>