<script setup>
import { ref, computed, onMounted } from 'vue'
import { onAuthStateChanged, signOut, sendEmailVerification, deleteUser, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth'
import { useRouter } from 'vue-router'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { collection, addDoc, serverTimestamp, doc, deleteDoc } from 'firebase/firestore'
import { auth, db, storage } from '@/firebase'

const router = useRouter()
const currentUser = ref(null)
const isLoading = ref(true)
const isEmailVerified = ref(false)
const isSendingEmail = ref(false)
const emailMessage = ref('')

const deletePassword = ref('')
const isDeleting = ref(false)
const deleteMessage = ref('')

const ADMIN_UID = 'jvcxLsj5KfcSROOPYWltdubyusa2'
const istAdmin = ref(false)

const postTitle = ref('')
const postText = ref('')
const postDate = ref('')

const postFile = ref(null)
const fileInput = ref(null)
const isSaving = ref(false)
const postMessage = ref('')

const firstName = computed(() => {
  if (!currentUser.value || !currentUser.value.displayName) return ''
  return currentUser.value.displayName.split(' ')[0]
})

const deleteAccount = async () => {
  if (!deletePassword.value) {
    deleteMessage.value = 'Bitte gib dein Passwort ein.'
    return
  }
  if (!confirm('Willst du dein Konto und alle gespeicherten Masse wirklich löschen?')) return

  isDeleting.value=true
  deleteMessage.value = ''

  try {
    const user = auth.currentUser
    const credential = EmailAuthProvider.credential(user.email, deletePassword.value)
    await reauthenticateWithCredential(user, credential)
    await deleteDoc(doc(db, 'userMeasurements', user.uid))
    await deleteUser(user)
    router.push('/')
  } catch (error) {
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
      deleteMessage.value = 'Das Passwort ist falsch.'
    } else if (error.code === 'auth/too-many-requests') {
      deleteMessage.value = 'Zu viele Versuche. Bitte warte ein paar Minuten.'
    } else {
      deleteMessage.value = 'Fehler beim Löschen des Kontos.'
      console.error('Fehler beim Löschen des Kontos:', error)
    }
  } finally {
    isDeleting.value = false
  }
}


onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      // Neu laden, damit eine inzwischen bestätigte E-Mail erkannt wird
      await user.reload()
      isEmailVerified.value = user.emailVerified
    }
    currentUser.value = user
    istAdmin.value = user?.uid === ADMIN_UID
    isLoading.value = false
  })
})

const onFileChange = (event) => {
  postFile.value = event.target.files[0]
}

const createPost = async () => {
  if (!postTitle.value || !postText.value || !postDate.value || !postFile.value) {
    postMessage.value = 'Bitte Titel, Text, Datum und Foto ausfüllen.'
    return
  }

  isSaving.value = true
  postMessage.value = ''

  try {
    const fileName = Date.now() + '_' + postFile.value.name
    const imageRef = storageRef(storage, 'posts/' + fileName)
    await uploadBytes(imageRef, postFile.value)
    const imageUrl = await getDownloadURL(imageRef)
    await addDoc(collection(db, 'posts'), {
      titel: postTitle.value,
      text: postText.value,
      datum: new Date(postDate.value),   
      bildUrl: imageUrl,                
      bildPfad: 'posts/' + fileName,  
      erstelltAm: serverTimestamp() 
    })
    postText.value = ''
    postDate.value = ''
    postFile.value = ''
    if (fileInput.value) fileInput.value.value = ''
    postMessage.value = 'Beitrag wurde veröffentlicht!'
  } catch (error) {
    console.error('Fehler beim Veröffentlichen: ', error)
    postMessage.value = 'Fehler beim Veröffentlichen. Schau in die Konsole (F12).'
  } finally {
    isSaving.value = false
  }
}

const resendVerificationEmail = async () => {
  // Verhindert mehrfaches Klicken, solange die E-Mail gesendet wird
  if (isSendingEmail.value) return

  isSendingEmail.value = true
  emailMessage.value = ''
  try {
    auth.languageCode = 'de'
    await sendEmailVerification(auth.currentUser)
    emailMessage.value = 'Bestätigungs-E-Mail wurde gesendet. Schau auch im Spam-Ordner nach.'
  } catch (error) {
    if (error.code === 'auth/too-many-requests') {
      emailMessage.value = 'Zu viele Versuche. Bitte warte ein paar Minuten und versuche es dann nochmals.'
    } else {
      emailMessage.value = 'Fehler beim Senden der E-Mail.'
      console.error('Fehler beim Senden der Bestätigungs-E-Mail:', error)
    }
  } finally {
    isSendingEmail.value = false
  }
}

const checkVerification = async () => {
  await auth.currentUser.reload()
  isEmailVerified.value = auth.currentUser.emailVerified
  if (!isEmailVerified.value) {
    emailMessage.value = 'Deine E-Mail ist noch nicht bestätigt. Klicke zuerst auf den Link in der E-Mail.'
  }
}

const logout = async () => {
  try {
    await signOut(auth)
    router.push('/login')
  } catch (error) {
    console.error('Fehler beim Abmelden:', error)
  }
}
</script>

<template>
  <div v-if="isLoading">
    <p>Seite ist am Laden...</p>
  </div>

  <div v-else-if="!currentUser">
    <p>Du bist noch nicht angemeldet. Klicke <RouterLink to="/login">hier</RouterLink> um dich anzumelden.</p>
  </div>

  <div v-else>
    <div>
      <h1>Willkommen {{ firstName }}</h1>

      <div v-if="!isEmailVerified" class="verify-hint">
        <p><strong>Deine E-Mail-Adresse ist noch nicht bestätigt.</strong></p>
        <p>Wir haben dir eine E-Mail an {{ currentUser.email }} geschickt. Klicke auf den Link darin, um dein Konto zu bestätigen.</p>
        <div class="verify-buttons">
          <button @click="resendVerificationEmail" :disabled="isSendingEmail">
            {{ isSendingEmail ? 'Wird gesendet...' : 'E-Mail nochmals senden' }}
          </button>
          <button @click="checkVerification">Ich habe bestätigt</button>
        </div>
        <p v-if="emailMessage">{{ emailMessage }}</p>
      </div>

      <h2>Dein Konto</h2>
      <p>Hier findest du alle deine Masse</p>
      <button @click="logout">Ausloggen</button>
    </div>

    <div>
      <h2>Konto löschen</h2>
      <p>Dein Konto und alle gespeicherten Masse werden endgültig gelöscht.</p>
      <label for="delete-password">Passwort zur Bestätigung</label> <br>
      <input id="delete-password" type="password" v-model="deletePassword" />
      <br>
      <button @click="deleteAccount" :disabled="isDeleting">
        {{ isDeleting ? 'Wird gelöscht...' : 'Konto löschen' }}
      </button>
      <p v-if="deleteMessage">{{ deleteMessage }}</p>
    </div>
  

  <div v-if="istAdmin">
    <h2>Neuer Blog-Beitrag</h2>

    <label for="post-title">Titel</label> <br>
    <input id="post-title" type="text" v-model="postTitle" />
    <br>

    <label for="post-date">Datum</label> <br>
    <input id="post-date" type="date" v-model="postDate" />
    <br>
    
    <label for="post-text">Text</label> <br>
    <textarea
      id="post-text"
      v-model="postText"
      rows="5"
      placeholder="Was ist dein neustes Projekt?"
    ></textarea>
    <br>

    <label for="post-file">Foto</label> <br>
    <input
      id="post-file"
      type="file"
      accept="image/*"
      ref="fileInput"
      @change="onFileChange"
    />
    <br>

    <button @click="createPost" :disabled="isSaving">
      {{ isSaving ? 'Wird veröffentlicht...' : 'Veröffentlichen' }}
    </button>

    <p v-if="postMessage">{{ postMessage }}</p>

  </div>

  </div>


</template>
<style scoped>
.verify-hint {
  background-color: #fff8d6;
  border-left: 4px solid #ffda24;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.verify-buttons {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 0.5rem;
}

.verify-buttons button {
  width: auto;
  padding: 0 1rem;
}
</style>
