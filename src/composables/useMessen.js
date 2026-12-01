import { ref, computed, onMounted } from 'vue'
import { auth, db } from '@/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'

export const sizeChart = {
    S: {KoeH:168, BrU:84, uBrU:74, TaU:68, HueU:94, HaU:35.4, HlB:6.4, AlT:19.7, gRueL: 41.4, HueT: 21, gBrT:27.3, gVL: 44.7, oRueB: 17.2, gRueB: 16, gArD: 8.6, gBrB: 17.4, BrPA: 8.4, SuB: 12.1, SuWi: 20, ArL: 59.8, OaU: 26.8, HagU: 15.4, sTaA: 106, OsU: 53.8, SiH: 25.7, SrH: 80.3, FeU: 24, vTaA: 42.9, hTaA: 40.9, sTaH: 102, RueL: 41.4, BrT: 27.3, KnU: 35.5, uKnU: 31.5, WaU: 34.5, RiU: 20},
    M: {KoeH:168, BrU:88, uBrU:77, TaU:72, HueU:97, HaU:36, HlB:6.5, AlT:20.1, gRueL: 41.6, HueT: 21, gBrT:28.1, gVL: 45.3, oRueB: 17.7, gRueB: 16.5, gArD: 9.3, gBrB: 18.2, BrPA: 8.8, SuB: 12.2, SuWi: 20, ArL: 60, OaU: 28, HagU: 15.8, sTaA: 106, OsU: 55.6, SiH: 26.1, SrH: 79.9, FeU: 24.5, vTaA: 43.5, hTaA: 41.5, sTaH: 103, RueL: 41.6, BrT: 28.1, KnU: 37, uKnU: 33, WaU: 36, RiU: 22},
    L: {KoeH:168, BrU:92, uBrU:80, TaU:76, HueU:100, HaU:36.6, HlB:6.6, AlT:20.5, gRueL: 41.8, HueT: 21, gBrT:28.9, gVL: 45.9, oRueB: 18.2, gRueB: 17, gArD: 10, gBrB: 19, BrPA: 9.2, SuB: 12.4, SuWi: 20, ArL: 60.2, OaU: 29.2, HagU: 16.2, sTaA: 106, OsU: 57.4, SiH: 26.5, SrH: 79.5, FeU: 25, vTaA: 44.1, hTaA: 42.1, sTaH: 104, RueL: 41.8, BrT: 28.9, KnU: 38.5, uKnU: 34.5, WaU: 37.5, RiU: 24},
    XL: {KoeH:168, BrU:96, uBrU:84, TaU:80, HueU:103, HaU:37.2, HlB:6.7, AlT:20.9, gRueL: 42, HueT: 21, gBrT:29.7, gVL: 46.5, oRueB: 18.7, gRueB: 17.5, gArD: 10.7, gBrB: 19.8, BrPA: 9.6, SuB: 12.6, SuWi: 20, ArL: 60.4, OaU: 30.4, HagU: 16.6, sTaA: 106, OsU: 59.2, SiH: 26.9, SrH: 79.1, FeU: 25.5, vTaA: 44.7, hTaA: 42.7, sTaH: 105, RueL: 42, BrT: 29.7, KnU: 40, uKnU: 36, WaU: 39, RiU: 26}
}

export function useMessen(measurements) {

    const currentUser = ref(null)
    const isLoading = ref(true)
    const isSaving = ref(false)
    const isSaved = ref(false)

    const viewModes = [
        {id: 'all', name: 'Alle Masse'},
        {id: 'specific', name: 'Nur für spezifisches Kleidungsstück'}
    ]

    const viewMode = ref('all')

    const clothes = ref([
        //{id: 'rock', name: 'Rock'},
        {id: 'top', name: 'T-Shirt'},
        //{id: 'hose', name: 'Hose'},
        {id: 'shirt', name: 'Langarmshirt'},
        {id: 'shorts', name: 'Shorts'}
    ])

    const selectedCloth = ref('top')
    const selectedSize = ref('M')
    const activeFrames = ref(['front'])
    const activeMeasurementId = ref(null)

    async function loadUserMeasurements(uid) {
        try {
            const docRef = doc(db, 'userMeasurements', uid)
            const docSnap = await getDoc(docRef)
            if (docSnap.exists()) {
                const data = docSnap.data()
                measurements.value.forEach(m => {
                    if (data[m.id] !== undefined) {
                        m.value = data[m.id]
                    }
                })
            }
        } catch (error) {
            console.error('Fehler beim Laden der Masse:', error)
        }
    }

    async function saveMeasurements() {
        if (!currentUser.value) return

        isSaving.value = true
        isSaved.value = false
        try {
            const measurementsData = {}
            measurements.value.forEach(m => {
                measurementsData[m.id] = m.value
            })

            const docRef = doc(db, 'userMeasurements', currentUser.value.uid)
            await setDoc(docRef, measurementsData, { merge: true })
            isSaved.value = true
        } catch (error) {
            console.error('Fehler beim Speichern:', error)
        } finally {
            isSaving.value = false
        }
    }

    function applyStandardSize() {
        const chartValues = sizeChart[selectedSize.value]
        if (!chartValues) return

        measurements.value.forEach(m => {
            if (chartValues[m.id] !== undefined) {
                m.value = chartValues[m.id]
            }
        })
    }

    function isOutOfRange(item) {
        if (item.value === '' || item.value === null) return false
        return item.value < item.min || item.value > item.max
    }

    function handleFocus(item) {
        activeMeasurementId.value = item.id
        activeFrames.value = item.frames || ['front']
    }

    function handleBlur(item) {
        activeMeasurementId.value = null
        activeFrames.value = ['front']

        item.showWarning = isOutOfRange(item) && item.value !== item.ignoredValue
    }

    function ignoreWarning(item) {
        item.ignoredValue = item.value
        item.showWarning = false
    }

    const relevantMeasurements = computed(() => {
        if (viewMode.value === 'all') {
            return measurements.value
        }
        return measurements.value.filter(m => m.tags.includes(selectedCloth.value))
    })

    onMounted(() => {
        onAuthStateChanged(auth, async (user) => {
            if (user) {
                currentUser.value = user
                await loadUserMeasurements(user.uid)
            } else {
                currentUser.value = null
            }
            isLoading.value = false
        })
    })

    return {
        currentUser, isLoading, isSaving, isSaved,
        viewModes, viewMode, clothes, selectedCloth, selectedSize,
        activeFrames, activeMeasurementId, relevantMeasurements,
        saveMeasurements, applyStandardSize, handleFocus, handleBlur, ignoreWarning
    }
}
