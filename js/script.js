// ملف JavaScript منفصل لتحسين الأداء (مبسط)
'use strict';

// --- 1. إنشاء الشبكة العصبية في الخلفية (تأثير بصري) ---
function createNeuralNetwork() {
    const network = document.getElementById('neuralNetwork');
    if (!network) return;

    const nodeCount = window.innerWidth < 768 ? 15 : 20;

    for (let i = 0; i < nodeCount; i++) {
        const node = document.createElement('div');
        node.className = 'node';
        node.style.left = Math.random() * 100 + '%';
        node.style.top = Math.random() * 100 + '%';
        node.style.animationDelay = Math.random() * 3 + 's';
        network.appendChild(node);

        if (i > 0) {
            const connection = document.createElement('div');
            connection.className = 'connection';
            connection.style.left = Math.random() * 100 + '%';
            connection.style.top = Math.random() * 100 + '%';
            connection.style.width = Math.random() * 200 + 50 + 'px';
            connection.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
            connection.style.animationDelay = Math.random() * 4 + 's';
            network.appendChild(connection);
        }
    }
}

// --- 2. دالة Debounce لتحسين أداء تغيير حجم النافذة ---
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// --- 3. إعداد مستمعي الأحداث ---
function setupEventListeners() {
    const uploadArea = document.getElementById('uploadArea');
    if (uploadArea) {
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.currentTarget.classList.add('dragover');
        });
        uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.currentTarget.classList.remove('dragover');
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            e.currentTarget.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                window.analyzeImage(files[0]); // Call the global function
            }
        });
    }

    window.addEventListener('resize', debounce(() => {
        const network = document.getElementById('neuralNetwork');
        if (network) {
            network.innerHTML = '';
            createNeuralNetwork();
        }
    }, 250));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeAnalyzer(); // Call the global function
        }
    });
}

// --- 4. تهيئة التطبيق ---
function initializeApp() {
    createNeuralNetwork();
    setupEventListeners();
}

document.addEventListener('DOMContentLoaded', initializeApp);
