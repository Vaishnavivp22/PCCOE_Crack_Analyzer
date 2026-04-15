// ===============================
// State
// ===============================
let currentImageDataUrl = null;
let historyCount = 0;

// ===============================
// Load history from localStorage on page load
// ===============================
document.addEventListener("DOMContentLoaded", function () {
    const saved = JSON.parse(localStorage.getItem("crackHistory") || "[]");
    saved.forEach(entry => renderHistoryItem(entry));
    historyCount = saved.length;
    document.getElementById("historyCount").textContent = historyCount;
    if (historyCount > 0) {
        document.getElementById("sidebarEmpty").style.display = "none";
    }
});

// ===============================
// Image Preview
// ===============================
document.getElementById("imageInput").addEventListener("change", function (event) {
    const file = event.target.files[0];
    const previewBox = document.getElementById("previewBox");
    const previewImage = document.getElementById("previewImage");
    const uploadZone = document.getElementById("uploadZone");

    if (!file) {
        previewBox.style.display = "none";
        uploadZone.style.display = "block";
        currentImageDataUrl = null;
        return;
    }

    const reader = new FileReader();
    reader.onload = function () {
        currentImageDataUrl = reader.result;
        previewImage.src = currentImageDataUrl;
        previewBox.style.display = "block";
        uploadZone.style.display = "none";
    };

    reader.readAsDataURL(file);
});


// ===============================
// Severity Label Helper
// ===============================
function getSeverity(avg_mm) {
    if (avg_mm < 0.1) return {
        label: "Hairline Crack", note: "Width under 0.1mm — cosmetic, non-structural", icon: "✅",
        measures: [
            "Classify as plastic shrinkage or drying shrinkage crack — typically non-structural.",
            "Apply a cement-based slurry coat (cement : water = 1:0.4) as surface treatment.",
            "Use crystalline waterproofing compound (e.g. Xypex, Penetron) to seal pores.",
            "Mark crack tip with a reference line and date to monitor propagation.",
            "Re-inspect after 90 days; no further action needed if crack remains static."
        ]
    };
    if (avg_mm < 0.3) return {
        label: "Fine Crack", note: "Width under 0.3mm — within IS 456:2000 permissible limit", icon: "🟡",
        measures: [
            "Permissible crack width per IS 456:2000 for mild exposure is 0.3mm — borderline; document formally.",
            "Clean crack with compressed air and wire brush to remove laitance and dust.",
            "Fill using low-viscosity epoxy resin injection (e.g. Araldite AW106) under gravity feed.",
            "Apply polymer-modified cement mortar (SBR latex + cement) as surface finish.",
            "Investigate cause: check for inadequate cover, poor curing, or construction joints.",
            "Re-survey crack width at 30-day intervals for a minimum of 3 months."
        ]
    };
    if (avg_mm < 1.0) return {
        label: "Moderate Crack", note: "Exceeds IS 456:2000 permissible limit of 0.3mm", icon: "⚠️",
        measures: [
            "Exceeds permissible limit per IS 456:2000 — structural investigation mandatory.",
            "Perform a visual survey per IS 13311 (NDT) — use rebound hammer and UPV test to assess concrete integrity.",
            "Route and seal: widen crack to V-groove (6mm wide × 6mm deep) and fill with polyurethane sealant.",
            "For load-bearing members: apply high-pressure epoxy injection (0.3–0.5 MPa) per CPWD specifications.",
            "Check reinforcement corrosion using half-cell potential test (ASTM C876); treat exposed rebar with zinc-rich primer.",
            "Restrict imposed loads on the affected bay and provide temporary propping if crack is in a beam or slab.",
            "Prepare a crack map drawing and submit inspection report to site engineer."
        ]
    };
    return {
        label: "Severe Crack", note: "Width ≥ 1mm — potential structural distress", icon: "🚨",
        measures: [
            "Immediately engage a licensed Structural Engineer — this exceeds safe limits per IS 456:2000 and NBC 2016.",
            "Evacuate or restrict access to the affected structural bay pending assessment.",
            "Install crack width gauges (Demec gauge or mechanical tell-tales) to measure active movement.",
            "Conduct full NDT suite: UPV, rebound hammer, carbonation depth test, and cover meter survey.",
            "For RCC members: consider CFRP (Carbon Fibre Reinforced Polymer) wrapping or steel plate bonding as per IS 15988:2013.",
            "If foundation settlement is suspected, conduct soil bearing capacity test (SPT/Plate Load Test).",
            "Prepare structural rehabilitation plan — consider jacketing of columns/beams with M30 grade micro-concrete.",
            "File an inspection report with the local municipal authority or PWD as required under National Building Code."
        ]
    };
}


// ===============================
// Analyze Image Function
// ===============================
async function analyzeImage() {
    const input = document.getElementById("imageInput");
    const resultBox = document.getElementById("resultBox");
    const button = document.getElementById("analyzeBtn");

    if (!input.files.length) {
        alert("Please select an image first.");
        return;
    }

    button.disabled = true;
    button.innerText = "Analyzing...";
    resultBox.innerHTML = `<div class="processing">Processing image... ⏳</div>`;

    const formData = new FormData();
    formData.append("image", input.files[0]);

    try {
        const response = await fetch("/analyze", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (data.error) {
            document.getElementById("resultsPanel").style.display = "block";
            document.getElementById("contentArea").classList.add("with-results");
            resultBox.innerHTML = `<div class="error-msg">⚠️ ${data.error}</div>`;
        } else {
            const sev = getSeverity(data.avg_width_mm);
            document.getElementById("resultsPanel").style.display = "block";
            document.getElementById("contentArea").classList.add("with-results");
            resultBox.innerHTML = `
                <div class="metrics">
                    <div class="metric avg">
                        <div class="metric-label">Average</div>
                        <div class="metric-value">${data.avg_width_mm}</div>
                        <div class="metric-unit">mm</div>
                    </div>
                    <div class="metric min">
                        <div class="metric-label">Minimum</div>
                        <div class="metric-value">${data.min_width_mm}</div>
                        <div class="metric-unit">mm</div>
                    </div>
                    <div class="metric max">
                        <div class="metric-label">Maximum</div>
                        <div class="metric-value">${data.max_width_mm}</div>
                        <div class="metric-unit">mm</div>
                    </div>
                </div>
                <div class="severity">
                    <div class="sev-icon">${sev.icon}</div>
                    <div>
                        <strong>${sev.label}</strong>
                        ${sev.note}
                    </div>
                </div>
                <details class="measures">
                    <summary>Recommended Actions</summary>
                    <ul>
                        ${sev.measures.map(m => `<li>${m}</li>`).join("")}
                    </ul>
                </details>
            `;
            addToHistory(input.files[0].name, data, sev);
        }

    } catch (error) {
        resultBox.innerHTML = `<div class="error-msg">⚠️ Could not reach server. Is Flask running?</div>`;
    }

    button.disabled = false;
    button.innerText = "⚡ Analyze Crack";
}

// ===============================
// Clear preview (X button) — reset to default centered state
// ===============================
document.getElementById("clearPreview").addEventListener("click", function () {
    document.getElementById("imageInput").value = "";
    currentImageDataUrl = null;
    document.getElementById("previewBox").style.display = "none";
    document.getElementById("uploadZone").style.display = "flex";
    document.getElementById("resultBox").innerHTML = "";
    document.getElementById("resultsPanel").style.display = "none";
    document.getElementById("contentArea").classList.remove("with-results");
    document.querySelectorAll(".history-item.active").forEach(el => el.classList.remove("active"));
});

document.getElementById("analyzeBtn").addEventListener("click", analyzeImage);


// ===============================
// History Sidebar
// ===============================
function getSevClass(avg_mm) {
    if (avg_mm < 0.3) return "low";
    if (avg_mm < 1.0) return "medium";
    return "high";
}

function renderHistoryItem(entry) {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `
        <img class="history-thumb" src="${entry.thumb || ''}" alt="thumb" />
        <div class="history-info">
            <div class="history-name">${entry.filename}</div>
            <div class="history-meta">
                <span class="history-sev ${getSevClass(entry.avg_width_mm)}">${entry.icon} ${entry.label}</span>
            </div>
            <div class="history-width">${entry.avg_width_mm} mm avg</div>
        </div>
        <div class="history-time">${entry.time}</div>
    `;

    item.addEventListener("click", function (e) {
        if (e.target.closest(".history-delete")) return;
        document.querySelectorAll(".history-item.active").forEach(el => el.classList.remove("active"));
        item.classList.add("active");
        restoreAnalysis(entry);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "history-delete";
    deleteBtn.title = "Delete entry";
    deleteBtn.innerHTML = "✕";
    deleteBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        item.remove();
        historyCount--;
        document.getElementById("historyCount").textContent = historyCount;
        if (historyCount === 0) document.getElementById("sidebarEmpty").style.display = "block";

        const saved = JSON.parse(localStorage.getItem("crackHistory") || "[]");
        const updated = saved.filter(s => !(s.filename === entry.filename && s.time === entry.time));
        localStorage.setItem("crackHistory", JSON.stringify(updated));
    });
    item.appendChild(deleteBtn);

    const list = document.getElementById("historyList");
    list.appendChild(item);
    list.scrollTop = list.scrollHeight;
}

function restoreAnalysis(entry) {
    // Switch to split layout
    document.getElementById("resultsPanel").style.display = "block";
    document.getElementById("contentArea").classList.add("with-results");

    // Restore preview
    const previewImage = document.getElementById("previewImage");
    const previewBox = document.getElementById("previewBox");
    const uploadZone = document.getElementById("uploadZone");

    if (entry.thumb) {
        previewImage.src = entry.thumb;
        previewBox.style.display = "block";
        uploadZone.style.display = "none";
    }

    // Restore results
    const sev = getSeverity(entry.avg_width_mm);
    document.getElementById("resultBox").innerHTML = `
        <div class="metrics">
            <div class="metric avg">
                <div class="metric-label">Average</div>
                <div class="metric-value">${entry.avg_width_mm}</div>
                <div class="metric-unit">mm</div>
            </div>
            <div class="metric min">
                <div class="metric-label">Minimum</div>
                <div class="metric-value">${entry.min_width_mm}</div>
                <div class="metric-unit">mm</div>
            </div>
            <div class="metric max">
                <div class="metric-label">Maximum</div>
                <div class="metric-value">${entry.max_width_mm}</div>
                <div class="metric-unit">mm</div>
            </div>
        </div>
        <div class="severity">
            <div class="sev-icon">${sev.icon}</div>
            <div>
                <strong>${sev.label}</strong>
                ${sev.note}
            </div>
        </div>
        <details class="measures">
            <summary>Recommended Actions</summary>
            <ul>
                ${sev.measures.map(m => `<li>${m}</li>`).join("")}
            </ul>
        </details>
    `;
}

function addToHistory(filename, data, sev) {
    historyCount++;
    document.getElementById("historyCount").textContent = historyCount;
    document.getElementById("sidebarEmpty").style.display = "none";

    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const entry = {
        filename,
        avg_width_mm: data.avg_width_mm,
        min_width_mm: data.min_width_mm,
        max_width_mm: data.max_width_mm,
        icon: sev.icon,
        label: sev.label,
        thumb: currentImageDataUrl || '',
        time
    };

    // Save to localStorage
    const saved = JSON.parse(localStorage.getItem("crackHistory") || "[]");
    saved.push(entry);
    localStorage.setItem("crackHistory", JSON.stringify(saved));

    // Mark previously active items inactive
    document.querySelectorAll(".history-item.active").forEach(el => el.classList.remove("active"));

    renderHistoryItem(entry);

    // Mark newest as active
    const items = document.querySelectorAll(".history-item");
    items[items.length - 1].classList.add("active");
}
