document.addEventListener("DOMContentLoaded", () => {
    const PAGE_SIZE = 10;
    let currentFilter = "all";
    let currentPage = 1;
    let activeFrameId = FRAMES_DATA[0].id;

    let candSrc = "";
    let campSrc = "";
    let markaSrc = "";

    const el = (id) => document.getElementById(id);

    // Bottom Menu Navigation
    document.querySelectorAll(".nav-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
            document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
            btn.classList.add("active");
            el(btn.dataset.target).classList.add("active");
        });
    });

    // Category Filter Pills
    document.querySelectorAll(".pill").forEach((pill) => {
        pill.addEventListener("click", () => {
            document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
            pill.classList.add("active");
            currentFilter = pill.dataset.filter;
            currentPage = 1;
            renderFramesPage();
        });
    });

    // Pagination
    el("prev-page-btn").addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            renderFramesPage();
        }
    });

    el("next-page-btn").addEventListener("click", () => {
        const total = Math.max(1, Math.ceil(getFilteredFrames().length / PAGE_SIZE));
        if (currentPage < total) {
            currentPage++;
            renderFramesPage();
        }
    });

    function getFilteredFrames() {
        if (currentFilter === "all") return FRAMES_DATA;
        return FRAMES_DATA.filter((f) => f.category === currentFilter);
    }

    function renderFramesPage() {
        const list = getFilteredFrames();
        const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;

        const start = (currentPage - 1) * PAGE_SIZE;
        const slice = list.slice(start, start + PAGE_SIZE);

        const grid = el("frames-grid");
        grid.innerHTML = "";

        slice.forEach((frame) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = `frame-card ${frame.id === activeFrameId ? "active" : ""}`;
            card.innerHTML = `
                <div class="frame-swatch" style="background:linear-gradient(135deg, ${frame.topColor}, ${frame.midColor}); border-bottom-color:${frame.border};"></div>
                <span>${frame.name}</span>
            `;
            card.addEventListener("click", () => {
                activeFrameId = frame.id;
                applyFrame(frame);
                renderFramesPage();
            });
            grid.appendChild(card);
        });

        el("page-indicator").textContent = `পৃষ্ঠা ${currentPage}/${totalPages}`;
    }

    function getActiveFrame() {
        return FRAMES_DATA.find((f) => f.id === activeFrameId) || FRAMES_DATA[0];
    }

    function applyFrame(frame) {
        const poster = el("live-poster");
        poster.classList.remove("layout-banner", "layout-poster", "layout-marka");
        poster.classList.add(`layout-${frame.layout}`);

        const idx = FRAMES_DATA.findIndex((f) => f.id === frame.id) + 1;
        el("active-frame-label").textContent = `ফ্রেম ${idx}/${FRAMES_DATA.length} • ${frame.name}`;

        el("p-top").style.background = `linear-gradient(180deg, ${frame.topColor}, ${frame.midColor})`;
        el("p-top").style.borderBottomColor = frame.border;
        el("p-bottom").style.background = `linear-gradient(0deg, ${frame.topColor}, ${frame.midColor})`;
        el("p-bottom").style.borderTopColor = frame.border;

        el("p-badge").style.background = frame.badgeBg;
        el("p-badge").style.color = frame.badgeText;
        el("p-name").style.color = frame.nameColor;
        el("p-post").style.color = frame.titleColor;
        el("p-ornament").textContent = frame.ornament;
        el("p-ornament").style.color = frame.titleColor;
        el("p-b-title").style.color = frame.titleColor;
        el("p-b-area").style.color = frame.nameColor;
        el("p-b-sub").style.color = frame.titleColor;
        el("p-b-slogan").style.color = frame.badgeBg;

        if (frame.layout === "poster" && frame.posterBg) {
            el("p-center").style.background = `linear-gradient(180deg, ${frame.posterBg[0]} 0%, ${frame.posterBg[1]} 55%, ${frame.posterBg[2]} 100%)`;
            el("p-circle-portrait").style.borderColor = frame.ringColor;
            el("p-ribbon-name").style.background = frame.ribbonBg;
            el("p-ribbon-post").style.color = frame.titleColor;
        } else {
            el("p-center").style.background = "#1e293b";
        }
    }

    function syncTexts() {
        const name = el("input-name").value;
        const post = el("input-post").value;
        const area = el("input-area").value;
        const sub = el("input-sub").value;
        const slogan = el("input-slogan").value;
        const quote = el("input-quote").value;
        const call = el("input-call").value;
        const markaLabel = el("input-marka-name").value || "মার্কা";

        el("p-name").textContent = name;
        el("p-post").textContent = post;
        el("p-b-title").textContent = post;
        el("p-b-area").textContent = area;
        el("p-council").textContent = `আসন্ন ${area}`;
        el("p-b-sub").textContent = sub;
        el("p-b-slogan").textContent = slogan;
        el("p-quote-left").textContent = quote;
        el("p-call-right").textContent = call;
        el("p-ribbon-name").textContent = name;
        el("p-ribbon-post").textContent = post;
        el("p-marka-label").textContent = markaLabel;
    }

    ["input-name", "input-post", "input-area", "input-sub", "input-slogan", "input-quote", "input-call", "input-marka-name"]
        .forEach((id) => el(id).addEventListener("input", syncTexts));

    function updateTransforms() {
        const zoom = Number(el("slider-zoom").value);
        const y = Number(el("slider-y").value);
        const markaSize = Number(el("slider-marka-size").value);

        el("zoom-val").textContent = `${zoom}%`;
        el("y-val").textContent = `${y}px`;
        el("marka-size-val").textContent = `${markaSize}px`;

        if (campSrc) {
            el("p-camp-img").style.transform = `scale(${zoom / 100}) translateY(${y}px)`;
        }
        el("p-marka-badge").style.transform = `scale(${markaSize / 76})`;
        el("p-marka-badge").style.transformOrigin = "bottom left";
    }

    ["slider-zoom", "slider-y", "slider-marka-size"].forEach((id) => {
        el(id).addEventListener("input", updateTransforms);
    });

    function bindImageUpload(inputId, onLoad) {
        el(inputId).addEventListener("change", (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => onLoad(ev.target.result, file.name);
            reader.readAsDataURL(file);
        });
    }

    bindImageUpload("input-cand-img", (src, name) => {
        candSrc = src;
        el("p-cand-img").src = src;
        el("p-poster-cand").src = src;
        el("cand-file-name").textContent = name.slice(0, 10);
    });

    bindImageUpload("input-camp-img", (src, name) => {
        campSrc = src;
        el("p-camp-img").src = src;
        el("p-camp-img").style.display = "block";
        el("p-placeholder").style.display = "none";
        el("camp-file-name").textContent = name.slice(0, 10);
        updateTransforms();
    });

    bindImageUpload("input-marka-img", (src, name) => {
        markaSrc = src;
        el("p-marka-img").src = src;
        el("p-marka-img").style.display = "block";
        el("p-marka-icon").style.display = "none";
        el("marka-file-name").textContent = name.slice(0, 10);
    });

    function loadImage(src) {
        return new Promise((resolve) => {
            if (!src) return resolve(null);
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = src;
        });
    }

    async function exportHD() {
        const frame = getActiveFrame();
        const size = 1200;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        const [campImg, candImg, markaImg] = await Promise.all([
            loadImage(campSrc),
            loadImage(candSrc),
            loadImage(markaSrc)
        ]);

        if (frame.layout === "poster") {
            const bg = frame.posterBg || ["#fef9c3", "#fef08a", "#dcfce7"];
            const grad = ctx.createLinearGradient(0, 0, 0, size);
            grad.addColorStop(0, bg[0]);
            grad.addColorStop(0.55, bg[1]);
            grad.addColorStop(1, bg[2]);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);

            ctx.textAlign = "center";
            ctx.fillStyle = "#14532d";
            ctx.font = "700 32px 'Hind Siliguri'";
            ctx.fillText("বিসমিল্লাহির রাহমানির রাহিম", size / 2, 72);

            ctx.fillStyle = "#052e16";
            ctx.font = "700 46px 'Hind Siliguri'";
            ctx.fillText(`আসন্ন ${el("input-area").value}`, size / 2, 130);

            const boxes = ["নি", "র্বা", "চ", "নে"];
            boxes.forEach((ch, i) => {
                const bx = size / 2 - 140 + i * 72;
                ctx.fillStyle = i % 2 === 0 ? "#b91c1c" : "#15803d";
                ctx.fillRect(bx, 156, 66, 56);
                ctx.fillStyle = "#fff";
                ctx.font = "700 34px 'Hind Siliguri'";
                ctx.fillText(ch, bx + 33, 196);
            });

            // Circle portrait
            const cx = size / 2, cy = 580, r = 210;
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
            ctx.fillStyle = frame.ringColor || "#14532d";
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = "#fff";
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
            if (candImg) ctx.drawImage(candImg, cx - r, cy - r, r * 2, r * 2);
            ctx.restore();

            ctx.fillStyle = "#052e16";
            ctx.font = "700 30px 'Hind Siliguri'";
            ctx.textAlign = "left";
            ctx.fillText(el("input-quote").value, 48, 560, 310);

            ctx.textAlign = "right";
            ctx.fillText(el("input-call").value, size - 48, 560, 310);

            ctx.textAlign = "center";
            ctx.fillStyle = frame.ribbonBg || "#991b1b";
            ctx.fillRect(280, 830, 640, 86);
            ctx.fillStyle = "#fff";
            ctx.font = "700 56px 'Hind Siliguri'";
            ctx.fillText(el("input-name").value, size / 2, 892);

            ctx.fillStyle = "#fff";
            ctx.fillRect(420, 926, 360, 68);
            ctx.fillStyle = "#15803d";
            ctx.font = "700 42px 'Hind Siliguri'";
            ctx.fillText(el("input-post").value, size / 2, 974);
        } else {
            const topH = 250, botH = 270, midH = size - topH - botH;
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(0, topH, size, midH);

            if (campImg) {
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, topH, size, midH);
                ctx.clip();
                const zoom = Number(el("slider-zoom").value) / 100;
                const yOff = Number(el("slider-y").value) * (size / 330);
                const scale = Math.max(size / campImg.naturalWidth, midH / campImg.naturalHeight) * zoom;
                const dw = campImg.naturalWidth * scale;
                const dh = campImg.naturalHeight * scale;
                ctx.drawImage(campImg, (size - dw) / 2, topH + (midH - dh) / 2 + yOff, dw, dh);
                ctx.restore();
            }

            const topGrad = ctx.createLinearGradient(0, 0, 0, topH);
            topGrad.addColorStop(0, frame.topColor);
            topGrad.addColorStop(1, frame.midColor);
            ctx.fillStyle = topGrad;
            ctx.fillRect(0, 0, size, topH);
            ctx.fillStyle = frame.border;
            ctx.fillRect(0, topH - 7, size, 7);

            const botGrad = ctx.createLinearGradient(0, size - botH, 0, size);
            botGrad.addColorStop(0, frame.midColor);
            botGrad.addColorStop(1, frame.topColor);
            ctx.fillStyle = botGrad;
            ctx.fillRect(0, size - botH, size, botH);
            ctx.fillStyle = frame.border;
            ctx.fillRect(0, size - botH, size, 7);

            ctx.textAlign = "center";
            ctx.fillStyle = frame.nameColor;
            ctx.font = "700 58px 'Hind Siliguri'";
            ctx.fillText(el("input-name").value, size / 2 - 20, 118);
            ctx.fillStyle = frame.titleColor;
            ctx.font = "700 30px 'Hind Siliguri'";
            ctx.fillText(el("input-post").value, size / 2 - 20, 170);

            const cx = size - 125, cy = 115, r = 74;
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
            ctx.fillStyle = frame.border;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = "#fff";
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
            if (candImg) ctx.drawImage(candImg, cx - r, cy - r, r * 2, r * 2);
            ctx.restore();

            const bY = size - botH;
            ctx.fillStyle = frame.titleColor;
            ctx.font = "700 24px 'Hind Siliguri'";
            ctx.fillText(frame.ornament, size / 2, bY + 42);
            ctx.fillStyle = frame.titleColor;
            ctx.font = "700 44px 'Hind Siliguri'";
            ctx.fillText(el("input-post").value, size / 2, bY + 98);
            ctx.fillStyle = frame.nameColor;
            ctx.font = "700 38px 'Hind Siliguri'";
            ctx.fillText(el("input-area").value, size / 2, bY + 152);
            ctx.fillStyle = frame.titleColor;
            ctx.font = "600 28px 'Hind Siliguri'";
            ctx.fillText(el("input-sub").value, size / 2, bY + 198);
            ctx.fillStyle = frame.badgeBg;
            ctx.font = "700 24px 'Hind Siliguri'";
            ctx.fillText(el("input-slogan").value, size / 2, bY + 242);
        }

        if (frame.layout === "marka" || frame.layout === "poster") {
            const mSize = Number(el("slider-marka-size").value) * 2.2;
            const mx = 48, my = size - (frame.layout === "poster" ? 190 : 370);
            ctx.fillStyle = "rgba(255,255,255,0.96)";
            ctx.strokeStyle = frame.border;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.roundRect(mx, my, mSize + 150, mSize + 24, 18);
            ctx.fill();
            ctx.stroke();

            if (markaImg) {
                ctx.drawImage(markaImg, mx + 14, my + 12, mSize, mSize);
            }
            ctx.fillStyle = "#064e3b";
            ctx.font = "700 34px 'Hind Siliguri'";
            ctx.textAlign = "left";
            ctx.fillText(el("input-marka-name").value || "মার্কা", mx + mSize + 28, my + mSize / 2 + 16);
        }

        const a = document.createElement("a");
        a.download = `${frame.id}_${Date.now()}.png`;
        a.href = canvas.toDataURL("image/png");
        a.click();
    }

    el("download-btn").addEventListener("click", exportHD);
    el("quick-download-btn").addEventListener("click", exportHD);

    el("reset-btn").addEventListener("click", () => {
        el("input-name").value = "মহিউদ্দিন সেলিম";
        el("input-post").value = "চেয়ারম্যান পদপ্রার্থী";
        el("input-area").value = "৯নং শুভরপুর ইউনিয়ন পরিষদ";
        el("input-sub").value = "ওয়ার্ড নং: ০৩, গ্রাম: জগন্নথ সোনাপুর, জয়চাঁদপুর";
        el("input-slogan").value = "প্রচারণায়: এলাকাবাসী";
        el("input-quote").value = "“আল্লাহর আইন চাই, সৎ লোকের শাসন চাই”";
        el("input-call").value = "চলো একসাথে গড়ি শুভপুর ইউনিয়ন";
        el("input-marka-name").value = "মার্কা";
        el("slider-zoom").value = 100;
        el("slider-y").value = 0;
        el("slider-marka-size").value = 76;
        syncTexts();
        updateTransforms();
    });

    renderFramesPage();
    applyFrame(getActiveFrame());
    syncTexts();
    updateTransforms();

    // 

    // counter logic start
    const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxrPRrwdcyTjj-2n5Y4wvRbydrBEfYVT-5czpMEUpk3hf0Tm1_uBsMcMQCk1Ek7FEPq/exec';
    const SHEET_TAB = 'election_frame'; // নতুন ট্যাবের নাম
    const counterEl = document.getElementById('genCounter');

    function getDeviceType() {
        const ua = navigator.userAgent || '';
        if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
        if (/Android/i.test(ua)) return 'Android';
        return 'Desktop';
    }

    function renderCount(total) {
        if (!counterEl) return;
        const bnTotal = Number(total || 0).toLocaleString('bn-BD');
        counterEl.textContent = `মোট ফ্রেম তৈরি হয়েছে: ${bnTotal}টি`;
    }

    async function loadSheetCount() {
        try {
            // GET রিকোয়েস্টে ?sheet=election_frame পাঠানো হচ্ছে
            const url = `${SHEET_ENDPOINT}?sheet=${encodeURIComponent(SHEET_TAB)}&t=${Date.now()}`;
            const res = await fetch(url, { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            if (data && typeof data.total === 'number') {
                renderCount(data.total);
            }
        } catch (_) { }
    }

    async function trackToSheet(action = 'download_final', frameId = '') {
        const now = Date.now();
        const last = Number(sessionStorage.getItem('last_sheet_gen_ts') || 0);
        if (now - last < 2500) return;
        sessionStorage.setItem('last_sheet_gen_ts', String(now));

        const body = JSON.stringify({
            sheet: SHEET_TAB, // POST ডেটাতেও ট্যাবের নাম পাঠানো হচ্ছে
            action,
            frame_id: String(frameId || ''),
            device_type: getDeviceType(),
            page_url: location.href
        });

        try {
            await fetch(SHEET_ENDPOINT, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body
            });
            setTimeout(loadSheetCount, 1200);
        } catch (_) { }
    }
    // counter logic end
});