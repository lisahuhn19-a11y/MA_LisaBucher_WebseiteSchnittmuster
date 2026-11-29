import { ref, computed, onMounted, onUnmounted } from 'vue'
import { auth, db } from '@/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'

export function useSchnittmuster(measurements, measurementsConstruction, measurementsCalc) {

  const getVal = (id) => {
    const item = measurements.value.find(m => m.id === id)
    if (item) {
      // Leeres Feld -> mit Standardwert (Grösse M) rechnen
      if (item.value === null || item.value === '') {
        return item.default
      }
      return Number(item.value) || 0
    }
    const constructionItem = measurementsConstruction.value.find(m => m.id === id)
    if (constructionItem) {
      return Number(constructionItem.value) || 0
    }
    const calcItem = measurementsCalc.value.find(m => m.id === id)
    return calcItem ? Number(calcItem.value) || 0 : 0
  }

  const statusMessage = ref('')
  const currentUser = ref(null)
  let stopAuthListener = null

  const loadSizesFromFirebase = async (uid) => {
    try {
      statusMessage.value = 'Lade Daten...'
      const docRef = doc(db, 'userMeasurements', uid)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        const data = docSnap.data()
        measurements.value.forEach(item => {
          if (data[item.id] !== undefined) {
            item.value = data[item.id]
          }
        })
        statusMessage.value = 'Daten erfolgreich geladen'
      } else {
        statusMessage.value = 'Keine Daten in Firebase vorhanden'
      }
    } catch (e) {
      console.error(e)
      statusMessage.value = 'Fehler beim Laden'
    }
  }

  const saveToFirebase = async () => {
    if (!currentUser.value) {
      statusMessage.value = 'Bitte melde dich an, um deine Masse zu speichern.'
      return
    }

    try {
      statusMessage.value = 'Speichere...'
      const docRef = doc(db, 'userMeasurements', currentUser.value.uid)

      const dataToSave = {}
      measurements.value.forEach(item => {
        // Leere Felder nicht speichern, sonst würden Masse aus Messen 1-3 gelöscht
        if (item.value !== null && item.value !== '') {
          dataToSave[item.id] = item.value
        }
      })

      // merge: andere Masse aus Messen 1-3 bleiben erhalten
      await setDoc(docRef, dataToSave, { merge: true })
      statusMessage.value = 'Gespeichert!'
    } catch (e) {
      console.error(e)
      statusMessage.value = 'Fehler beim Speichern'
    }
  }

  onMounted(() => {
    // Erst laden, wenn Firebase weiss, wer eingeloggt ist
    stopAuthListener = onAuthStateChanged(auth, (user) => {
      currentUser.value = user
      if (user) {
        loadSizesFromFirebase(user.uid)
      } else {
        statusMessage.value = 'Du bist nicht angemeldet. Es werden Standardmasse verwendet.'
      }
    })
  })

  onUnmounted(() => {
    if (stopAuthListener) stopAuthListener()
  })

  const firstName = computed(() => {
    if (!currentUser.value || !currentUser.value.displayName) return 'Miau'
    return currentUser.value.displayName.split(' ')[0]
  })

  return { getVal, statusMessage, currentUser, firstName, saveToFirebase }
}
