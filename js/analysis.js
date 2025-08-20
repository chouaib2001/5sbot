// ملف التحليل الاحترافي للشارتات (المتداول السريع) - الإصدار 5.1 (المدمج)
'use strict';

// =================================================================================
//  1. متغيرات عامة وحالة التطبيق
// =================================================================================

let analysisInProgress = false;
let currentImageURL = null;

// =================================================================================
//  2. التحكم بالواجهة الرسومية (UI Control)
// =================================================================================

function openAnalyzer() {
    const analyzerWindow = document.getElementById('analyzerWindow');
    if (analyzerWindow) {
        analyzerWindow.style.visibility = 'visible';
        analyzerWindow.style.opacity = '1';
        analyzerWindow.setAttribute('aria-hidden', 'false');
        const firstFocusable = analyzerWindow.querySelector('button, input, [tabindex]');
        if (firstFocusable) firstFocusable.focus();
    }
}

function closeAnalyzer() {
    const analyzerWindow = document.getElementById('analyzerWindow');
    if (analyzerWindow) {
        analyzerWindow.style.opacity = '0';
        analyzerWindow.style.visibility = 'hidden';
        analyzerWindow.setAttribute('aria-hidden', 'true');
        setTimeout(() => resetAnalyzer(), 300);
    }
}

function resetAnalyzer() {
    if (analysisInProgress) return;

    const uploadArea = document.getElementById('uploadArea');
    const analysisArea = document.getElementById('analysisArea');
    const resultsArea = document.getElementById('resultsArea');

    if (uploadArea) uploadArea.style.display = 'block';
    if (analysisArea) analysisArea.style.display = 'none';
    if (resultsArea) resultsArea.style.display = 'none';

    if (resultsArea) {
        resultsArea.classList.remove('fade-out');
        const countdownOverlay = resultsArea.querySelector('.countdown-overlay');
        if (countdownOverlay) countdownOverlay.remove();
    }

    const progressFill = document.getElementById('progressFill');
    if (progressFill) progressFill.style.width = '0%';

    if (currentImageURL) {
        URL.revokeObjectURL(currentImageURL);
        currentImageURL = null;
    }
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';

    console.log('🔄 تم إعادة تعيين المحلل');
}

function showError(message) {
    alert(message);
}

// =================================================================================
//  3. معالج رفع الصور والبدء بالتحليل
// =================================================================================

function analyzeImage(file) {
    if (!file || analysisInProgress) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/bmp'];
    if (!allowedTypes.includes(file.type)) {
        showError('نوع الملف غير مدعوم. يرجى رفع صورة بصيغة JPG, PNG, WEBP, أو BMP');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showError('حجم الملف كبير جداً. يرجى رفع صورة أقل من 10MB');
        return;
    }

    analysisInProgress = true;
    currentImageURL = URL.createObjectURL(file);

    const uploadArea = document.getElementById('uploadArea');
    const analysisArea = document.getElementById('analysisArea');
    if (uploadArea) uploadArea.style.display = 'none';
    if (analysisArea) analysisArea.style.display = 'block';

    performAdvancedAnalysis(file);
}

// =================================================================================
//  4. محرك التحليل الرئيسي (Core Analysis Engine)
// =================================================================================

async function performAdvancedAnalysis(file) {
    const startTime = Date.now();

    try {
        document.getElementById('resultsArea').style.display = 'none';
        updateProgress(10, 'قراءة الصورة');

        const [imageData, img] = await loadImageData(file);
        updateProgress(20, 'تحليل الشموع');

        const candleAnalysis = await analyzeCandlesticks(imageData);
        updateProgress(40, 'تحليل Parabolic SAR');

        const sarAnalysis = await analyzeParabolicSAR(imageData, candleAnalysis.candles);
        updateProgress(60, 'تحليل Donchian Channels');

        const donchianAnalysis = await analyzeDonchianChannels(imageData, candleAnalysis.candles);
        updateProgress(80, 'تجميع البيانات');

        const recommendation = generateProfessionalRecommendation(candleAnalysis, sarAnalysis, donchianAnalysis);
        updateProgress(100, 'إصدار التوصية');

        const analysisTime = ((Date.now() - startTime) / 1000).toFixed(2);
        setTimeout(() => {
            displayAdvancedResults(recommendation, candleAnalysis, sarAnalysis, donchianAnalysis, analysisTime, img);
        }, 500);

    } catch (error) {
        console.error('خطأ جسيم في محرك التحليل:', error);
        showError('حدث خطأ أثناء التحليل. يرجى المحاولة مرة أخرى بصورة أوضح.');
        analysisInProgress = false; // Ensure analysis can be reset on error
        resetAnalyzer();
    } 
    // `finally` block removed to allow reset on error
}

function updateProgress(percentage, stepText) {
    const progressFill = document.getElementById('progressFill');
    if (progressFill) progressFill.style.width = `${percentage}%`;

    const steps = ['قراءة الصورة', 'تحليل الشموع', 'تحليل Parabolic SAR', 'تحليل Donchian Channels', 'إصدار التوصية'];
    steps.forEach((text, index) => {
        const stepEl = document.getElementById(`step${index + 1}`);
        if (stepEl) {
            const iconEl = stepEl.querySelector('.step-icon');
            stepEl.classList.remove('active');
            if (text === stepText) {
                stepEl.classList.add('active');
            }
        }
    });
}

function loadImageData(file) {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const img = new Image();
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            resolve([ctx.getImageData(0, 0, canvas.width, canvas.height), img]);
        };
        img.onerror = (err) => reject(new Error('فشل في تحميل الصورة: ' + err));
        img.src = currentImageURL;
    });
}

// =================================================================================
//  5. محرك التوصيات الاحترافي (Recommendation Engine)
// =================================================================================

function generateProfessionalRecommendation(candle, sar, donchian) {
    let buyScore = 0;
    let sellScore = 0;
    let summary = [];

    if (sar.signal === 'CALL') {
        buyScore += sar.strength;
        summary.push({ icon: '🟢', text: `إشارة شراء من Parabolic SAR (قوة: ${sar.strength}).`, type: 'buy' });
    } else if (sar.signal === 'PUT') {
        sellScore += sar.strength;
        summary.push({ icon: '🔴', text: `إشارة بيع من Parabolic SAR (قوة: ${sar.strength}).`, type: 'sell' });
    }

    if (donchian.signal === 'CALL') {
        buyScore += donchian.strength;
        summary.push({ icon: '🔵', text: `السعر عند قناة Donchian السفلى (قوة: ${donchian.strength}).`, type: 'buy' });
    } else if (donchian.signal === 'PUT') {
        sellScore += donchian.strength;
        summary.push({ icon: '🟣', text: `السعر عند قناة Donchian العليا (قوة: ${donchian.strength}).`, type: 'sell' });
    }

    if (candle.patterns.length > 0) {
        const lastPattern = candle.patterns[candle.patterns.length - 1];
        if (lastPattern.signal === 'CALL' && buyScore > sellScore) {
            buyScore *= 1.5;
            summary.push({ icon: '⭐', text: `تم تأكيد الشراء بنمط **${lastPattern.text}**.`, type: 'buy' });
        } else if (lastPattern.signal === 'PUT' && sellScore > buyScore) {
            sellScore *= 1.5;
            summary.push({ icon: '⭐', text: `تم تأكيد البيع بنمط **${lastPattern.text}**.`, type: 'sell' });
        } else if (lastPattern.signal !== 'HOLD') {
             summary.push({ icon: '⚠️', text: `**تحذير:** ظهور نمط شمعة (${lastPattern.text}) قد يعاكس إشارة المؤشرات.`, type: 'neutral' });
             if(lastPattern.signal === 'CALL') buyScore += 1; else sellScore += 1;
        }
    }

    let recommendation, confidence, strength, color;
    const totalScore = buyScore + sellScore;
    const scoreDifference = Math.abs(buyScore - sellScore);

    if (scoreDifference < 3 || totalScore < 3) {
        recommendation = "⏸️ HOLD";
        strength = "إشارة متعارضة أو ضعيفة، يفضل الانتظار.";
        color = "var(--text-muted)";
        confidence = Math.max(0, 40 - scoreDifference * 5);
    } else if (buyScore > sellScore) {
        recommendation = "🔵 CALL";
        color = "var(--success-green)";
        strength = "إشارة شراء مدعومة من المؤشرات.";
        confidence = Math.min(98, 50 + (buyScore / totalScore) * 50 + scoreDifference);
    } else {
        recommendation = "🔴 PUT";
        color = "var(--danger-red)";
        strength = "إشارة بيع مدعومة من المؤشرات.";
        confidence = Math.min(98, 50 + (sellScore / totalScore) * 50 + scoreDifference);
    }
    
    if(summary.some(s => s.icon === '⭐')) {
        confidence = Math.min(98, confidence + 15);
        strength += " (مؤكدة بالشموع)";
    }

    return {
        recommendation,
        confidence: Math.round(confidence),
        strength,
        color,
        summary: summary.sort((a, b) => (b.type === 'buy' || b.type === 'sell') - (a.type === 'buy' || a.type === 'sell')),
    };
}

// =================================================================================
//  6. دوال التحليل الفني (Technical Analysis Functions)
// =================================================================================

async function analyzeParabolicSAR(imageData, candles) {
    if (candles.length === 0) return { signal: 'HOLD', strength: 0, text: "لا توجد شموع", dots: [] };
    const { data: pixels, width } = imageData;
    const lastCandle = candles[candles.length - 1];
    const searchAreaX = lastCandle.x_start - 50;
    let dots = [];

    for (let x = Math.max(0, searchAreaX); x < lastCandle.x_end + 20; x++) {
        for (let y = lastCandle.high - 40; y < lastCandle.low + 40; y++) {
            const i = (y * width + x) * 4;
            const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
            if (r > 50 || g > 50 || b > 50) {
                 if (Math.abs(r-g) > 30 || Math.abs(r-b) > 30 || Math.abs(g-b) > 30) {
                    dots.push({x, y});
                 }
            }
        }
    }
    
    if (dots.length < 2) return { signal: 'HOLD', strength: 0, text: "لم يتم رصد SAR", dots };

    dots.sort((a, b) => b.x - a.x);
    const lastDot = dots[0];
    const prevDot = dots.find(d => Math.abs(d.x - lastDot.x) > 5); // Find a dot further away
    if (!prevDot) return { signal: 'HOLD', strength: 0, text: "لم يتم رصد SAR بوضوح", dots };

    const lastCandleMidY = (lastCandle.high + lastCandle.low) / 2;
    let signal = 'HOLD', strength = 0, text = "محايد";

    if (lastDot.y > lastCandle.low) {
        signal = 'CALL';
        strength = 3;
        text = "النقاط تحت السعر";
        if (prevDot.y < lastCandleMidY) {
            strength = 5;
            text = "انعكاس إيجابي للتو";
        }
    } else if (lastDot.y < lastCandle.high) {
        signal = 'PUT';
        strength = 3;
        text = "النقاط فوق السعر";
        if (prevDot.y > lastCandleMidY) {
            strength = 5;
            text = "انعكاس سلبي للتو";
        }
    }

    return { signal, strength, text, dots };
}

async function analyzeDonchianChannels(imageData, candles) {
    if (candles.length === 0) return { signal: 'HOLD', strength: 0, text: "لا توجد شموع", channels: [] };
    const { data: pixels, width, height } = imageData;
    const lastCandle = candles[candles.length - 1];
    let lines = [];

     for (let y = 0; y < height; y++) {
        let linePixels = 0;
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            if (pixels[i] > 50 || pixels[i+1] > 50 || pixels[i+2] > 50) {
                 linePixels++;
            }
        }
        if (linePixels > width * 0.5) {
            lines.push({ y, pixels: linePixels });
        }
    }

    if (lines.length < 2) return { signal: 'HOLD', strength: 0, text: "لم يتم رصد القنوات", channels: lines };

    let channels = [];
    lines.sort((a,b) => a.y - b.y);
    channels.push(lines[0]);
    for(let i = 1; i < lines.length; i++) {
        if(Math.abs(lines[i].y - channels[channels.length-1].y) > 10) {
            channels.push(lines[i]);
        }
    }
    
    if (channels.length < 2) return { signal: 'HOLD', strength: 0, text: "لم يتم رصد القنوات بوضوح", channels };

    const upperChannel = channels[0];
    const lowerChannel = channels[channels.length - 1];
    let signal = 'HOLD', strength = 0, text = "السعر داخل القناة";

    if (lastCandle.low >= lowerChannel.y - 5) {
        signal = 'CALL';
        strength = 3;
        text = "السعر يلامس القناة السفلى";
        if(lastCandle.close > lowerChannel.y) {
            strength = 5;
            text = "اختراق للقناة السفلى";
        }
    } 
    else if (lastCandle.high <= upperChannel.y + 5) {
        signal = 'PUT';
        strength = 3;
        text = "السعر يلامس القناة العليا";
        if(lastCandle.close < upperChannel.y) {
            strength = 5;
            text = "اختراق للقناة العليا";
        }
    }

    return { signal, strength, text, channels };
}

async function analyzeCandlesticks(imageData) {
    const { data: pixels, width, height } = imageData;
    const chartAreaHeight = height * 0.8;
    const candleWidthThreshold = 5;
    const isGreen = (r, g, b) => g > r + 20 && g > 100 && b < 150;
    const isRed = (r, g, b) => r > g + 20 && r > 100 && b < 150;
    const isBodyColor = (r, g, b) => isGreen(r, g, b) || isRed(r, g, b);

    let candles = [];
    let currentCandle = null;
    for (let x = width - 1; x >= 0; x--) {
        let columnColors = [];
        for (let y = 0; y < chartAreaHeight; y++) {
            const i = (y * width + x) * 4;
            if (isBodyColor(pixels[i], pixels[i + 1], pixels[i + 2])) {
                columnColors.push({ y, r: pixels[i], g: pixels[i + 1], b: pixels[i + 2] });
            }
        }
        if (columnColors.length > 0) {
            if (!currentCandle) currentCandle = { x_end: x, x_start: x, pixels: [] };
            currentCandle.x_start = x;
            currentCandle.pixels.push(...columnColors);
        } else {
            if (currentCandle && (currentCandle.x_end - currentCandle.x_start + 1) >= candleWidthThreshold) {
                candles.push(currentCandle);
            }
            currentCandle = null;
        }
        if (candles.length >= 5) break;
    }
    if (currentCandle && (currentCandle.x_end - currentCandle.x_start + 1) >= candleWidthThreshold && candles.length < 5) {
        candles.push(currentCandle);
    }

    candles.sort((a, b) => a.x_start - b.x_start);
    if (candles.length === 0) return { pattern: "لم يتم تحديد شموع", signal: "HOLD", patterns: [], candles: [] };

    const detailedCandles = candles.map(candle => {
        let minWickY = height, maxWickY = 0;
        candle.pixels.forEach(p => {
            minWickY = Math.min(minWickY, p.y);
            maxWickY = Math.max(maxWickY, p.y);
        });
        const greenPixels = candle.pixels.filter(p => isGreen(p.r, p.g, p.b)).length;
        const redPixels = candle.pixels.filter(p => isRed(p.r, p.g, p.b)).length;
        const isCurrentGreen = greenPixels > redPixels;
        let bodyYs = candle.pixels.filter(p => (isCurrentGreen ? isGreen(p.r, p.g, p.b) : isRed(p.r, p.g, p.b))).map(p => p.y);
        const minBodyY = bodyYs.length > 0 ? Math.min(...bodyYs) : (minWickY + maxWickY) / 2;
        const maxBodyY = bodyYs.length > 0 ? Math.max(...bodyYs) : minBodyY;
        const open = isCurrentGreen ? maxBodyY : minBodyY, close = isCurrentGreen ? minBodyY : maxBodyY;
        return { high: minWickY, low: maxWickY, open, close, isGreen: isCurrentGreen, bodySize: Math.abs(open - close), totalHeight: Math.abs(minWickY - maxWickY) };
    });

    let detectedPatterns = [];
    const c1 = detailedCandles[detailedCandles.length - 1];
    if (c1.bodySize < c1.totalHeight * 0.1) detectedPatterns.push({ text: "شمعة دوجي", signal: "HOLD" });
    if (detailedCandles.length >= 2) {
        const c0 = detailedCandles[detailedCandles.length - 2];
        if (c1.isGreen && !c0.isGreen && c1.close > c0.open && c1.open < c0.close) detectedPatterns.push({ text: "نمط ابتلاع شرائي", signal: "CALL" });
        else if (!c1.isGreen && c0.isGreen && c1.close < c0.open && c1.open > c0.close) detectedPatterns.push({ text: "نمط ابتلاع بيعي", signal: "PUT" });
    }

    const mainPattern = detectedPatterns.length > 0 ? detectedPatterns[detectedPatterns.length - 1] : { text: "لم يحدد نمط", signal: "HOLD" };
    return { pattern: mainPattern.text, signal: mainPattern.signal, patterns: detectedPatterns, candles: detailedCandles };
}

// =================================================================================
//  7. عرض النتائج والعد التنازلي (Results Display)
// =================================================================================

function displayAdvancedResults(recommendation, candle, sar, donchian, analysisTime, img) {
    const resultsArea = document.getElementById('resultsArea');
    resultsArea.style.display = 'block';
    const el = (id) => document.getElementById(id);

    const canvas = el('visualAnalysisCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    if (donchian.channels && donchian.channels.length > 0) {
        ctx.strokeStyle = 'rgba(0, 150, 255, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        donchian.channels.forEach(level => {
            ctx.moveTo(0, level.y);
            ctx.lineTo(canvas.width, level.y);
        });
        ctx.stroke();
    }
    
    if (sar.dots && sar.dots.length > 0) {
        ctx.fillStyle = 'rgba(255, 0, 255, 0.9)';
        sar.dots.forEach(dot => {
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, 3, 0, 2 * Math.PI);
            ctx.fill();
        });
    }

    el('recommendation').textContent = recommendation.recommendation;
    el('recommendation').style.color = recommendation.color;
    el('confidence').textContent = `نسبة الثقة: ${recommendation.confidence}%`;
    el('strength').textContent = recommendation.strength;

    el('candlePattern').textContent = candle.pattern || '---';
    el('sarAnalysis').textContent = sar.text || '---';
    el('donchianAnalysis').textContent = donchian.text || '---';

    const summaryList = el('analysisSummary');
    summaryList.innerHTML = '';
    if (recommendation.summary.length === 0) {
        const li = document.createElement('li');
        li.innerHTML = `<span class="summary-icon">🤔</span> لا توجد إشارة واضحة في البيانات الحالية.`;
        summaryList.appendChild(li);
    } else {
        recommendation.summary.forEach(item => {
            const li = document.createElement('li');
            li.className = item.type;
            li.innerHTML = `<span class="summary-icon">${item.icon}</span> ${item.text}`;
            summaryList.appendChild(li);
        });
    }
    
    console.log('تفاصيل التحليل الكاملة:', { recommendation, candle, sar, donchian, analysisTime });
    startResultsCountdown();
}

function startResultsCountdown() {
    let countdown = 5;
    const resultsArea = document.getElementById('resultsArea');
    if (!resultsArea) return;

    const existingOverlay = resultsArea.querySelector('.countdown-overlay');
    if(existingOverlay) existingOverlay.remove();

    const countdownOverlay = document.createElement('div');
    countdownOverlay.className = 'countdown-overlay';
    countdownOverlay.innerHTML = `
        <div class="countdown-text">
            <div>ستختفي التوصية خلال</div>
            <div class="countdown-number" id="countdownNumber">${countdown}</div>
            <div>ثوانٍ</div>
        </div>
    `;
    resultsArea.style.position = 'relative';
    resultsArea.appendChild(countdownOverlay);
    
    const countdownInterval = setInterval(() => {
        countdown--;
        const countdownNumberEl = document.getElementById('countdownNumber');
        if (countdownNumberEl) countdownNumberEl.textContent = countdown;
        if (countdown <= 0) {
            clearInterval(countdownInterval);
            resultsArea.classList.add('fade-out');
            setTimeout(() => {
                analysisInProgress = false; // Allow next analysis
                resetAnalyzer();
            }, 500);
        }
    }, 1000);
}

// =================================================================================
//  8. تهيئة التطبيق (App Initialization)
// =================================================================================

// Make functions globally available for HTML onclick attributes
window.openAnalyzer = openAnalyzer;
window.closeAnalyzer = closeAnalyzer;
window.analyzeImage = analyzeImage;
