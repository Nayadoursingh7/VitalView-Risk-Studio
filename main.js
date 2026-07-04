
/* =========================================================
   utils.js
   ========================================================= */

/*=========================================================
    Utility functions for Community Health Dashboard
=========================================================*/
function formatNumber(value) {
    return Number(value).toLocaleString();
}

function round(value, digits = 1) {
    return Number(value).toFixed(digits);
}

function average(values) {
    const valid = values.filter(v => typeof v === 'number' && !isNaN(v));
    return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : 0;
}

function percentage(part, total) {
    return total ? ((part / total) * 100).toFixed(1) : '0.0';
}

function generatePatientID(id) {
    return `P${String(id).padStart(5, '0')}`;
}

function parseAge(days) {
    const years = Math.round(Number(days) / 365);
    return Number.isFinite(years) && years > 0 ? years : 1;
}

function getAgeGroup(age) {
    if (age <= 18) return '0-18';
    if (age <= 30) return '19-30';
    if (age <= 45) return '31-45';
    if (age <= 60) return '46-60';
    return '61+';
}

function getGender(value) {
    if (Number(value) === 1) return 'Female';
    if (Number(value) === 2) return 'Male';
    return 'Unknown';
}

function calculateBMI(weight, height) {
    const h = Number(height) / 100;
    return h > 0 ? Number((Number(weight) / (h * h)).toFixed(1)) : 0;
}

function getBMICategory(bmi) {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
}

function getBloodPressureCategory(sys, dia) {
    sys = Number(sys);
    dia = Number(dia);
    if (sys < 90 || dia < 60) return 'Low';
    if (sys < 120 && dia < 80) return 'Normal';
    if (sys < 130 && dia < 80) return 'Elevated';
    if ((sys >= 130 && sys < 140) || (dia >= 80 && dia < 90)) return 'Stage 1';
    return 'Stage 2';
}

function getCholesterolCategory(value) {
    switch (Number(value)) {
        case 1:
            return 'Normal';
        case 2:
            return 'Above Normal';
        case 3:
            return 'High';
        default:
            return 'Unknown';
    }
}

function getGlucoseCategory(value) {
    switch (Number(value)) {
        case 1:
            return 'Normal';
        case 2:
            return 'Above Normal';
        case 3:
            return 'High';
        default:
            return 'Unknown';
    }
}

function getSmokingStatus(value) {
    return Number(value) === 1 ? 'Smoker' : 'Non-Smoker';
}

function getAlcoholStatus(value) {
    return Number(value) === 1 ? 'Yes' : 'No';
}

function getActivityStatus(value) {
    return Number(value) === 1 ? 'Active' : 'Inactive';
}

function getCardioStatus(value) {
    return Number(value) === 1 ? 'Disease' : 'Healthy';
}

function getRiskLevel(patient) {
    let score = 0;
    if (patient.cardio === 1) score += 5;
    if (patient.ap_hi >= 140) score += 2;
    if (patient.ap_lo >= 90) score += 2;
    if (patient.gluc === 3) score += 2;
    if (patient.cholesterol === 3) score += 2;
    if (patient.smoke === 1) score += 1;
    if (patient.alco === 1) score += 1;
    if (patient.active === 0) score += 1;
    if (patient.bmi >= 30) score += 2;
    if (score <= 3) return 'Low';
    if (score <= 6) return 'Moderate';
    if (score <= 10) return 'High';
    return 'Critical';
}

function calculateHealthScore(data) {
    if (!Array.isArray(data) || !data.length) return 0;

    const total = data.length;
    const highBP = data.filter(patient => patient.bpCategory === 'Stage 2').length;
    const highGlucose = data.filter(patient => patient.glucoseCategory === 'High').length;
    const highCholesterol = data.filter(patient => patient.cholesterolCategory === 'High').length;
    const smokers = data.filter(patient => patient.smoke === 1).length;
    const inactive = data.filter(patient => patient.active === 0).length;
    const obese = data.filter(patient => patient.bmi >= 30).length;
    const heartDisease = data.filter(patient => patient.cardio === 1).length;
    const criticalRisk = data.filter(patient => patient.risk === 'Critical').length;

    const penalty =
        percentage(highBP, total) * 0.18 +
        percentage(highGlucose, total) * 0.14 +
        percentage(highCholesterol, total) * 0.12 +
        percentage(smokers, total) * 0.1 +
        percentage(inactive, total) * 0.08 +
        percentage(obese, total) * 0.12 +
        percentage(heartDisease, total) * 0.18 +
        percentage(criticalRisk, total) * 0.08;

    return Math.max(0, Math.min(100, Math.round(100 - penalty)));
}
window.utils = {
    formatNumber,
    round,
    average,
    percentage,
    generatePatientID,
    parseAge,
    getAgeGroup,
    getGender,
    calculateBMI,
    getBMICategory,
    getBloodPressureCategory,
    getCholesterolCategory,
    getGlucoseCategory,
    getSmokingStatus,
    getAlcoholStatus,
    getActivityStatus,
    getCardioStatus,
    getRiskLevel,
    calculateHealthScore,
};


/* =========================================================
   data.js
   ========================================================= */

const DEFAULT_DATASET_PATH = 'data/cardio_train.csv';
const DB_NAME = 'VitalViewRiskStudioDB';
const DB_VERSION = 1;
const PATIENT_STORE = 'patients';
const META_STORE = 'metadata';

const samplePatients = [
    { id: 1, age: 21915, gender: 2, height: 170, weight: 82, ap_hi: 140, ap_lo: 90, cholesterol: 3, gluc: 3, smoke: 1, alco: 0, active: 0, cardio: 1 },
    { id: 2, age: 23376, gender: 1, height: 162, weight: 66, ap_hi: 120, ap_lo: 80, cholesterol: 2, gluc: 2, smoke: 0, alco: 0, active: 1, cardio: 0 },
    { id: 3, age: 24500, gender: 2, height: 174, weight: 88, ap_hi: 150, ap_lo: 95, cholesterol: 3, gluc: 3, smoke: 1, alco: 1, active: 0, cardio: 1 },
    { id: 4, age: 20500, gender: 1, height: 158, weight: 58, ap_hi: 115, ap_lo: 75, cholesterol: 1, gluc: 1, smoke: 0, alco: 0, active: 1, cardio: 0 },
    { id: 5, age: 26000, gender: 2, height: 178, weight: 96, ap_hi: 135, ap_lo: 85, cholesterol: 2, gluc: 2, smoke: 1, alco: 0, active: 0, cardio: 1 },
    { id: 6, age: 22800, gender: 1, height: 160, weight: 70, ap_hi: 118, ap_lo: 78, cholesterol: 2, gluc: 1, smoke: 0, alco: 1, active: 1, cardio: 0 },
    { id: 7, age: 27000, gender: 2, height: 176, weight: 90, ap_hi: 145, ap_lo: 92, cholesterol: 3, gluc: 3, smoke: 1, alco: 1, active: 0, cardio: 1 },
    { id: 8, age: 21200, gender: 1, height: 168, weight: 62, ap_hi: 110, ap_lo: 70, cholesterol: 1, gluc: 1, smoke: 0, alco: 0, active: 1, cardio: 0 },
    { id: 9, age: 25500, gender: 2, height: 180, weight: 94, ap_hi: 138, ap_lo: 88, cholesterol: 2, gluc: 2, smoke: 1, alco: 0, active: 0, cardio: 1 },
    { id: 10, age: 22100, gender: 1, height: 170, weight: 74, ap_hi: 122, ap_lo: 80, cholesterol: 2, gluc: 1, smoke: 0, alco: 1, active: 1, cardio: 0 },
];

let allPatients = [];
let filteredPatients = [];
let filtersApplied = false;
let datasetMeta = {
    sourceName: DEFAULT_DATASET_PATH,
    sourceType: 'csv',
    databaseStatus: 'Waiting for sync',
    recordCount: 0,
    loadedAt: null,
};

function getField(row, names) {
    for (const name of names) {
        if (Object.prototype.hasOwnProperty.call(row, name) && row[name] !== null && row[name] !== '') {
            return row[name];
        }
    }
    return undefined;
}

function hasDatasetColumns(row) {
    if (!row || typeof row !== 'object') return false;
    return ['age', 'gender', 'height', 'weight', 'ap_hi', 'ap_lo', 'cholesterol', 'gluc', 'smoke', 'alco', 'active', 'cardio']
        .every(column => Object.prototype.hasOwnProperty.call(row, column));
}

function normalizePatient(row, index = 0) {
    const id = Number(getField(row, ['id', 'ID']));
    const safeId = Number.isFinite(id) ? id : index + 1;
    const age = utils.parseAge(getField(row, ['age', 'Age', 'days']));
    const height = Number(getField(row, ['height', 'Height', 'h'])) || 0;
    const weight = Number(getField(row, ['weight', 'Weight', 'w'])) || 0;
    const ap_hi = Number(getField(row, ['ap_hi', 'Systolic'])) || 0;
    const ap_lo = Number(getField(row, ['ap_lo', 'Diastolic'])) || 0;
    const cholesterol = Number(getField(row, ['cholesterol', 'Cholesterol'])) || 1;
    const gluc = Number(getField(row, ['gluc', 'Gluc', 'Glucose'])) || 1;
    const smoke = Number(getField(row, ['smoke', 'Smoke'])) || 0;
    const alco = Number(getField(row, ['alco', 'Alco'])) || 0;
    const active = Number(getField(row, ['active', 'Active'])) || 0;
    const cardio = Number(getField(row, ['cardio', 'Cardio'])) || 0;
    const bmi = utils.calculateBMI(weight, height);

    return {
        id: safeId,
        patientId: utils.generatePatientID(safeId),
        age,
        ageGroup: utils.getAgeGroup(age),
        gender: utils.getGender(getField(row, ['gender', 'Gender'])),
        height,
        weight,
        bmi,
        bmiCategory: utils.getBMICategory(bmi),
        ap_hi,
        ap_lo,
        bpCategory: utils.getBloodPressureCategory(ap_hi, ap_lo),
        cholesterol,
        cholesterolCategory: utils.getCholesterolCategory(cholesterol),
        gluc,
        glucoseCategory: utils.getGlucoseCategory(gluc),
        smoke,
        smokingStatus: utils.getSmokingStatus(smoke),
        alco,
        alcoholStatus: utils.getAlcoholStatus(alco),
        active,
        activityStatus: utils.getActivityStatus(active),
        cardio,
        cardioStatus: utils.getCardioStatus(cardio),
        risk: 'Low',
    };
}

function parseCsv(text) {
    const result = Papa.parse(text, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        transformHeader: header => String(header).trim(),
    });
    return Array.isArray(result.data) ? result.data.filter(row => row && Object.keys(row).length) : [];
}

function openDatabase() {
    return new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) {
            reject(new Error('IndexedDB is not available in this browser'));
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = event => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(PATIENT_STORE)) {
                db.createObjectStore(PATIENT_STORE, { keyPath: 'patientId' });
            }
            if (!db.objectStoreNames.contains(META_STORE)) {
                db.createObjectStore(META_STORE, { keyPath: 'key' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function transactionDone(transaction) {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = resolve;
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error || new Error('Database transaction aborted'));
    });
}

async function savePatientsToDatabase(patients, meta) {
    const db = await openDatabase();
    const transaction = db.transaction([PATIENT_STORE, META_STORE], 'readwrite');
    const patientStore = transaction.objectStore(PATIENT_STORE);
    const metaStore = transaction.objectStore(META_STORE);
    patientStore.clear();
    patients.forEach(patient => patientStore.put(patient));
    metaStore.put({
        key: 'currentDataset',
        ...meta,
        recordCount: patients.length,
        syncedAt: new Date().toISOString(),
    });
    await transactionDone(transaction);
    db.close();
}

async function loadPatientsFromDatabase() {
    const db = await openDatabase();
    const transaction = db.transaction([PATIENT_STORE, META_STORE], 'readonly');
    const patientRequest = transaction.objectStore(PATIENT_STORE).getAll();
    const metaRequest = transaction.objectStore(META_STORE).get('currentDataset');
    await transactionDone(transaction);
    db.close();
    return {
        patients: patientRequest.result || [],
        meta: metaRequest.result || null,
    };
}

function publishDataLoaded() {
    const event = new CustomEvent('dataLoaded', { detail: getMeta() });
    window.dispatchEvent(event);
}

async function processPatients(rows, options = {}) {
    const sourceName = options.sourceName || DEFAULT_DATASET_PATH;
    const sourceType = options.sourceType || 'csv';
    const persist = options.persist !== false;

    allPatients = rows.map((row, index) => normalizePatient(row, index));
    allPatients.forEach(patient => {
        patient.risk = utils.getRiskLevel(patient);
    });
    filteredPatients = [...allPatients];
    filtersApplied = false;

    datasetMeta = {
        sourceName,
        sourceType,
        databaseStatus: persist ? 'Syncing...' : 'Using saved browser data',
        recordCount: allPatients.length,
        loadedAt: new Date().toISOString(),
    };

    if (persist) {
        try {
            await savePatientsToDatabase(allPatients, datasetMeta);
            datasetMeta.databaseStatus = `Synced ${allPatients.length.toLocaleString()} records`;
        } catch (error) {
            console.warn('Database sync failed:', error);
            datasetMeta.databaseStatus = 'Database sync failed';
        }
    }

    publishDataLoaded();
}

async function loadSavedOrSampleData(reason) {
    try {
        const saved = await loadPatientsFromDatabase();
        if (saved.patients.length) {
            allPatients = saved.patients;
            filteredPatients = [...allPatients];
            filtersApplied = false;
            datasetMeta = {
                sourceName: saved.meta?.sourceName || 'Browser database',
                sourceType: 'indexeddb',
                databaseStatus: `Loaded ${saved.patients.length.toLocaleString()} saved records`,
                recordCount: saved.patients.length,
                loadedAt: saved.meta?.syncedAt || new Date().toISOString(),
            };
            publishDataLoaded();
            return;
        }
    } catch (error) {
        console.warn('Database fallback failed:', error);
    }

    await processPatients(samplePatients, {
        sourceName: `Sample data (${reason})`,
        sourceType: 'sample',
        persist: false,
    });
}

async function loadDataset(source) {
    const path = source || DEFAULT_DATASET_PATH;
    datasetMeta = {
        sourceName: path,
        sourceType: 'csv',
        databaseStatus: 'Loading CSV...',
        recordCount: 0,
        loadedAt: null,
    };

    try {
        const response = await fetch(path, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Could not fetch ${path}`);
        const text = await response.text();
        const rows = parseCsv(text);
        if (!rows.length || !hasDatasetColumns(rows[0])) {
            throw new Error(`${path} is empty or is not a cardio_train CSV`);
        }
        await processPatients(rows, { sourceName: path, sourceType: 'csv', persist: true });
    } catch (error) {
        console.warn('CSV load failed:', error);
        await loadSavedOrSampleData(error.message || 'CSV unavailable');
    }
}

function loadFileDataset(file) {
    if (!file) return;
    Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        transformHeader: header => String(header).trim(),
        async complete(result) {
            const rows = Array.isArray(result.data) ? result.data.filter(Boolean) : [];
            if (rows.length && hasDatasetColumns(rows[0])) {
                await processPatients(rows, { sourceName: file.name, sourceType: 'upload', persist: true });
                if (window.app && typeof window.app.showToast === 'function') window.app.showToast('CSV file loaded and saved to database');
            } else if (window.app && typeof window.app.showToast === 'function') {
                window.app.showToast('Uploaded file is empty or invalid');
            }
        },
        error() {
            if (window.app && typeof window.app.showToast === 'function') window.app.showToast('Could not read uploaded CSV');
        }
    });
}

function getData() {
    return filtersApplied ? filteredPatients : allPatients;
}

function getAllData() {
    return allPatients;
}

function getMeta() {
    return { ...datasetMeta };
}

function applyFilters() {
    const age = document.getElementById('ageFilter').value;
    const gender = document.getElementById('genderFilter').value;
    const bp = document.getElementById('bpFilter').value;
    const bmi = document.getElementById('bmiFilter').value;
    const glucose = document.getElementById('glucoseFilter').value;
    const cholesterol = document.getElementById('cholesterolFilter').value;
    const smoking = document.getElementById('smokingFilter').value;
    const alcohol = document.getElementById('alcoholFilter').value;
    const activity = document.getElementById('activityFilter').value;
    const risk = document.getElementById('riskFilter').value;

    const activeFilters = [age, gender, bp, bmi, glucose, cholesterol, smoking, alcohol, activity, risk]
        .some(value => value !== 'all');

    filtersApplied = activeFilters;

    filteredPatients = allPatients.filter(patient => {
        let ok = true;
        if (age !== 'all') ok = ok && patient.ageGroup === age;
        if (gender !== 'all') ok = ok && patient.gender === gender;
        if (bp !== 'all') ok = ok && patient.bpCategory === bp;
        if (bmi !== 'all') ok = ok && patient.bmiCategory === bmi;
        if (glucose !== 'all') ok = ok && patient.glucoseCategory === glucose;
        if (cholesterol !== 'all') ok = ok && patient.cholesterolCategory === cholesterol;
        if (smoking !== 'all') ok = ok && patient.smokingStatus === smoking;
        if (alcohol !== 'all') ok = ok && patient.alcoholStatus === alcohol;
        if (activity !== 'all') ok = ok && patient.activityStatus === activity;
        if (risk !== 'all') ok = ok && patient.risk === risk;
        return ok;
    });

    if (!activeFilters) {
        filteredPatients = [...allPatients];
    }
}

function resetFilters() {
    document.querySelectorAll('.filter-section select').forEach(select => select.value = 'all');
    filtersApplied = false;
    filteredPatients = [...allPatients];
}

window.dataManager = {
    loadDataset,
    loadFileDataset,
    getData,
    getAllData,
    getMeta,
    applyFilters,
    resetFilters,
};


/* =========================================================
   charts.js
   ========================================================= */

const chartInstances = {};

function buildCounts(data, property) {
    return data.reduce((counts, item) => {
        const key = item[property] || 'Unknown';
        counts[key] = (counts[key] || 0) + 1;
        return counts;
    }, {});
}

function createChart(canvasId, config) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx || typeof Chart === 'undefined') return null;
    const darkMode = document.body.classList.contains('dark');
    Chart.defaults.color = darkMode ? '#cbd5e1' : '#64748b';
    Chart.defaults.borderColor = darkMode ? '#334155' : '#e2e8f0';
    if (chartInstances[canvasId]) chartInstances[canvasId].destroy();
    chartInstances[canvasId] = new Chart(ctx, config);
    return chartInstances[canvasId];
}

function drawCharts(data) {
    const ageCounts = buildCounts(data, 'ageGroup');
    createChart('ageChart', {
        type: 'bar',
        data: {
            labels: Object.keys(ageCounts),
            datasets: [{
                label: 'Patients',
                data: Object.values(ageCounts),
                backgroundColor: '#2f7cf6',
                borderRadius: 12,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            plugins: {legend: {display: false}},
            scales: {y: {beginAtZero: true}}
        }
    });

    const genderCounts = buildCounts(data, 'gender');
    createChart('genderChart', {
        type: 'doughnut',
        data: {
            labels: Object.keys(genderCounts),
            datasets: [{
                data: Object.values(genderCounts),
                backgroundColor: ['#2f7cf6', '#1fbf8f', '#f4a62a']
            }]
        },
        options: {responsive: true}
    });

    const bpCounts = buildCounts(data, 'bpCategory');
    createChart('bpChart', {
        type: 'bar',
        data: {
            labels: Object.keys(bpCounts),
            datasets: [{
                label: 'Patients',
                data: Object.values(bpCounts),
                backgroundColor: '#1fbf8f',
                borderRadius: 12,
                borderSkipped: false,
            }]
        },
        options: {responsive: true, plugins: {legend: {display: false}}, scales: {y: {beginAtZero: true}}}
    });

    const bmiCounts = buildCounts(data, 'bmiCategory');
    createChart('bmiChart', {
        type: 'pie',
        data: {
            labels: Object.keys(bmiCounts),
            datasets: [{data: Object.values(bmiCounts), backgroundColor: ['#2f7cf6', '#1fbf8f', '#f4a62a', '#ef4444']}]
        },
        options: {responsive: true}
    });

    const glucoseCounts = buildCounts(data, 'glucoseCategory');
    createChart('glucoseChart', {
        type: 'doughnut',
        data: {labels: Object.keys(glucoseCounts), datasets: [{data: Object.values(glucoseCounts), backgroundColor: ['#2f7cf6', '#f4a62a', '#ef4444']} ]},
        options: {responsive: true}
    });

    const cholesterolCounts = buildCounts(data, 'cholesterolCategory');
    createChart('cholesterolChart', {
        type: 'doughnut',
        data: {labels: Object.keys(cholesterolCounts), datasets: [{data: Object.values(cholesterolCounts), backgroundColor: ['#2f7cf6', '#1fbf8f', '#ef4444']} ]},
        options: {responsive: true}
    });

    const riskCounts = buildCounts(data, 'risk');
    createChart('riskChart', {
        type: 'bar',
        data: {
            labels: Object.keys(riskCounts),
            datasets: [{label: 'Patients', data: Object.values(riskCounts), backgroundColor: ['#16a34a', '#f59e0b', '#ef4444', '#a21caf'], borderRadius: 12, borderSkipped: false}]
        },
        options: {responsive: true, plugins: {legend: {display: false}}, scales: {y: {beginAtZero: true}}}
    });
}

function refreshCharts(data) {
    drawCharts(data);
}

window.chartManager = {drawCharts, refreshCharts};


/* =========================================================
   app.js
   ========================================================= */

window.app = {
    currentChartFocus: 'Overall',
    theme: 'light',
    initialize() {
        this.cacheElements();
        this.loadTheme();
        this.bindEvents();
        window.addEventListener('dataLoaded', () => {
            window.app.initializeDashboard();
        });
        this.showLoader();
        this.loadData();
    },
    cacheElements() {
        this.loader = document.getElementById('loader');
        this.loaderProgress = document.getElementById('loaderProgress');
        this.loaderPercent = document.getElementById('loaderPercent');
        this.healthStatus = document.getElementById('healthStatus');
        this.healthScore = document.getElementById('healthScore');
        this.healthCircle = document.getElementById('healthCircle');
        this.resultSummary = document.getElementById('resultSummary');
        this.patientDetails = document.getElementById('patientDetails');
        this.toast = document.getElementById('toast');
        this.searchBox = document.getElementById('searchBox');
        this.searchBtn = document.getElementById('searchBtn');
        this.csvUpload = document.getElementById('csvUpload');
        this.themeBtn = document.getElementById('themeBtn');
        this.exportCSVBtn = document.getElementById('exportCSV');
        this.exportPDFBtn = document.getElementById('exportPDF');
        this.printBtn = document.getElementById('printBtn');
        this.reloadDataBtn = document.getElementById('reloadDataBtn');
        this.dataSource = document.getElementById('dataSource');
        this.databaseStatus = document.getElementById('databaseStatus');
        this.filters = Array.from(document.querySelectorAll('.filter-section select'));
        this.resetFiltersBtn = document.getElementById('resetFiltersBtn');
    },
    bindEvents() {
        document.querySelectorAll('.sidebar nav a').forEach(link => {
            link.addEventListener('click', () => {
                document.querySelectorAll('.sidebar nav a').forEach(item => item.classList.remove('active'));
                link.classList.add('active');
            });
        });
        this.searchBtn.addEventListener('click', () => this.searchPatient());
        this.searchBox.addEventListener('keyup', event => { if (event.key === 'Enter') this.searchPatient(); });
        this.csvUpload.addEventListener('change', event => {
            const file = event.target.files[0];
            if (file) dataManager.loadFileDataset(file);
        });
        this.themeBtn.addEventListener('click', () => this.toggleTheme());
        this.exportCSVBtn.addEventListener('click', () => this.exportCSV());
        this.exportPDFBtn.addEventListener('click', () => this.exportPDF());
        this.printBtn.addEventListener('click', () => window.print());
        this.reloadDataBtn.addEventListener('click', () => {
            this.showLoader();
            dataManager.loadDataset();
            this.showToast('Reloading cardio_train.csv');
        });
        this.resetFiltersBtn.addEventListener('click', () => {
            dataManager.resetFilters();
            this.refreshDashboard();
            this.showToast('Filters reset');
        });
        this.filters.forEach(select => select.addEventListener('change', () => {
            dataManager.applyFilters();
            this.refreshDashboard();
        }));
    },
    loadData() {
        dataManager.loadDataset();
        this.animateLoader();
    },
    initializeDashboard() {
        this.hideLoader();
        this.updateStats();
        this.updateSummary();
        this.updateTrendCards();
        this.updateSpotlight();
        this.updateInsights();
        this.updateTopFindings();
        this.updateRecommendations();
        this.updateDataStatus();
        if (typeof Chart === 'undefined') {
            this.showToast('Charts are unavailable. Check your internet connection.');
        } else {
            chartManager.drawCharts(dataManager.getData());
        }
        this.updateDateTime();
    },
    refreshDashboard() {
        const data = dataManager.getData();
        this.updateStats();
        this.updateSummary();
        this.updateTrendCards();
        this.updateSpotlight();
        this.updateInsights();
        this.updateTopFindings();
        this.updateRecommendations();
        this.updateDataStatus();
        if (typeof Chart !== 'undefined') chartManager.refreshCharts(data);
    },
    showLoader() {
        this.loader.style.display = 'flex';
    },
    hideLoader() {
        this.loader.style.display = 'none';
    },
    animateLoader() {
        let progress = 0;
        const interval = setInterval(() => {
            progress += 3;
            if (progress >= 100) progress = 100;
            this.loaderProgress.style.width = `${progress}%`;
            this.loaderPercent.textContent = `${progress}%`;
            if (progress === 100) clearInterval(interval);
        }, 25);
    },
    updateStats() {
        const data = dataManager.getData();
        this.setText('patients', data.length);
        this.setText('highBP', data.filter(p => p.bpCategory === 'Stage 2').length);
        this.setText('highGlucose', data.filter(p => p.glucoseCategory === 'High').length);
        this.setText('highCholesterol', data.filter(p => p.cholesterolCategory === 'High').length);
        this.setText('smokers', data.filter(p => p.smoke === 1).length);
        this.setText('alcohol', data.filter(p => p.alco === 1).length);
        this.setText('active', data.filter(p => p.active === 1).length);
        this.setText('cardio', data.filter(p => p.cardio === 1).length);
        this.setText('critical', data.filter(p => p.risk === 'Critical').length);
        this.setText('averageBMI', utils.average(data.map(p => p.bmi)).toFixed(1));
        const avgSys = Math.round(utils.average(data.map(p => p.ap_hi)));
        const avgDia = Math.round(utils.average(data.map(p => p.ap_lo)));
        this.setText('averageBP', `${avgSys}/${avgDia}`);
        this.setText('averageAge', utils.average(data.map(p => p.age)).toFixed(1));
        this.updateHealthScore(data);
    },
    updateHealthScore(data) {
        const score = utils.calculateHealthScore(data);
        this.healthScore.textContent = score;
        let status = 'Poor';
        if (score >= 80) status = 'Excellent';
        else if (score >= 60) status = 'Good';
        else if (score >= 40) status = 'Average';
        this.healthStatus.textContent = status;
        const circumference = 2 * Math.PI * 90;
        this.healthCircle.style.strokeDasharray = circumference;
        this.healthCircle.style.strokeDashoffset = circumference - (score / 100) * circumference;
    },
    updateSummary() {
        const data = dataManager.getData();
        this.setText('patients2', data.length);
        this.setText('averageBMI2', utils.average(data.map(p => p.bmi)).toFixed(1));
        this.setText('averageAge2', utils.average(data.map(p => p.age)).toFixed(1));
        this.setText('healthScore2', utils.calculateHealthScore(data));
        this.setText('highBP2', data.filter(p => p.bpCategory === 'Stage 2').length);
        this.setText('highGlucose2', data.filter(p => p.glucoseCategory === 'High').length);
        this.setText('highCholesterol2', data.filter(p => p.cholesterolCategory === 'High').length);
        this.setText('cardio2', data.filter(p => p.cardio === 1).length);
        const total = dataManager.getAllData().length;
        this.resultSummary.textContent = data.length === total ? `Showing all ${total} patients` : `Showing ${data.length} of ${total} patients`;
    },
    updateDataStatus() {
        const meta = dataManager.getMeta ? dataManager.getMeta() : {};
        if (this.dataSource) {
            const count = Number(meta.recordCount || dataManager.getAllData().length).toLocaleString();
            this.dataSource.textContent = `${meta.sourceName || 'Unknown source'} (${count} records)`;
        }
        if (this.databaseStatus) {
            this.databaseStatus.textContent = meta.databaseStatus || 'Not synced';
        }
    },
    updateTrendCards() {
        const data = dataManager.getData();
        this.setText('trendBP', data.filter(p => p.bpCategory === 'Stage 2').length);
        this.setText('trendBMI', data.filter(p => p.bmi >= 30).length);
        this.setText('trendGlucose', data.filter(p => p.glucoseCategory === 'High').length);
        this.setText('trendCardio', data.filter(p => p.cardio === 1).length);
    },
    updateSpotlight() {
        const data = dataManager.getData();
        const details = [
            { label: 'Age', id: 'spotlightAge' },
            { label: 'BMI', id: 'spotlightBMI' },
            { label: 'BP', id: 'spotlightBP' },
            { label: 'Risk', id: 'spotlightRisk' },
        ];
        const spotlightName = document.getElementById('spotlightName');
        const spotlightSummary = document.getElementById('spotlightSummary');
        const riskBadge = document.getElementById('riskBadge');
        if (!data.length) {
            if (spotlightName) spotlightName.textContent = 'No data available';
            if (spotlightSummary) spotlightSummary.textContent = 'Upload a CSV file or use built-in sample data.';
            if (riskBadge) riskBadge.textContent = 'N/A';
            details.forEach(item => {
                const element = document.getElementById(item.id);
                if (element) element.textContent = '-';
            });
            return;
        }
        const riskRank = { Critical: 4, High: 3, Moderate: 2, Low: 1 };
        const patient = [...data].sort((a, b) => (riskRank[b.risk] || 0) - (riskRank[a.risk] || 0))[0];
        if (!patient) return;
        this.setText('spotlightName', patient.patientId);
        this.setText('spotlightSummary', `${patient.risk} risk profile with ${patient.bpCategory} blood pressure and ${patient.glucoseCategory.toLowerCase()} glucose.`);
        this.setText('spotlightAge', patient.age);
        this.setText('spotlightBMI', patient.bmi.toFixed(1));
        this.setText('spotlightBP', `${patient.ap_hi}/${patient.ap_lo}`);
        this.setText('spotlightRisk', patient.risk);
        if (riskBadge) {
            riskBadge.textContent = patient.risk;
            riskBadge.className = `risk-badge ${patient.risk.toLowerCase()}`;
        }
    },
    updateInsights() {
        const data = dataManager.getData();
        const list = document.getElementById('insightList');
        if (!list) return;
        list.innerHTML = '';
        if (!data.length) {
            list.innerHTML = '<li>No available data to show insights.</li>';
            return;
        }
        const insights = [
            `Average Age: ${utils.average(data.map(p => p.age)).toFixed(1)} years`,
            `Average BMI: ${utils.average(data.map(p => p.bmi)).toFixed(1)}`,
            `High BP: ${utils.percentage(data.filter(p => p.bpCategory === 'Stage 2').length, data.length)}%`,
            `High Glucose: ${utils.percentage(data.filter(p => p.glucoseCategory === 'High').length, data.length)}%`,
            `High Cholesterol: ${utils.percentage(data.filter(p => p.cholesterolCategory === 'High').length, data.length)}%`,
            `Smokers: ${utils.percentage(data.filter(p => p.smoke === 1).length, data.length)}%`,
            `Heart Disease: ${utils.percentage(data.filter(p => p.cardio === 1).length, data.length)}%`,
        ];
        insights.forEach(text => { const item = document.createElement('li'); item.textContent = text; list.appendChild(item); });
    },
    updateTopFindings() {
        const data = dataManager.getData();
        const list = document.getElementById('topFindings');
        if (!list) return;
        list.innerHTML = '';
        if (!data.length) {
            list.innerHTML = '<li>No findings available.</li>';
            return;
        }
        const findings = [
            `Highest risk patients: ${data.filter(p => p.risk === 'Critical').length}`,
            `Most common blood pressure category: ${this.mostCommon(data, 'bpCategory')}`,
            `Most common BMI category: ${this.mostCommon(data, 'bmiCategory')}`,
            `Most common glucose level: ${this.mostCommon(data, 'glucoseCategory')}`,
            `Most common cholesterol level: ${this.mostCommon(data, 'cholesterolCategory')}`,
        ];
        findings.forEach(text => { const item = document.createElement('li'); item.textContent = text; list.appendChild(item); });
    },
    updateRecommendations() {
        const data = dataManager.getData();
        const list = document.getElementById('recommendationList');
        if (!list) return;
        list.innerHTML = '';
        if (!data.length) {
            list.innerHTML = '<li>Upload patient data to receive recommendations.</li>';
            return;
        }
        const recommendations = [];
        if (utils.percentage(data.filter(p => p.bpCategory === 'Stage 2').length, data.length) > 20) {
            recommendations.push('Increase blood pressure monitoring across the community.');
        }
        if (utils.percentage(data.filter(p => p.smoke === 1).length, data.length) > 15) {
            recommendations.push('Promote smoking cessation programs.');
        }
        if (utils.percentage(data.filter(p => p.active === 0).length, data.length) > 30) {
            recommendations.push('Encourage regular physical activity.');
        }
        if (utils.percentage(data.filter(p => p.bmi >= 30).length, data.length) > 20) {
            recommendations.push('Support healthy nutrition and weight management.');
        }
        if (utils.percentage(data.filter(p => p.glucoseCategory === 'High').length, data.length) > 15) {
            recommendations.push('Provide diabetes awareness and screening events.');
        }
        if (!recommendations.length) {
            recommendations.push('Community health status is stable with low risk patterns.');
        }
        recommendations.forEach(text => { const item = document.createElement('li'); item.textContent = text; list.appendChild(item); });
    },
    mostCommon(data, property) {
        const counts = data.reduce((map, item) => {
            const value = item[property] || 'Unknown';
            map[value] = (map[value] || 0) + 1;
            return map;
        }, {});
        return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Unknown';
    },
    searchPatient() {
        let id = this.searchBox.value.trim().toUpperCase();

        if (!id) return;

        if (!id.startsWith('P')) {
            id = `P${String(id).padStart(5, '0')}`;
        }

        const patient = dataManager.getAllData().find(record => record.patientId === id);

        if (!patient) {
            this.patientDetails.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <p>No screening record found for <strong>${id}</strong>.</p>
                </div>`;
            this.showToast('Record not found');
            return;
        }

        this.patientDetails.innerHTML = `
            <table class="patient-table">
                <tr><td>Record ID</td><td>${patient.patientId}</td></tr>
                <tr><td>Age</td><td>${patient.age}</td></tr>
                <tr><td>Gender</td><td>${patient.gender}</td></tr>
                <tr><td>BMI</td><td>${patient.bmi.toFixed(1)}</td></tr>
                <tr><td>Blood Pressure</td><td>${patient.ap_hi}/${patient.ap_lo}</td></tr>
                <tr><td>BP Category</td><td>${patient.bpCategory}</td></tr>
                <tr><td>Glucose</td><td>${patient.glucoseCategory}</td></tr>
                <tr><td>Cholesterol</td><td>${patient.cholesterolCategory}</td></tr>
                <tr><td>Smoking</td><td>${patient.smokingStatus}</td></tr>
                <tr><td>Alcohol</td><td>${patient.alcoholStatus}</td></tr>
                <tr><td>Activity</td><td>${patient.activityStatus}</td></tr>
                <tr><td>Heart Disease</td><td>${patient.cardioStatus}</td></tr>
                <tr><td>Risk</td><td>${patient.risk}</td></tr>
            </table>`;
        this.showToast(`${id} loaded`);
    },
    exportCSV() {
        const data = dataManager.getData();
        if (!data.length) {
            this.showToast('No data available to export');
            return;
        }
        const headers = ['Record ID', 'Age', 'Gender', 'BMI', 'BP', 'BP Category', 'Glucose', 'Cholesterol', 'Smoking', 'Alcohol', 'Activity', 'Heart Disease', 'Risk'];
        const csvRows = [headers.join(',')];
        data.forEach(patient => {
            csvRows.push([
                patient.patientId,
                patient.age,
                patient.gender,
                patient.bmi,
                `${patient.ap_hi}/${patient.ap_lo}`,
                patient.bpCategory,
                patient.glucoseCategory,
                patient.cholesterolCategory,
                patient.smokingStatus,
                patient.alcoholStatus,
                patient.activityStatus,
                patient.cardioStatus,
                patient.risk
            ].join(','));
        });
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'vitalview-risk-records.csv';
        anchor.click();
        URL.revokeObjectURL(url);
        this.showToast('CSV exported');
    },
    exportPDF() {
        const data = dataManager.getData();
        if (!data.length) {
            this.showToast('No data available to export');
            return;
        }
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ unit: 'pt', format: 'letter' });
        doc.setFontSize(18);
        doc.text('VitalView Risk Studio Report', 40, 50);
        doc.setFontSize(12);
        doc.text(`Total Patients: ${data.length}`, 40, 80);
        doc.text(`Health Score: ${utils.calculateHealthScore(data)}`, 40, 100);
        doc.text(`High BP: ${data.filter(p => p.bpCategory === 'Stage 2').length}`, 40, 120);
        doc.text(`Heart Disease: ${data.filter(p => p.cardio === 1).length}`, 40, 140);
        doc.text('Generated from screening analytics.', 40, 180);
        doc.save('vitalview-risk-report.pdf');
        this.showToast('PDF exported');
    },
    toggleTheme() {
        document.body.classList.toggle('dark');
        this.theme = document.body.classList.contains('dark') ? 'dark' : 'light';
        localStorage.setItem('theme', this.theme);
        this.updateThemeButton();
        if (typeof Chart !== 'undefined') chartManager.refreshCharts(dataManager.getData());
    },
    loadTheme() {
        const saved = localStorage.getItem('theme');
        document.body.classList.toggle('dark', saved === 'dark');
        this.theme = saved === 'dark' ? 'dark' : 'light';
        this.updateThemeButton();
    },
    updateThemeButton() {
        if (!this.themeBtn) return;
        const icon = this.themeBtn.querySelector('i');
        if (!icon) return;
        icon.className = this.theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        this.themeBtn.setAttribute('aria-label', this.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    },
    updateDateTime() {
        const now = new Date();
        const currentDate = document.getElementById('currentDate');
        const currentTime = document.getElementById('currentTime');
        if (currentDate) currentDate.textContent = now.toLocaleDateString();
        if (currentTime) currentTime.textContent = now.toLocaleTimeString();
        clearInterval(this.clockTimer);
        this.clockTimer = setInterval(() => {
            const next = new Date();
            if (currentDate) currentDate.textContent = next.toLocaleDateString();
            if (currentTime) currentTime.textContent = next.toLocaleTimeString();
        }, 1000);
    },
    setText(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    },
    showToast(message) {
        this.toast.textContent = message;
        this.toast.classList.add('show');
        clearTimeout(this.toast.timer);
        this.toast.timer = setTimeout(() => this.toast.classList.remove('show'), 2200);
    }
};

window.dashboard = window.app;

window.addEventListener('DOMContentLoaded', () => {
    window.app.initialize();
});
// If the script is executed after DOMContentLoaded, initialize immediately
if (document.readyState !== 'loading') {
    window.app.initialize();
}








