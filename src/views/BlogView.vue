<script setup>

import {ref, onMounted} from 'vue'
import {db} from '@/firebase'
import {collection, query, orderBy, getDocs} from 'firebase/firestore'

const posts = ref ([])
const isLoading = ref(true)
const errorMessage = ref('')

const loadPosts = async () => {
  try {
    const q = query(collection(db, 'posts'), orderBy('datum', 'desc'))

    const snapshot = await getDocs(q)

    posts.value = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error('Fehler beim Laden der Beiträge:', error)
    errorMessage.value = 'Die Beiträge konnten nicht geladen werden.'
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadPosts()
})

const formatDate = (timestamp) => {
  if (!timestamp) return ''
  return timestamp.toDate().toLocaleDateString('de-CH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}
</script>


<template>
  <div class="blog">
    <h1>Blog</h1>
    <h2>Hier findest du Beiträge zu meinen kreativen Projekten.</h2>
    <p v-if="isLoading">Beiträge werden geladen...</p>

    <p v-else-if="errorMessage">{{ errorMessage }}</p>

    <p v-else-if="posts.length === 0">Noch keine Beiträge vorhanden.</p>

    <div v-else class="post-list">
      <article v-for="post in posts" :key="post.id" class="post">
        <h2 v-if="post.titel" class="post-title">{{ post.titel }}</h2>
        <img :src="post.bildUrl" alt="Foto zum Blog-Beitrag" class="post-image" />

        <p class="post-date">{{ formatDate(post.datum) }}</p>
        <p class="post-text">{{ post.text }}</p>
      </article>
    </div>
  </div>
</template>


<style scoped>
.blog {
  max-width: 700px;     
  margin: 0 auto;     
  padding: 1rem;
}

.post-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;           
}

.post {
  background-color: white;
  border-radius: 12px;
  padding: 1.5rem;
}

.post-title {
  margin: 0 0 1rem;
}

.post-image {
  width: 100%;          
  height: auto;         
  border-radius: 8px;
}

.post-date {
  color: #777;
  font-size: 0.9rem;
  margin: 0.75rem 0 0.25rem;
}

.post-text {
  white-space: pre-line; 
  line-height: 1.6;
}
</style>
