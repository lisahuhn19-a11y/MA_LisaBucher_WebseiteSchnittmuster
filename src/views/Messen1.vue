<!-- src/views/StartseiteView.vue -->
<script setup>

import {ref, computed, watch} from 'vue'
import { useMessen } from '@/composables/useMessen'

const measurements = ref([
    {id: 'KoeH', label: 'Körperhöhe', value: null, unit: 'cm', tags:['top', 'shirt']},
    {id: 'BrU', label: 'Brustumfang', value: null, unit: 'cm', tags:['top', 'shirt']},
    {id: 'TaU', label: 'Taillenumfang waagerecht', value: null, unit: 'cm', tags: ['rock', 'top', 'hose', 'shirt', 'shorts']},
    {id: 'HueU', label: 'Hüftumfang', value: null, unit: 'cm', tags:['rock', 'top', 'hose', 'shirt', 'shorts']},
    //{id: 'nTaU', label: 'natürlicher Taillenumfang', value: null, unit: 'cm', tags:[]},
    {id: 'vTaA', label: 'vorderer Taillenabstand', value: null, unit: 'cm', tags:['rock']},
    {id: 'sTaA', label: 'seitlicher Taillenabstand', value: null, unit: 'cm', tags:['rock']},
    {id: 'hTaA', label: 'hinterer Taillenabstand', value: null, unit: 'cm', tags: ['rock']},
    //{id: 'vTaH', label: 'vordere Taillenhöhe', value: null, unit:'cm', tags:[]},
    //{id: 'hTaH', label: 'hintere Taillenhöhe', value: null, unit: 'cm', tags:[]},
    {id: 'sTaH', label: 'seitliche Taillenhöhe', value: null, unit: 'cm', tags: ['hose']},
    //{id: 'HaU', label: 'Halsansatzumfang', value: null, unit: 'cm', tags:[]},
    {id: 'gRueL', label: 'Rückenlänge', value: null, unit: 'cm', tags:['top', 'shirt']},
    {id: 'gBrT', label: 'Brusttiefe', value: null, unit: 'cm', tags:['top', 'shirt']},
    {id: 'gVL', label: 'Vorderlänge', value: null, unit: 'cm', tags:['top', 'shirt']},
    {id: 'oRueB', label: 'obere Rückenbreite', value: null, unit: 'cm', tags:[]},
    {id: 'AlT', label: 'Armlochtiefe', value: null, unit: 'cm', tags:['top', 'shirt']},
    {id: 'gRueB', label: 'gemessene Rückenbreite', value: null, unit: 'cm', tags:['top']},
    {id: 'gArD', label: 'Armdurchmesser', value: null, unit: 'cm', tags:['top', 'shirt']},
    {id: 'gBrB', label: 'Brustbreite', value: null, unit: 'cm', tags:['top']},
    {id: 'BrPA', label: 'Brustpunktabstand', value: null, unit: 'cm', tags:['shirt']},
    //{id: 'oBrB', label: 'obere Brustbreite', value: null, unit: 'cm', tags:[]},
    //{id: 'oBrA', label: 'Oberbrustabstand', value: null, unit: 'cm', tags:[]},
    //{id: 'uBrU', label: 'Unterbrustumfang', value: null, unit: 'cm', tags:[]},
    //{id: 'uBrA', label: 'Unterbrustabstand', value: null, unit: 'cm', tags:[]},
    {id: 'SuB', label: 'Schulterbreite', value: null, unit: 'cm', tags:['top', 'shirt']},
    //{id: 'ArL', label: 'Armlänge', value: null, unit: 'cm', tags:[]},
    {id: 'OaU', label: 'Oberarmumfang', value: null, unit: 'cm', tags:['shirt']},
    {id: 'HagU', label: 'Handgelenkumfang', value: null, unit: 'cm', tags:['shirt']},
    //{id: 'HanU', label: 'Handumfang', value: null, unit: 'cm', tags:[]},
    //{id: 'AraU', label: 'Armansatzumfang', value: null, unit: 'cm', tags:[]},
    {id: 'SuWi', label: 'Schulterwinkel', value: null, unit: '°', tags:['top', 'shirt']},
    //{id: 'SuH', label: 'Schulterhöhe', value: null, unit: 'cm', tags:[]},
    {id: 'HueT', label: 'Hüfttiefe', value: null, unit: 'cm', tags:['rock', 'top', 'shirt']},
    {id: 'SiH', label: 'Sitzhöhe', value: null, unit: 'cm', tags:['hose', 'shorts']},
    {id: 'SrH', label: 'Schritthöhe', value: null, unit: 'cm', tags:['hose']},
    {id: 'OsU', label: 'Oberschenkelumfang', value: null, unit: 'cm', tags:['hose']},
    {id: 'KnU', label: 'Knieumfang', value: null, unit: 'cm', tags:['hose']},
    {id: 'uKnU', label: 'Unterknieumfang', value: null, unit: 'cm', tags:['hose']},
    {id: 'WaU', label: 'Wadenumfang', value: null, unit: 'cm', tags:['hose']},
    {id: 'FeU', label: 'Fesselumfang', value: null, unit: 'cm', tags:['hose']},
    {id: 'RiU', label: 'Ristumfang', value: null, unit: 'cm', tags:['hose']}
])

const { currentUser, isLoading, isSaving, isSaved, viewModes, viewMode, clothes, selectedCloth, selectedSize, relevantMeasurements, saveMeasurements, applyStandardSize } = useMessen(measurements)
</script>

<template>
    <h1>Messen 1</h1>

    <div v-if="isLoading">
        <p>Seite ist am Laden...</p>
    </div>

    <div v-else-if="!currentUser">
        <p>Du bist noch nicht angemeldet. Melde dich <RouterLink to="/login">hier</RouterLink> an, um deine Masse später zu speichern!</p>
    </div>

    <div v-else>
        <h2>Wichtiges zum Messen</h2>
        <ul>
            <li>Suche eine Person, die dir beim Messen hilft. Besonders für die Rückenmasse ist es schwierig, sich selbst zu messen.</li>
            <li>Trage eng anliegende Kleidung oder Unterwäsche, damit deine Körperform gut sichtbar ist.</li>
            <li>Benutze ein flexibles Massband.</li>
            <li>Halte ein Geodreieck bereit.</li>
            <li>Halte Klebeband, Schnur oder Kajalstift bereit, um gewisse Punkte am Körper zu markieren.</li>
            <li>Miss dich am besten vor einem Spiegel, damit du gut siehst, wo das Massband liegt.</li>
            <li>Achte beim Vermessen auf eine aufrechte Haltung.</li>
            <li>Achte darauf, dass das Massband deinen Körper berührt, jedoch nicht einschneidet. (nicht schummeln ;-)</li>
        </ul>
        <h2>Vor dem Messen</h2>
        <ul>
            <li>Markiere deine Taille (die schmalste Stelle zwischen unterem Rippenbogen und Beckenkamm), indem du eine Schnur oder Ähnliches herumbindest.</li>
            <li>Markiere den 7. Halswirbel mit einem Stück Klebeband oder Kajalstift. Der 7. 
                Halswirbel ertastest du, indem du den Kopf leicht nach vorne neigst. Der Knochen, der 
                jetzt am stärksten im Nacken hervorsteht, ist dein 7. Halswirbel.</li>
        </ul>

        <div class="controls">
            <div class="form-container">
                <div class="box-container">
                    <div class="form-group mode-selection">
                        <label>Anzeige:</label>
                        <div class="radio-group">
                            <label v-for="mode in viewModes" :key="mode.id" class="radio-label">
                                <input
                                    type="radio"
                                    name="viewMode"
                                    :value="mode.id"
                                    v-model="viewMode"
                                />
                                {{ mode.name }}
                            </label>
                        </div>
                    </div>

                    <div class="form-group" v-if="viewMode === 'specific'">
                        <label for="cloth-selected">Kleidungsstück:</label>
                        <select id="cloth-select" v-model="selectedCloth">
                            <option v-for="item in clothes" :key="item.id" :value="item.id">
                                {{ item.name }}
                            </option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="size-select">Standardgrösse laden:</label>
                        <select id="size-select" v-model="selectedSize" @change="applyStandardSize">
                            <option value="S">Grösse S</option>
                            <option value="M">Grösse M</option>
                            <option value="L">Grösse L</option>
                            <option value="XL">Grösse XL</option>
                        </select>
                    </div>
                </div>
            </div>

            <div class="measurements-container">
                <template v-for="item in relevantMeasurements" :key="item.id">
                    <label :for="item.id" class="measurement-label">{{ item.label }}</label>
                    <div class="input-wrapper">
                        <input 
                            type="number"
                            :id="item.id"
                            v-model.number="item.value"
                        />
                        <span class="unit">{{ item.unit }}</span>
                    </div>
                </template>
            </div>
            <div class="form-group" v-if="currentUser">
                <button @click="saveMeasurements" class="save-btn">
                    {{ isSaving ? 'Wird gespeichert...' : 'Masse speichern' }}
                </button>
            </div>
            <div v-if="isSaved">
                <p>Masse erfolgreich gespeichert!</p>
            </div>
            <div v-else-if="!currentUser" class="login-hint">
                <p><em>Melde dich an, um deine Masse dauerhaft zu speichern.</em></p>
            </div>
        </div>
    </div>
</template>

<style>
    .form-container {
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-width: 400px;
        margin-bottom: 20px;
    }

    .box-container {
        border: #ddd;
        padding: 12px;

    }

    .form-group {
        display: grid;
        grid-template-columns: 180px 1fr;
        align-items: center;
        gap: 16px;
    }

    .radio-group {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    .radio-label {
        display: flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        font-weight: normal;
    }

    .measurements-container {
        display: grid;
        grid-template-columns: 180px 200px;
        gap: 10px 16px;
        align-items: center;
        max-width: 400px;
    }

    .measurement-label {
        text-align: left;
    }

    .input-wrapper {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .input-wrapper input {
        width: 100px;
    }

    .divider {
        margin: 20px 0;
        border: 0;
        border-top: 1px solid #ddd;
        max-width: 400px;
    }
</style>