document.addEventListener("DOMContentLoaded", () => {
    const PAGE_SIZE = 10;
    const SHEET_ENDPOINT = "https://script.google.com/macros/s/AKfycbxrPRrwdcyTjj-2n5Y4wvRbydrBEfYVT-5czpMEUpk3hf0Tm1_uBsMcMQCk1Ek7FEPq/exec";
    const SHEET_TAB = "Election_Frame";
    const CACHE_KEY = "election_frame_total_downloads_v1";

    let currentFilter = "all";
    let currentPage = 1;
    let activeFrameId = typeof FRAMES_DATA !== "undefined" && FRAMES_DATA.length ? FRAMES_DATA[0].id : "frame-1";

    let candSrc = "";
    let campSrc = "";
    let markaSrc = "";

    const transforms = {
        camp: { x: 0, y: 0, scale: 1 },
        cand: { x: 0, y: 0, scale: 1 },
        marka: { x: 0, y: 0, scale: 1 },
        name: { x: 0, y: 0, scale: 1 },
        post: { x: 0, y: 0, scale: 1 },
        area: { x: 0, y: 0, scale: 1 },
        sub: { x: 0, y: 0, scale: 1 },
        slogan: { x: 0, y: 0, scale: 1 },
        quote: { x: 0, y: 0, scale: 1 },
        call: { x: 0, y: 0, scale: 1 },
        ornament: { x: 0, y: 0, scale: 1 }
    };

    const visibility = {
        name: true,
        post: true,
        area: true,
        sub: true,
        slogan: true,
        quote: true,
        call: true,
        marka: true,
        ornament: true
    };

    let activeTransformTarget = "camp";
    const el = (id) => document.getElementById(id);

    const DEFAULT_TEXTS = {
        name: "মহিউদ্দিন সেলিম",
        post: "চেয়ারম্যান পদপ্রার্থী",
        area: "৯নং শুভপুর ইউনিয়ন পরিষদ",
        sub: "ওয়ার্ড নং: ০৩, গ্রাম: জগন্নাথ সোনাপুর, জয়চাঁদপুর",
        slogan: "প্রচারণায়: এলাকাবাসী",
        quote: "“আল্লাহর আইন চাই, সৎ লোকের শাসন চাই”",
        call: "চলো একসাথে গড়ি শুভপুর ইউনিয়ন (৩নং ওয়ার্ড)",
        markaName: "মার্কা"
    };

    const DEFAULT_CAND_SVG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23e2e8f0'/><circle cx='50' cy='38' r='22' fill='%2364748b'/><path d='M18 92 C18 64, 82 64, 82 92 Z' fill='%2364748b'/></svg>";

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    // প্রতি লাইনে ঠিক ৩ শব্দ করে ভেঙে দেয়
    function wrapByWords(text, wordsPerLine = 3) {
        const words = String(text || "").trim().split(/\s+/).filter(Boolean);
        if (!words.length) return "";
        const lines = [];
        for (let i = 0; i < words.length; i += wordsPerLine) {
            lines.push(words.slice(i, i + wordsPerLine).join(" "));
        }
        return lines.join("\n");
    }

    function detectDeviceType() {
        const ua = navigator.userAgent || "";
        if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
        if (/Android/i.test(ua)) return "Android";
        if (/tablet|ipad|playbook|silk/i.test(ua)) return "tablet";
        if (/mobi|blackberry|iemobile|opera mini/i.test(ua)) return "mobile";
        return "Desktop";
    }

    function renderDownloadCount(count) {
        const target = el("total-download-count") || el("genCounter");
        if (!target) return;
        const num = Number(count || 0);
        const bn = Number.isFinite(num) ? num.toLocaleString("bn-BD") : "০";
        target.textContent = target.id === "genCounter" ? `মোট ফ্রেম তৈরি হয়েছে: ${bn}টি` : bn;
    }

    async function loadSheetCount() {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached !== null) renderDownloadCount(cached);
        try {
            const url = `${SHEET_ENDPOINT}?sheet=${encodeURIComponent(SHEET_TAB)}&t=${Date.now()}`;
            const res = await fetch(url, { cache: "no-store" });
            if (!res.ok) return;
            const data = await res.json();
            const total = typeof data?.total === "number"
                ? data.total
                : (typeof data?.totalDownloads === "number" ? data.totalDownloads : null);
            if (data && data.ok !== false && total !== null) {
                localStorage.setItem(CACHE_KEY, String(total));
                renderDownloadCount(total);
            }
        } catch (_) { }
    }

    async function trackToSheet(action = "download_final", frameId = "") {
        const now = Date.now();
        const last = Number(sessionStorage.getItem("last_sheet_gen_ts") || 0);
        if (now - last < 2000) return;
        sessionStorage.setItem("last_sheet_gen_ts", String(now));

        if (action === "download_final" || action === "download") {
            const nextCount = Number(localStorage.getItem(CACHE_KEY) || 0) + 1;
            localStorage.setItem(CACHE_KEY, String(nextCount));
            renderDownloadCount(nextCount);
        }

        const payload = {
            sheet: SHEET_TAB,
            timestamp: new Date().toISOString(),
            action,
            frame_id: String(frameId || getActiveFrame().id || ""),
            device_type: detectDeviceType(),
            page_url: location.href
        };

        try {
            await fetch(SHEET_ENDPOINT, {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(payload)
            });
            setTimeout(loadSheetCount, 1400);
        } catch (_) { }
    }

    document.querySelectorAll(".nav-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
            document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
            btn.classList.add("active");
            el(btn.dataset.target)?.classList.add("active");
        });
    });

    document.querySelectorAll(".pill[data-filter]").forEach((pill) => {
        pill.addEventListener("click", () => {
            document.querySelectorAll(".pill[data-filter]").forEach((p) => p.classList.remove("active"));
            pill.classList.add("active");
            currentFilter = pill.dataset.filter;
            currentPage = 1;
            renderFramesPage();
        });
    });

    el("prev-page-btn")?.addEventListener("click", () => {
        if (currentPage > 1) { currentPage--; renderFramesPage(); }
    });

    el("next-page-btn")?.addEventListener("click", () => {
        const total = Math.max(1, Math.ceil(getFilteredFrames().length / PAGE_SIZE));
        if (currentPage < total) { currentPage++; renderFramesPage(); }
    });

    function getFilteredFrames() {
        if (typeof FRAMES_DATA === "undefined") return [];
        if (currentFilter === "all") return FRAMES_DATA;
        return FRAMES_DATA.filter((f) => f.category === currentFilter);
    }

    function getActiveFrame() {
        if (typeof FRAMES_DATA === "undefined" || !FRAMES_DATA.length) {
            return { id: "frame-1", name: "ক্ল্যাসিক গ্রিন গোল্ড", layout: "banner", topColor: "#053316", midColor: "#0b4a22", border: "#d4af37", nameColor: "#ffffff", titleColor: "#fef08a", badgeBg: "#fbbf24", badgeText: "#053316", ornament: "✦ নির্বাচনী প্রচার ✦" };
        }
        return FRAMES_DATA.find((f) => f.id === activeFrameId) || FRAMES_DATA[0];
    }

    function renderFramesPage() {
        const grid = el("frames-grid");
        if (!grid) return;
        const list = getFilteredFrames();
        const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
        if (currentPage > totalPages) currentPage = totalPages;
        const slice = list.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

        grid.innerHTML = "";
        slice.forEach((frame) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = `frame-card ${frame.id === activeFrameId ? "active" : ""}`;
            card.innerHTML = `<div class="frame-swatch" style="background:linear-gradient(135deg, ${frame.topColor}, ${frame.midColor}); border-bottom-color:${frame.border};"></div><span>${frame.name}</span>`;
            card.addEventListener("click", () => {
                activeFrameId = frame.id;
                applyFrame(frame);
                renderFramesPage();
            });
            grid.appendChild(card);
        });

        if (el("page-indicator")) el("page-indicator").textContent = `পৃষ্ঠা ${currentPage}/${totalPages}`;
    }

    function applyFrame(frame) {
        const poster = el("live-poster");
        if (!poster) return;
        poster.classList.remove("layout-banner", "layout-poster", "layout-marka");
        poster.classList.add(`layout-${frame.layout || "banner"}`);

        const totalFrames = typeof FRAMES_DATA !== "undefined" ? FRAMES_DATA.length : 1;
        const idx = typeof FRAMES_DATA !== "undefined" ? Math.max(1, FRAMES_DATA.findIndex((f) => f.id === frame.id) + 1) : 1;
        if (el("active-frame-label")) el("active-frame-label").textContent = `ফ্রেম ${idx}/${totalFrames} • ${frame.name}`;

        if (el("p-top")) {
            el("p-top").style.background = `linear-gradient(180deg, ${frame.topColor}, ${frame.midColor})`;
            el("p-top").style.borderBottomColor = frame.border;
        }
        if (el("p-bottom")) {
            el("p-bottom").style.background = `linear-gradient(0deg, ${frame.topColor}, ${frame.midColor})`;
            el("p-bottom").style.borderTopColor = frame.border;
        }
        if (el("p-badge")) {
            el("p-badge").style.background = frame.badgeBg;
            el("p-badge").style.color = frame.badgeText;
        }
        if (el("p-name")) el("p-name").style.color = frame.nameColor;
        if (el("p-post")) el("p-post").style.color = frame.titleColor;
        if (el("p-ornament")) {
            el("p-ornament").textContent = frame.ornament;
            el("p-ornament").style.color = frame.titleColor;
        }
        if (el("p-b-title")) el("p-b-title").style.color = frame.titleColor;
        if (el("p-b-area")) el("p-b-area").style.color = frame.nameColor;
        if (el("p-b-sub")) el("p-b-sub").style.color = frame.titleColor;
        if (el("p-b-slogan")) el("p-b-slogan").style.color = frame.badgeBg;

        if (frame.layout === "poster" && frame.posterBg) {
            if (el("p-center")) el("p-center").style.background = `linear-gradient(180deg, ${frame.posterBg[0]} 0%, ${frame.posterBg[1]} 55%, ${frame.posterBg[2]} 100%)`;
            if (el("p-circle-portrait")) el("p-circle-portrait").style.borderColor = frame.ringColor || frame.border;
            if (el("p-ribbon-name")) el("p-ribbon-name").style.background = frame.ribbonBg || "#991b1b";
            if (el("p-ribbon-post")) el("p-ribbon-post").style.color = frame.titleColor;
        } else if (el("p-center")) {
            el("p-center").style.background = "#1e293b";
        }
    }

    function applyVisibility() {
        const map = {
            name: ["p-name", "p-ribbon-name"],
            post: ["p-post", "p-b-title", "p-ribbon-post"],
            area: ["p-b-area", "p-council"],
            sub: ["p-b-sub"],
            slogan: ["p-b-slogan"],
            quote: ["p-quote-left"],
            call: ["p-call-right"],
            marka: ["p-marka-badge"],
            ornament: ["p-ornament"]
        };
        Object.entries(map).forEach(([key, ids]) => {
            const shown = visibility[key] !== false;
            ids.forEach((id) => el(id)?.classList.toggle("is-hidden-content", !shown));
        });
    }

    function syncTexts() {
        const name = el("input-name")?.value ?? DEFAULT_TEXTS.name;
        const post = el("input-post")?.value ?? DEFAULT_TEXTS.post;
        const area = el("input-area")?.value ?? DEFAULT_TEXTS.area;
        const sub = el("input-sub")?.value ?? DEFAULT_TEXTS.sub;
        const slogan = el("input-slogan")?.value ?? DEFAULT_TEXTS.slogan;
        const quoteWrapped = wrapByWords(el("input-quote")?.value ?? DEFAULT_TEXTS.quote, 3);
        const callWrapped = wrapByWords(el("input-call")?.value ?? DEFAULT_TEXTS.call, 3);
        const markaLabel = (el("input-marka-name")?.value || DEFAULT_TEXTS.markaName).trim();

        if (el("p-name")) el("p-name").textContent = name;
        if (el("p-post")) el("p-post").textContent = post;
        if (el("p-b-title")) el("p-b-title").textContent = post;
        if (el("p-b-area")) el("p-b-area").textContent = area;
        if (el("p-council")) el("p-council").textContent = `আসন্ন ${area}`;
        if (el("p-b-sub")) el("p-b-sub").textContent = sub;
        if (el("p-b-slogan")) el("p-b-slogan").textContent = slogan;
        if (el("p-quote-left")) el("p-quote-left").textContent = quoteWrapped;
        if (el("p-call-right")) el("p-call-right").textContent = callWrapped;
        if (el("p-ribbon-name")) el("p-ribbon-name").textContent = name;
        if (el("p-ribbon-post")) el("p-ribbon-post").textContent = post;
        if (el("p-marka-label")) el("p-marka-label").textContent = markaLabel;
        applyVisibility();
    }

    ["input-name", "input-post", "input-area", "input-sub", "input-slogan", "input-quote", "input-call", "input-marka-name"]
        .forEach((id) => el(id)?.addEventListener("input", syncTexts));

    document.querySelectorAll(".toggle-content").forEach((chk) => {
        chk.addEventListener("change", () => {
            visibility[chk.dataset.key] = chk.checked;
            applyVisibility();
        });
    });

    function syncTargetUI() {
        const t = transforms[activeTransformTarget] || { x: 0, y: 0, scale: 1 };
        if (el("slider-target-zoom")) el("slider-target-zoom").value = Math.round(t.scale * 100);
        if (el("target-zoom-val")) el("target-zoom-val").textContent = `${Math.round(t.scale * 100)}%`;
    }

    function applyAllTransforms() {
        if (campSrc && el("p-camp-img")) {
            const t = transforms.camp;
            el("p-camp-img").style.transform = `translate(${t.x}px, ${t.y}px) scale(${t.scale})`;
        }

        const candT = transforms.cand;
        if (el("p-cand-img")) el("p-cand-img").style.transform = `translate(${candT.x}px, ${candT.y}px) scale(${candT.scale})`;
        if (el("p-poster-cand")) el("p-poster-cand").style.transform = `translate(${candT.x}px, ${candT.y}px) scale(${candT.scale})`;

        const markaT = transforms.marka;
        const markaBase = Number(el("slider-marka-size")?.value || 76) / 76;
        if (el("p-marka-badge")) {
            el("p-marka-badge").style.transformOrigin = "bottom left";
            el("p-marka-badge").style.transform = `translate(${markaT.x}px, ${markaT.y}px) scale(${markaBase * markaT.scale})`;
        }

        document.querySelectorAll("[data-drag-key]").forEach((node) => {
            const key = node.dataset.dragKey;
            const t = transforms[key];
            if (!t) return;
            node.style.transform = `translate(${t.x}px, ${t.y}px) scale(${t.scale})`;
        });
    }

    function setTransformTarget(targetKey) {
        activeTransformTarget = targetKey;
        document.querySelectorAll("#transform-target-pills .pill").forEach((pill) => {
            pill.classList.toggle("active", pill.dataset.target === targetKey);
        });
        syncTargetUI();
    }

    function bindDrag(element, targetKey) {
        if (!element) return;
        let dragging = false, startX = 0, startY = 0, origX = 0, origY = 0;

        element.addEventListener("pointerdown", (e) => {
            e.stopPropagation();
            setTransformTarget(targetKey);
            dragging = true;
            startX = e.clientX;
            startY = e.clientY;
            origX = transforms[targetKey].x;
            origY = transforms[targetKey].y;
            element.setPointerCapture?.(e.pointerId);
        });

        element.addEventListener("pointermove", (e) => {
            if (!dragging) return;
            transforms[targetKey].x = clamp(origX + (e.clientX - startX), -160, 160);
            transforms[targetKey].y = clamp(origY + (e.clientY - startY), -160, 160);
            applyAllTransforms();
        });

        const stopDrag = () => { dragging = false; };
        element.addEventListener("pointerup", stopDrag);
        element.addEventListener("pointercancel", stopDrag);
    }

    document.querySelectorAll("#transform-target-pills .pill").forEach((pill) => {
        pill.addEventListener("click", () => setTransformTarget(pill.dataset.target));
    });

    el("btn-align-left")?.addEventListener("click", () => { transforms[activeTransformTarget].x = -70; applyAllTransforms(); });
    el("btn-align-center")?.addEventListener("click", () => { transforms[activeTransformTarget].x = 0; applyAllTransforms(); });
    el("btn-align-right")?.addEventListener("click", () => { transforms[activeTransformTarget].x = 70; applyAllTransforms(); });

    el("slider-target-zoom")?.addEventListener("input", (e) => {
        transforms[activeTransformTarget].scale = clamp(Number(e.target.value) / 100, 0.5, 2.6);
        syncTargetUI();
        applyAllTransforms();
    });

    el("btn-zoom-in")?.addEventListener("click", () => {
        transforms[activeTransformTarget].scale = clamp(transforms[activeTransformTarget].scale + 0.12, 0.5, 2.6);
        syncTargetUI();
        applyAllTransforms();
    });

    el("btn-zoom-out")?.addEventListener("click", () => {
        transforms[activeTransformTarget].scale = clamp(transforms[activeTransformTarget].scale - 0.12, 0.5, 2.6);
        syncTargetUI();
        applyAllTransforms();
    });

    el("btn-center-target")?.addEventListener("click", () => {
        transforms[activeTransformTarget] = { x: 0, y: 0, scale: 1 };
        syncTargetUI();
        applyAllTransforms();
    });

    bindDrag(el("p-center"), "camp");
    bindDrag(el("p-cand-img"), "cand");
    bindDrag(el("p-circle-portrait"), "cand");
    bindDrag(el("p-marka-badge"), "marka");
    document.querySelectorAll("[data-drag-key]").forEach((node) => bindDrag(node, node.dataset.dragKey));

    function bindImageUpload(inputId, onLoad) {
        el(inputId)?.addEventListener("change", (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => onLoad(ev.target.result, file.name);
            reader.readAsDataURL(file);
        });
    }

    bindImageUpload("input-cand-img", (src, name) => {
        candSrc = src;
        if (el("p-cand-img")) el("p-cand-img").src = src;
        if (el("p-poster-cand")) el("p-poster-cand").src = src;
        if (el("cand-file-name")) el("cand-file-name").textContent = name.slice(0, 10);
        applyAllTransforms();
    });

    bindImageUpload("input-camp-img", (src, name) => {
        campSrc = src;
        if (el("p-camp-img")) { el("p-camp-img").src = src; el("p-camp-img").style.display = "block"; }
        if (el("p-placeholder")) el("p-placeholder").style.display = "none";
        if (el("camp-file-name")) el("camp-file-name").textContent = name.slice(0, 10);
        applyAllTransforms();
    });

    bindImageUpload("input-marka-img", (src, name) => {
        markaSrc = src;
        if (el("p-marka-img")) { el("p-marka-img").src = src; el("p-marka-img").style.display = "block"; }
        if (el("p-marka-icon")) el("p-marka-icon").style.display = "none";
        if (el("marka-file-name")) el("marka-file-name").textContent = name.slice(0, 10);
        applyAllTransforms();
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

    function drawLines(ctx, text, x, y, lineHeight) {
        const lines = String(text || "").split("\n");
        lines.forEach((line, idx) => ctx.fillText(line, x, y + idx * lineHeight));
    }

    function drawTransformedCircleImage(ctx, img, cx, cy, r, t) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
        ctx.fillStyle = getActiveFrame().border || "#fbbf24";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

        if (img) {
            const ratio = Math.max((r * 2) / img.naturalWidth, (r * 2) / img.naturalHeight);
            const dw = img.naturalWidth * ratio * t.scale;
            const dh = img.naturalHeight * ratio * t.scale;
            ctx.drawImage(img, cx - dw / 2 + t.x * 2.4, cy - dh / 2 + t.y * 2.4, dw, dh);
        }
        ctx.restore();
    }

    async function exportHD() {
        if (document.fonts?.ready) await document.fonts.ready;

        const frame = getActiveFrame();
        const size = 1200;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        const [campImg, candImg, markaImg] = await Promise.all([loadImage(campSrc), loadImage(candSrc), loadImage(markaSrc)]);

        const name = el("input-name")?.value ?? DEFAULT_TEXTS.name;
        const post = el("input-post")?.value ?? DEFAULT_TEXTS.post;
        const area = el("input-area")?.value ?? DEFAULT_TEXTS.area;
        const sub = el("input-sub")?.value ?? DEFAULT_TEXTS.sub;
        const slogan = el("input-slogan")?.value ?? DEFAULT_TEXTS.slogan;
        const quoteWrapped = wrapByWords(el("input-quote")?.value ?? DEFAULT_TEXTS.quote, 3);
        const callWrapped = wrapByWords(el("input-call")?.value ?? DEFAULT_TEXTS.call, 3);
        const markaLabel = (el("input-marka-name")?.value || DEFAULT_TEXTS.markaName).trim();

        if (frame.layout === "poster") {
            const bg = frame.posterBg || ["#fef9c3", "#fef08a", "#dcfce7"];
            const grad = ctx.createLinearGradient(0, 0, 0, size);
            grad.addColorStop(0, bg[0]); grad.addColorStop(0.55, bg[1]); grad.addColorStop(1, bg[2]);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);

            ctx.textAlign = "center";
            ctx.fillStyle = "#14532d";
            ctx.font = "700 32px 'Hind Siliguri', sans-serif";
            ctx.fillText("বিসমিল্লাহির রাহমানির রাহিম", size / 2, 72);

            if (visibility.area) {
                ctx.fillStyle = "#052e16";
                ctx.font = "700 46px 'Hind Siliguri', sans-serif";
                ctx.fillText(`আসন্ন ${area}`, size / 2 + transforms.area.x * 2.4, 130 + transforms.area.y * 2.4);
            }

            ["নি", "র্বা", "চ", "নে"].forEach((ch, i) => {
                const bx = size / 2 - 140 + i * 72;
                ctx.fillStyle = i % 2 === 0 ? "#b91c1c" : "#15803d";
                ctx.fillRect(bx, 156, 66, 56);
                ctx.fillStyle = "#fff";
                ctx.font = "700 34px 'Hind Siliguri', sans-serif";
                ctx.fillText(ch, bx + 33, 196);
            });

            drawTransformedCircleImage(ctx, candImg, size / 2, 580, 210, transforms.cand);

            ctx.fillStyle = "#052e16";
            ctx.font = "700 30px 'Hind Siliguri', sans-serif";
            if (visibility.quote) {
                ctx.textAlign = "center";
                drawLines(ctx, quoteWrapped, 200 + transforms.quote.x * 2.4, 520 + transforms.quote.y * 2.4, 42);
            }
            if (visibility.call) {
                ctx.textAlign = "center";
                drawLines(ctx, callWrapped, size - 200 + transforms.call.x * 2.4, 520 + transforms.call.y * 2.4, 42);
            }

            ctx.textAlign = "center";
            if (visibility.name) {
                ctx.fillStyle = frame.ribbonBg || "#991b1b";
                ctx.fillRect(280 + transforms.name.x * 2.4, 830, 640, 86);
                ctx.fillStyle = "#fff";
                ctx.font = "700 56px 'Hind Siliguri', sans-serif";
                ctx.fillText(name, size / 2 + transforms.name.x * 2.4, 892 + transforms.name.y * 2.4);
            }
            if (visibility.post) {
                ctx.fillStyle = "#fff";
                ctx.fillRect(420 + transforms.post.x * 2.4, 926, 360, 68);
                ctx.fillStyle = "#15803d";
                ctx.font = "700 42px 'Hind Siliguri', sans-serif";
                ctx.fillText(post, size / 2 + transforms.post.x * 2.4, 974 + transforms.post.y * 2.4);
            }
        } else {
            const topH = 250, botH = 270, midH = size - topH - botH;
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(0, topH, size, midH);

            if (campImg) {
                ctx.save();
                ctx.beginPath(); ctx.rect(0, topH, size, midH); ctx.clip();
                const t = transforms.camp;
                const scale = Math.max(size / campImg.naturalWidth, midH / campImg.naturalHeight) * t.scale;
                const dw = campImg.naturalWidth * scale, dh = campImg.naturalHeight * scale;
                ctx.drawImage(campImg, (size - dw) / 2 + t.x * 2.4, topH + (midH - dh) / 2 + t.y * 2.4, dw, dh);
                ctx.restore();
            }

            const topGrad = ctx.createLinearGradient(0, 0, 0, topH);
            topGrad.addColorStop(0, frame.topColor); topGrad.addColorStop(1, frame.midColor);
            ctx.fillStyle = topGrad; ctx.fillRect(0, 0, size, topH);
            ctx.fillStyle = frame.border; ctx.fillRect(0, topH - 7, size, 7);

            const botGrad = ctx.createLinearGradient(0, size - botH, 0, size);
            botGrad.addColorStop(0, frame.midColor); botGrad.addColorStop(1, frame.topColor);
            ctx.fillStyle = botGrad; ctx.fillRect(0, size - botH, size, botH);
            ctx.fillStyle = frame.border; ctx.fillRect(0, size - botH, size, 7);

            ctx.textAlign = "center";
            if (visibility.name) {
                ctx.fillStyle = frame.nameColor;
                ctx.font = "700 58px 'Hind Siliguri', sans-serif";
                ctx.fillText(name, size / 2 - 20 + transforms.name.x * 2.4, 118 + transforms.name.y * 2.4);
            }
            if (visibility.post) {
                ctx.fillStyle = frame.titleColor;
                ctx.font = "700 30px 'Hind Siliguri', sans-serif";
                ctx.fillText(post, size / 2 - 20 + transforms.post.x * 2.4, 170 + transforms.post.y * 2.4);
            }

            drawTransformedCircleImage(ctx, candImg, size - 125, 115, 74, transforms.cand);

            const bY = size - botH;
            if (visibility.ornament) {
                ctx.fillStyle = frame.titleColor;
                ctx.font = "700 24px 'Hind Siliguri', sans-serif";
                ctx.fillText(frame.ornament, size / 2 + transforms.ornament.x * 2.4, bY + 42 + transforms.ornament.y * 2.4);
            }
            if (visibility.post) {
                ctx.fillStyle = frame.titleColor;
                ctx.font = "700 44px 'Hind Siliguri', sans-serif";
                ctx.fillText(post, size / 2 + transforms.post.x * 2.4, bY + 98 + transforms.post.y * 2.4);
            }
            if (visibility.area) {
                ctx.fillStyle = frame.nameColor;
                ctx.font = "700 38px 'Hind Siliguri', sans-serif";
                ctx.fillText(area, size / 2 + transforms.area.x * 2.4, bY + 152 + transforms.area.y * 2.4);
            }
            if (visibility.sub) {
                ctx.fillStyle = frame.titleColor;
                ctx.font = "600 28px 'Hind Siliguri', sans-serif";
                ctx.fillText(sub, size / 2 + transforms.sub.x * 2.4, bY + 198 + transforms.sub.y * 2.4);
            }
            if (visibility.slogan) {
                ctx.fillStyle = frame.badgeBg;
                ctx.font = "700 24px 'Hind Siliguri', sans-serif";
                ctx.fillText(slogan, size / 2 + transforms.slogan.x * 2.4, bY + 242 + transforms.slogan.y * 2.4);
            }
        }

        if ((frame.layout === "marka" || frame.layout === "poster") && visibility.marka) {
            const mt = transforms.marka;
            const mSize = Number(el("slider-marka-size")?.value || 76) * 2.1 * mt.scale;
            const mx = 48 + mt.x * 2.4;
            const my = size - (frame.layout === "poster" ? 190 : 370) + mt.y * 2.4;

            ctx.fillStyle = "rgba(255,255,255,0.96)";
            ctx.strokeStyle = frame.border;
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.roundRect(mx, my, mSize + 165, mSize + 24, 18); ctx.fill(); ctx.stroke();

            if (markaImg) ctx.drawImage(markaImg, mx + 14, my + 12, mSize, mSize);
            ctx.fillStyle = "#064e3b";
            ctx.font = "700 34px 'Hind Siliguri', sans-serif";
            ctx.textAlign = "left";
            ctx.fillText(markaLabel, mx + mSize + 28, my + mSize / 2 + 16);
        }

        const a = document.createElement("a");
        a.download = `${frame.id}_${Date.now()}.png`;
        a.href = canvas.toDataURL("image/png");
        a.click();
        trackToSheet("download_final", frame.id);
    }

    el("download-btn")?.addEventListener("click", exportHD);
    el("quick-download-btn")?.addEventListener("click", exportHD);

    el("reset-btn")?.addEventListener("click", () => {
        Object.keys(visibility).forEach((k) => { visibility[k] = true; });
        document.querySelectorAll(".toggle-content").forEach((chk) => { chk.checked = true; });
        Object.keys(transforms).forEach((k) => { transforms[k] = { x: 0, y: 0, scale: 1 }; });
        applyVisibility();
        syncTexts();
        syncTargetUI();
        applyAllTransforms();
    });

    renderFramesPage();
    applyFrame(getActiveFrame());
    syncTexts();
    syncTargetUI();
    applyAllTransforms();
    loadSheetCount();
});