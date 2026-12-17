(() => {
	const KEY = 42;
	const PAYLOAD = [
		71, 67, 73, 66, 75, 79, 70, 106, 71, 67, 73, 66, 75,
		79, 70, 72, 79, 88, 94, 89, 73, 66, 4, 73, 69, 71,
	];

	function decodeAddress() {
		return PAYLOAD.map((code) => String.fromCharCode(code ^ KEY)).join("");
	}

	async function copyText(text) {
		if (navigator.clipboard && window.isSecureContext) {
			await navigator.clipboard.writeText(text);
			return;
		}
		const input = document.createElement("textarea");
		input.value = text;
		input.setAttribute("readonly", "");
		input.style.position = "fixed";
		input.style.opacity = "0";
		document.body.appendChild(input);
		input.select();
		document.execCommand("copy");
		document.body.removeChild(input);
	}

	function downloadVCard() {
		const email = decodeAddress();
		const lines = [
			"BEGIN:VCARD",
			"VERSION:3.0",
			"N:Bertsch;Michael;;;",
			"FN:Dipl.-Ing. Michael Bertsch",
			"TITLE:Business Intelligence Architect",
			`EMAIL;TYPE=INTERNET:${email}`,
			"URL:https://michaelbertsch.com",
			"URL:https://www.linkedin.com/in/michael-bertsch-22b152163/",
			"NOTE:TU Wien · AI · Data Warehousing · Business Applications · Web development",
			"END:VCARD",
		];
		const blob = new Blob([lines.join("\r\n")], { type: "text/vcard;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = "Michael_Bertsch.vcf";
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		window.setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	// Gimmick: cursor-lit blueprint dot-grid, subtle monogram tilt, and tap ripple
	const root = document.documentElement;
	const identityStage = document.getElementById("identity-stage");
	const identityToggle = document.getElementById("identity-toggle");
	const nameTrigger = document.getElementById("name-trigger");
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	let idleTimer = 0;
	let framePending = false;
	let pointerX = -9999;
	let pointerY = -9999;
	let hasMouseHover = false;

	function updatePointerEffects() {
		framePending = false;
		root.style.setProperty("--mx", `${pointerX}px`);
		root.style.setProperty("--my", `${pointerY}px`);
		root.style.setProperty("--spot", "1");

		if (identityToggle && !reducedMotion && !identityStage?.classList.contains("is-flipped")) {
			const rect = identityToggle.getBoundingClientRect();
			const dx = (pointerX - (rect.left + rect.width / 2)) / (window.innerWidth / 2);
			const dy = (pointerY - (rect.top + rect.height / 2)) / (window.innerHeight / 2);
			const clamp = (n) => Math.max(-1, Math.min(1, n));
			root.style.setProperty("--tilt-y", `${(clamp(dx) * 5).toFixed(2)}deg`);
			root.style.setProperty("--tilt-x", `${(-clamp(dy) * 5).toFixed(2)}deg`);
		}
	}

	function resetPointerEffects() {
		hasMouseHover = false;
		pointerX = -9999;
		pointerY = -9999;
		root.style.setProperty("--spot", "0");
		root.style.setProperty("--tilt-x", "0deg");
		root.style.setProperty("--tilt-y", "0deg");
	}

	if (!reducedMotion) {
		window.addEventListener("pointermove", (event) => {
			if (event.pointerType !== "mouse") {
				return;
			}
			hasMouseHover = true;
			pointerX = event.clientX;
			pointerY = event.clientY;
			if (!framePending) {
				framePending = true;
				window.requestAnimationFrame(updatePointerEffects);
			}
			window.clearTimeout(idleTimer);
			idleTimer = window.setTimeout(resetPointerEffects, 1800);
		});

		document.addEventListener("mouseleave", resetPointerEffects);

		document.addEventListener("pointerdown", (event) => {
			const target = event.target;
			if (event.pointerType !== "mouse") {
				hasMouseHover = false;
			}
			if (target instanceof Element && target.closest("a, button, .business-card, .email-panel")) {
				return;
			}
			pointerX = event.clientX;
			pointerY = event.clientY;
			root.style.setProperty("--mx", `${pointerX}px`);
			root.style.setProperty("--my", `${pointerY}px`);
			root.style.setProperty("--spot", "1");
			window.clearTimeout(idleTimer);
			idleTimer = window.setTimeout(resetPointerEffects, 1100);

			const ripple = document.createElement("span");
			ripple.className = "tap-ripple";
			ripple.style.left = `${pointerX}px`;
			ripple.style.top = `${pointerY}px`;
			document.body.appendChild(ripple);
			ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
		});
	}

	const emailTrigger = document.getElementById("email-trigger");
	const emailPanel = document.getElementById("email-panel");
	const emailAddress = document.getElementById("email-address");
	const emailCopy = document.getElementById("email-copy");
	const emailCopyLabel = emailCopy?.querySelector(".email-copy-label");

	const businessCard = document.getElementById("business-card");
	const bcardEmail = document.getElementById("bcard-email");
	const bcardClose = document.getElementById("bcard-close");
	const vcardBtn = document.getElementById("vcard-btn");
	const vcardLabel = vcardBtn?.querySelector(".vcard-label");

	let decoded = "";
	let copyTimer = 0;
	let vcardTimer = 0;

	function closeEmailPanel() {
		if (!emailPanel || !emailTrigger || !emailAddress) {
			return;
		}
		emailPanel.hidden = true;
		emailTrigger.setAttribute("aria-expanded", "false");
		emailAddress.textContent = "";
		emailAddress.setAttribute("href", "#");
		decoded = "";
	}

	function openEmailPanel() {
		if (!emailPanel || !emailTrigger || !emailAddress) {
			return;
		}
		closeBusinessCard();
		decoded = decodeAddress();
		emailAddress.textContent = decoded;
		emailAddress.setAttribute("href", `mailto:${decoded}`);
		emailPanel.hidden = false;
		emailTrigger.setAttribute("aria-expanded", "true");
	}

	function closeBusinessCard() {
		if (!identityStage || !businessCard || !identityToggle || !bcardEmail) {
			return;
		}
		identityStage.classList.remove("is-flipped");
		businessCard.setAttribute("aria-hidden", "true");
		businessCard.setAttribute("inert", "");
		identityToggle.setAttribute("aria-expanded", "false");
		nameTrigger?.setAttribute("aria-expanded", "false");
		bcardEmail.textContent = "";
		bcardEmail.setAttribute("href", "#");
	}

	function openBusinessCard() {
		if (!identityStage || !businessCard || !identityToggle || !bcardEmail) {
			return;
		}
		closeEmailPanel();
		const addr = decodeAddress();
		bcardEmail.textContent = addr;
		bcardEmail.setAttribute("href", `mailto:${addr}`);
		identityStage.classList.add("is-flipped");
		businessCard.setAttribute("aria-hidden", "false");
		businessCard.removeAttribute("inert");
		identityToggle.setAttribute("aria-expanded", "true");
		nameTrigger?.setAttribute("aria-expanded", "true");
		bcardClose?.focus({ preventScroll: true });
	}

	if (identityToggle && businessCard) {
		identityToggle.addEventListener("click", (event) => {
			if (!event.isTrusted) {
				return;
			}
			openBusinessCard();
		});
	}

	if (nameTrigger && businessCard) {
		nameTrigger.addEventListener("click", (event) => {
			if (!event.isTrusted) {
				return;
			}
			if (identityStage?.classList.contains("is-flipped")) {
				closeBusinessCard();
			} else {
				openBusinessCard();
			}
		});
	}

	if (bcardClose) {
		bcardClose.addEventListener("click", () => {
			closeBusinessCard();
			identityToggle?.focus({ preventScroll: true });
		});
	}

	if (vcardBtn && vcardLabel) {
		vcardBtn.addEventListener("click", (event) => {
			if (!event.isTrusted) {
				return;
			}
			downloadVCard();
			vcardLabel.textContent = "Saved";
			window.clearTimeout(vcardTimer);
			vcardTimer = window.setTimeout(() => {
				vcardLabel.textContent = "Save vCard";
			}, 2000);
		});
	}

	if (emailTrigger && emailPanel && emailAddress && emailCopy && emailCopyLabel) {
		emailTrigger.addEventListener("click", (event) => {
			if (!event.isTrusted) {
				return;
			}
			if (emailPanel.hidden) {
				openEmailPanel();
			} else {
				closeEmailPanel();
			}
		});

		emailCopy.addEventListener("click", async () => {
			if (!decoded) {
				return;
			}
			try {
				await copyText(decoded);
				emailCopy.classList.add("is-copied");
				emailCopyLabel.textContent = "Copied";
				window.clearTimeout(copyTimer);
				copyTimer = window.setTimeout(() => {
					emailCopy.classList.remove("is-copied");
					emailCopyLabel.textContent = "Copy";
				}, 2000);
			} catch {
				emailCopyLabel.textContent = "Select & copy";
			}
		});
	}

	// DWH Data-Lineage Canvas (press L, role title, or double-click background)
	const lineageCanvas = document.getElementById("lineage-canvas");
	const lineageHud = document.getElementById("lineage-hud");
	const roleTrigger = document.getElementById("role-trigger");
	const cardElement = document.querySelector(".card");
	const SCHEMA_NODES = [
		{ id: "SRC_ERP_SQL", sub: "SQL Server · OLTP · ERP", shortSub: "SQL Server · ERP", side: "in", row: 0, phase: 0.0 },
		{ id: "SRC_REST_API", sub: "Webhooks · JSON · SaaS", shortSub: "Webhooks · API", side: "in", row: 1, phase: 0.35 },
		{ id: "SRC_LAKE_FILES", sub: "Parquet · Batch · Streams", shortSub: "Parquet · Streams", side: "in", row: 2, phase: 0.68 },
		{ id: "APP_POWER_BI", sub: "DAX · Semantic Model · KPIs", shortSub: "DAX · KPIs", side: "out", row: 0, phase: 0.15 },
		{ id: "APP_WEB_APPS", sub: "Web Portal · C# · Rust", shortSub: "Web · C# · Rust", side: "out", row: 1, phase: 0.48 },
		{ id: "APP_AI_AGENTS", sub: "RAG · Forecasting · Python", shortSub: "RAG · Python", side: "out", row: 2, phase: 0.82 },
	];
	let lineageActive = false;
	let lineageRaf = 0;

	function cubicPoint(p0, p1, p2, p3, t) {
		const mt = 1 - t;
		return {
			x: mt * mt * mt * p0.x + 3 * mt * mt * t * p1.x + 3 * mt * t * t * p2.x + t * t * t * p3.x,
			y: mt * mt * mt * p0.y + 3 * mt * mt * t * p1.y + 3 * mt * t * t * p2.y + t * t * t * p3.y,
		};
	}

	function drawLineageFrame(now) {
		if (!lineageActive || !lineageCanvas || !cardElement) {
			return;
		}
		const ctx = lineageCanvas.getContext("2d");
		if (!ctx) {
			return;
		}

		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const vw = window.innerWidth;
		const vh = window.innerHeight;
		if (lineageCanvas.width !== Math.floor(vw * dpr) || lineageCanvas.height !== Math.floor(vh * dpr)) {
			lineageCanvas.width = Math.floor(vw * dpr);
			lineageCanvas.height = Math.floor(vh * dpr);
		}
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, vw, vh);

		const rect = cardElement.getBoundingClientRect();
		const cx = rect.left + rect.width / 2;
		const cy = rect.top + rect.height / 2;
		const wide = vw >= 860;
		const nodeW = wide ? 176 : Math.min(132, Math.floor((vw - 28) / 3));
		const nodeH = wide ? 46 : 36;

		// Subtle CORE_DWH_MODEL hub ring around .card
		ctx.save();
		ctx.strokeStyle = "rgba(131, 153, 184, 0.2)";
		ctx.lineWidth = 1;
		ctx.setLineDash([4, 5]);
		const bcardRect = identityStage?.classList.contains("is-flipped") && businessCard
			? businessCard.getBoundingClientRect()
			: rect;
		const contentW = Math.max(rect.width, bcardRect.width);
		const hubW = wide ? Math.min(vw - 24, contentW + 52) : Math.min(vw - 20, contentW + 24);
		const hubH = rect.height + (wide ? 42 : 20);
		const hubTop = cy - hubH / 2;
		const hubBottom = cy + hubH / 2;
		ctx.beginPath();
		ctx.roundRect(cx - hubW / 2, hubTop, hubW, hubH, 18);
		ctx.stroke();
		ctx.restore();

		ctx.font = '600 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
		ctx.fillStyle = "rgba(131, 153, 184, 0.65)";
		ctx.textAlign = "center";
		ctx.fillText("CORE_DWH_MODEL", cx, hubTop - 6);

		const time = now * 0.00038;
		const gapX = wide ? Math.max(44, Math.min(140, (vw - hubW) / 2 - nodeW - 24)) : 0;
		const topZoneY = Math.max(10, Math.min(hubTop - nodeH - 28, (hubTop - 22 - nodeH) / 2));
		const bottomZoneY = Math.max(hubBottom + 22, Math.min(vh - nodeH - 40, hubBottom + (vh - 38 - hubBottom - nodeH) / 2));

		for (const node of SCHEMA_NODES) {
			let nx;
			let ny;
			let start;
			let end;
			let cp1;
			let cp2;

			if (wide) {
				const isIn = node.side === "in";
				nx = isIn ? cx - hubW / 2 - gapX - nodeW : cx + hubW / 2 + gapX;
				const spanY = Math.min(260, vh - 140);
				ny = cy + (node.row - 1) * (spanY / 2) - nodeH / 2;
				start = { x: isIn ? nx + nodeW : cx + hubW / 2, y: isIn ? ny + nodeH / 2 : cy + (node.row - 1) * 32 };
				end = { x: isIn ? cx - hubW / 2 : nx, y: isIn ? cy + (node.row - 1) * 32 : ny + nodeH / 2 };
				const dx = Math.abs(end.x - start.x) * 0.55;
				cp1 = { x: start.x + dx, y: start.y };
				cp2 = { x: end.x - dx, y: end.y };
			} else {
				const isIn = node.side === "in";
				const stepX = (vw - 16) / 3;
				nx = 8 + node.row * stepX + (stepX - nodeW) / 2;
				ny = isIn ? topZoneY : bottomZoneY;
				const hubAnchorX = cx + (node.row - 1) * Math.min(68, hubW * 0.24);
				start = { x: isIn ? nx + nodeW / 2 : hubAnchorX, y: isIn ? ny + nodeH : hubBottom };
				end = { x: isIn ? hubAnchorX : nx + nodeW / 2, y: isIn ? hubTop : ny };
				const dy = Math.abs(end.y - start.y) * 0.55;
				cp1 = { x: start.x, y: start.y + dy };
				cp2 = { x: end.x, y: end.y - dy };
			}

			const hovered =
				hasMouseHover &&
				pointerX >= nx - 10 &&
				pointerX <= nx + nodeW + 10 &&
				pointerY >= ny - 10 &&
				pointerY <= ny + nodeH + 10;

			// Join line
			ctx.save();
			ctx.strokeStyle = hovered ? "rgba(166, 189, 219, 0.72)" : "rgba(131, 153, 184, 0.25)";
			ctx.lineWidth = hovered ? 1.5 : 1;
			ctx.beginPath();
			ctx.moveTo(start.x, start.y);
			ctx.bezierCurveTo(cp1.x, cp1.y, cp2.x, cp2.y, end.x, end.y);
			ctx.stroke();

			// Data flow direction indicator (Sources -> Core DWH -> Consuming Apps)
			ctx.fillStyle = hovered ? "rgba(245, 247, 250, 0.85)" : "rgba(131, 153, 184, 0.55)";
			ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
			ctx.textAlign = "center";
			if (wide) {
				ctx.fillText("▶", end.x - 8, end.y - 4);
			} else {
				ctx.fillText("▼", end.x, end.y - 5);
			}

			// ETL packet pulse along curve
			if (!reducedMotion) {
				const t = (time + node.phase) % 1;
				const pt = cubicPoint(start, cp1, cp2, end, t);
				const glow = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, hovered ? 9 : 6);
				glow.addColorStop(0, hovered ? "rgba(255, 255, 255, 0.95)" : "rgba(131, 153, 184, 0.88)");
				glow.addColorStop(1, "rgba(131, 153, 184, 0)");
				ctx.fillStyle = glow;
				ctx.beginPath();
				ctx.arc(pt.x, pt.y, hovered ? 9 : 6, 0, Math.PI * 2);
				ctx.fill();
			}

			// Dimension / Source node card
			ctx.fillStyle = hovered ? "rgba(26, 30, 38, 0.96)" : "rgba(18, 20, 25, 0.88)";
			ctx.strokeStyle = hovered ? "rgba(166, 189, 219, 0.72)" : "rgba(131, 153, 184, 0.28)";
			ctx.lineWidth = 1;
			ctx.beginPath();
			ctx.roundRect(nx, ny, nodeW, nodeH, 8);
			ctx.fill();
			ctx.stroke();

			ctx.textAlign = "left";
			const padX = wide ? 10 : 7;
			ctx.fillStyle = hovered ? "#ffffff" : "#8399b8";
			ctx.font = wide
				? '600 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
				: '600 8.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
			ctx.fillText(node.id, nx + padX, ny + (wide ? 18 : 14), nodeW - padX * 2);

			ctx.fillStyle = hovered ? "rgba(245, 247, 250, 0.85)" : "rgba(245, 247, 250, 0.58)";
			ctx.font = wide
				? '400 10px system-ui, -apple-system, sans-serif'
				: '400 8px system-ui, -apple-system, sans-serif';
			ctx.fillText(wide ? node.sub : node.shortSub, nx + padX, ny + (wide ? 34 : 27), nodeW - padX * 2);
			ctx.restore();
		}

		if (!reducedMotion) {
			lineageRaf = window.requestAnimationFrame(drawLineageFrame);
		}
	}

	function setLineageMode(active) {
		lineageActive = active;
		root.classList.toggle("is-lineage", active);
		roleTrigger?.setAttribute("aria-expanded", String(active));
		if (lineageCanvas) {
			lineageCanvas.hidden = !active;
		}
		if (lineageHud) {
			if (active) {
				lineageHud.textContent = "DATA LINEAGE · [L / ESC]";
				lineageHud.hidden = false;
			} else {
				lineageHud.hidden = true;
			}
		}
		window.cancelAnimationFrame(lineageRaf);
		if (active) {
			lineageRaf = window.requestAnimationFrame(drawLineageFrame);
		}
	}

	if (roleTrigger) {
		roleTrigger.addEventListener("click", (event) => {
			if (!event.isTrusted) {
				return;
			}
			setLineageMode(!lineageActive);
		});
	}

	if (lineageHud) {
		lineageHud.addEventListener("click", () => setLineageMode(false));
	}

	window.addEventListener("resize", () => {
		if (lineageActive && reducedMotion) {
			drawLineageFrame(performance.now());
		}
	});

	document.addEventListener("dblclick", (event) => {
		const target = event.target;
		if (target instanceof Element && target.closest("a, button, .business-card, .email-panel")) {
			return;
		}
		setLineageMode(!lineageActive);
	});

	document.addEventListener("keydown", (event) => {
		if (
			(event.key === "l" || event.key === "L") &&
			!event.ctrlKey &&
			!event.metaKey &&
			!event.altKey &&
			!(event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
		) {
			setLineageMode(!lineageActive);
			return;
		}
		if (event.key !== "Escape") {
			return;
		}
		if (emailPanel && !emailPanel.hidden) {
			closeEmailPanel();
			emailTrigger?.focus();
		} else if (identityStage?.classList.contains("is-flipped")) {
			closeBusinessCard();
			identityToggle?.focus();
		} else if (lineageActive) {
			setLineageMode(false);
		}
	});

	document.addEventListener("click", (event) => {
		const target = event.target;
		if (!(target instanceof Node)) {
			return;
		}
		if (emailPanel && !emailPanel.hidden && !emailPanel.contains(target) && !emailTrigger?.contains(target)) {
			closeEmailPanel();
		}
		if (
			identityStage?.classList.contains("is-flipped") &&
			!businessCard?.contains(target) &&
			!identityToggle?.contains(target) &&
			!nameTrigger?.contains(target)
		) {
			closeBusinessCard();
		}
	});
})();
