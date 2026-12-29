(() => {
  // Configurações injetadas SOMENTE no build via GitHub Secrets (nunca gravadas no Git)
  const BUILD_CONFIG = {
    formEndpoint: "__COMMERCIAL_FORM_ENDPOINT__",
    formAccessKey: "__COMMERCIAL_FORM_ACCESS_KEY__",
    commercialEmailPdf: "__COMMERCIAL_EMAIL_PDF__",
    publicUrl: "__MEDIAKIT_PUBLIC_URL__"
  };

  // Parceiros oficiais na ordem exata de docs/identidade_marca.md
  const PARCEIROS = [
    {
      nome: "Rudwood",
      iniciais: "RW",
      logo: "assets/logos/rudwood.png",
      siteUrl: "https://www.rudwood.com/",
      instagramUrl: "https://www.instagram.com/rudwoods/",
      instagramHandle: "@rudwoods",
      cupom: "ElBlond10",
      descricao: "Acessórios artesanais em madeira para RPG e jogos de mesa"
    },
    {
      nome: "Mago dos Dados",
      iniciais: "MD",
      logo: "assets/logos/mago-dos-dados.png",
      siteUrl: "https://www.magodosdadosrpg.com.br/",
      instagramUrl: "https://www.instagram.com/mago_dos_dados/",
      instagramHandle: "@mago_dos_dados",
      cupom: "ElBlondMago",
      descricao: "Dados e acessórios para RPG e colecionadores"
    },
    {
      nome: "Sagalume",
      iniciais: "SG",
      logo: "assets/logos/sagalume.png",
      siteUrl: "https://www.sagalume.com.br/",
      instagramUrl: "https://www.instagram.com/sagalume/",
      instagramHandle: "@sagalume",
      cupom: "ElBlond10",
      descricao: "Parceria criativa e universo geek"
    },
    {
      nome: "King Cadeiras",
      iniciais: "KC",
      logo: "assets/logos/king-cadeiras.png",
      siteUrl: "https://www.kingcadeirasoficial.com.br/",
      instagramUrl: "https://www.instagram.com/kingcadeiras/",
      instagramHandle: "@kingcadeiras",
      cupom: "ElBlond5",
      descricao: "Ergonomia e conforto para o seu setup"
    }
  ];

  // Vídeos em destaque (lazy-load: iframe só carrega ao clicar no Play)
  const FEATURED_VIDEOS = [
    {
      plataforma: "Instagram",
      metaKey: "DhAoDnKtwTD",
      thumbKey: "DhAoDnKtwTD",
      titulo: "Destaque no Instagram #1",
      url: "https://www.instagram.com/p/DhAoDnKtwTD/",
      embedUrl: "https://www.instagram.com/p/DhAoDnKtwTD/embed/"
    },
    {
      plataforma: "Instagram",
      metaKey: "DgucCcoREaG",
      thumbKey: "DgucCcoREaG",
      titulo: "Destaque no Instagram #2",
      url: "https://www.instagram.com/p/DgucCcoREaG/",
      embedUrl: "https://www.instagram.com/p/DgucCcoREaG/embed/"
    },
    {
      plataforma: "YouTube",
      ytId: "VSvJsgxGXBc",
      thumbKey: "yt_VSvJsgxGXBc",
      titulo: "Destaque no YouTube",
      url: "https://youtu.be/VSvJsgxGXBc",
      embedUrl: "https://www.youtube-nocookie.com/embed/VSvJsgxGXBc?autoplay=1"
    },
    {
      plataforma: "TikTok",
      metaKey: "tiktok_featured",
      thumbKey: "tiktok_featured",
      titulo: "Destaque no TikTok",
      url: "https://www.tiktok.com/@elblond_oficial/video/7707231585724321032",
      embedUrl: "https://www.tiktok.com/embed/v2/7707231585724321032"
    },
    {
      plataforma: "Instagram",
      metaKey: "DaxQXtRpDcQ",
      thumbKey: "DaxQXtRpDcQ",
      titulo: "Destaque no Instagram #3",
      url: "https://www.instagram.com/p/DaxQXtRpDcQ/",
      embedUrl: "https://www.instagram.com/p/DaxQXtRpDcQ/embed/"
    }
  ];

  // Catálogo oficial das 18 mesas de RPG (sincronizado com link-na-bio/especificacao.md)
  const MESAS_RPG = [
    // --- Taverna Estúdio ---
    {
      titulo: "Vampiro: A Máscara",
      sistema: "Vampiro: A Máscara 5e",
      canal: "Taverna Estúdio",
      tipo: "Campanha",
      papel: "Narrador",
      resumo: "Forçada a deixar sua cidade, uma coterie de vampiros chega a um novo domínio governado por um Príncipe hostil e enfrenta problemas que não deveriam existir mais.",
      url: "https://www.youtube.com/watch?v=ZFNWLsJij4c&list=PLyY8RER9FF2QzIGa-3fp3a1KOE6089waR"
    },
    {
      titulo: "Reflexos (1ª Temporada)",
      sistema: "Monsterhearts 2e",
      canal: "Taverna Estúdio",
      tipo: "Campanha",
      resumo: "Em Redlake, estudantes com segredos sobrenaturais acabam juntos na detenção e passam a desenterrar mistérios ocultos há anos por trás das aparências da cidade.",
      url: "https://www.youtube.com/watch?v=yPW6yH5Mr4Y&list=PLyY8RER9FF2RoXfl5dQsMHY3hJ3FC3SSF"
    },
    {
      titulo: "Reflexos: BRKW! (2ª Temporada)",
      sistema: "Monsterhearts 2e",
      canal: "Taverna Estúdio",
      tipo: "Campanha",
      resumo: "Com a chegada do inverno em Redlake e o peso da perda de amigos, novos aliados, inimigos e segredos sombrios do passado voltam para assombrar o grupo.",
      url: "https://www.youtube.com/watch?v=kyCnlkWil5k&list=PLyY8RER9FF2Q4pQ13KjYElxGAJZiCQEKc"
    },
    {
      titulo: "Glitter Hearts",
      sistema: "Glitter Hearts",
      canal: "Taverna Estúdio",
      tipo: "Campanha",
      resumo: "Estudantes de uma faculdade criativa despertam poderes de guerreiras mágicas e precisam se unir, mesmo sem preparo, para enfrentar uma ameaça perigosa.",
      url: "https://www.youtube.com/watch?v=DibdKSn5X4I&list=PLyY8RER9FF2Sf4etvorAP2J0LwusaKPdn"
    },
    {
      titulo: "Caçada Noturna",
      sistema: "Savage Worlds: Rippers",
      canal: "Taverna Estúdio",
      tipo: "Campanha",
      resumo: "Na Londres de 1985, caçadores de monstros investigam uma onda de desaparecimentos misteriosos cuja trilha leva até a alta sociedade e a realeza inglesa.",
      url: "https://www.youtube.com/watch?v=DgBnkRo_vg4&list=PLyY8RER9FF2R9Kh8QiN-ivL1h1IxtDDsX"
    },
    {
      titulo: "O Guarda-Chuva Amarelo",
      sistema: "Kids on Bikes",
      canal: "Taverna Estúdio",
      tipo: "Campanha",
      resumo: "No interior do Rio de Janeiro em 1989, um grupo de crianças investiga rumores estranhos e criaturas à solta em uma cidade pacata onde os adultos ignoram o sobrenatural.",
      url: "https://www.youtube.com/watch?v=RxOWdt8dLi4&list=PLyY8RER9FF2RyOvM0_PDmJYKr3MFe5JSR"
    },
    {
      titulo: "TPK — O Legado",
      sistema: "O Legado",
      canal: "Taverna Estúdio",
      tipo: "Campanha",
      resumo: "Trinta anos após uma grande tragédia com os antigos super-heróis, uma nova geração de jovens com poderes surge em Sampa City para enfrentar vilões emergentes.",
      url: "https://www.youtube.com/watch?v=_ovQtOOOxw4&list=PLyY8RER9FF2S1utg4zUshc9p08qPH6vHN"
    },
    // --- Pra Quem Gosta ---
    {
      titulo: "Pecadores",
      sistema: "Wiseguys (Savage Worlds)",
      canal: "Pra Quem Gosta",
      tipo: "Campanha",
      resumo: "Nos bastidores criminosos de Las Vegas, soldados improváveis da máfia são convocados para investigar o assassinato de membros importantes da Família Tartaglia.",
      url: "https://www.youtube.com/watch?v=B-pqQ6WEWzs&list=PLnbFq63ncllBCjTT0npyZ5siSF4mptb-X"
    },
    {
      titulo: "Canudos Overdrive",
      sistema: "Sprawlrunners (Savage Worlds)",
      canal: "Pra Quem Gosta",
      tipo: "Campanha",
      resumo: "Em um Brasil cyberpunk onde Nova Bahia é dominada pela megacorporação Braskorp, um grupo se une à figura da Conselheira contra a opressão corporativa.",
      url: "https://www.youtube.com/watch?v=N9En3kJWm5k&list=PLnbFq63ncllATtBA9A-sBr2-ZYeX7AKZi"
    },
    {
      titulo: "Mais do que Restos nos Esgotos",
      sistema: "Deadlands Noir",
      canal: "Pra Quem Gosta",
      tipo: "Campanha",
      resumo: "Durante a Grande Depressão em Nova Orleans, quatro moradores improváveis atuam como investigadores particulares e descobrem horrores ocultos nos esgotos da cidade.",
      url: "https://www.youtube.com/watch?v=6KbZKXXdIhw&list=PLnbFq63ncllA77Gyay9gt54CzbD1ZPZnB"
    },
    {
      titulo: "Maldição do Trono Carmesim",
      sistema: "Pathfinder para Savage Worlds",
      canal: "Pra Quem Gosta",
      tipo: "Campanha",
      resumo: "Com Korvosa à beira da anarquia após a morte do rei, aventureiros unidos contra um mesmo senhor do crime acabam envolvidos em intrigas que abalam todo o reinado.",
      url: "https://www.youtube.com/watch?v=HoNuBkD4GxI&list=PLnbFq63ncllASti2wDGmamSRFL_uofqMl"
    },
    {
      titulo: "O Canto do Canário",
      sistema: "Wiseguys (Savage Worlds)",
      canal: "Pra Quem Gosta",
      tipo: "Campanha",
      resumo: "No submundo das famílias mafiosas de Las Vegas, o trabalho aparentemente simples de escoltar uma carga roubada rapidamente sai do controle.",
      url: "https://www.youtube.com/watch?v=zoQM8bbTh2U&list=PLnbFq63ncllC2WNV1Y7B_qfUavTwxzMUk"
    },
    // --- New Order Editora ---
    {
      titulo: "Guerras Resplandecentes",
      sistema: "Pathfinder 2e",
      canal: "New Order Editora",
      tipo: "Campanha",
      resumo: "Um ano após o Levante do Tirano, heróis veteranos voltam a se reunir para impedir que um Cavaleiro da Morte conquiste um artefato ancestral capaz de destruir Almas.",
      url: "https://www.youtube.com/watch?v=vpRYFvggGfI&list=PLCWXgbdQ5W5yruku0irciSm2N7y-Z1m9s"
    },
    // --- Capirremoto ---
    {
      titulo: "Os Ovos de Ouro",
      sistema: "Malditos Goblins",
      canal: "Capirremoto",
      tipo: "One-shot",
      resumo: "Um bando caótico de goblins embarca em uma missão absurda para ajudar um deles a realizar o sonho de se tornar princesa.",
      url: "https://www.youtube.com/watch?v=j-gR3wgX6UI"
    },
    {
      titulo: "O Grande Roubo dos Brinquedos",
      sistema: "Pathfinder 2e",
      canal: "Capirremoto",
      tipo: "One-shot",
      resumo: "Um grupo de brinquedos que ganharam vida parte em uma missão perigosa para provar seu valor e salvar o próprio lar que lhes deu origem.",
      url: "https://www.youtube.com/watch?v=kBBSd7xvlsM"
    },
    {
      titulo: "O Mundu de Efi",
      sistema: "D&D 5e",
      canal: "Capirremoto",
      tipo: "One-shot",
      resumo: "Aventura leve e acolhedora em um universo autoral inspirado no livro Flicts, de Ziraldo.",
      url: "https://www.youtube.com/watch?v=kKtZocw2NLE"
    },
    {
      titulo: "O Inverno Está Chegando",
      sistema: "Mar de Mortos",
      canal: "Capirremoto",
      tipo: "One-shot",
      resumo: "Com um surto de febre ameaçando seu refúgio no inverno pós-apocalíptico, sobreviventes cruzam uma zona tomada por infectados e facções hostis em busca de recursos.",
      url: "https://www.youtube.com/watch?v=pufZyEub-ec"
    },
    // --- Mar de Contos ---
    {
      titulo: "Murmúrios Umbrais",
      sistema: "Lobisomem: O Apocalipse",
      canal: "Mar de Contos",
      tipo: "Campanha",
      resumo: "Uma matilha recém-formada precisa investigar a região de Santos para descobrir o que está acontecendo nos mundos espiritual e real.",
      url: "https://www.youtube.com/watch?v=7HYwu6K7nyg&list=PL9En6nT9h5e5sXfnIINESv8PJpBENH2nn"
    }
  ];

  const ALLOWED_EXTERNAL_HOSTS = new Set([
    "www.youtube.com",
    "youtube.com",
    "youtu.be",
    "www.instagram.com",
    "instagram.com",
    "www.tiktok.com",
    "tiktok.com",
    "www.rudwood.com",
    "rudwood.com",
    "www.magodosdadosrpg.com.br",
    "magodosdadosrpg.com.br",
    "www.sagalume.com.br",
    "sagalume.com.br",
    "www.kingcadeirasoficial.com.br",
    "kingcadeirasoficial.com.br",
    "diegoblond.github.io"
  ]);

  const ALLOWED_EMBED_HOSTS = new Set([
    "www.youtube-nocookie.com",
    "www.instagram.com",
    "www.tiktok.com"
  ]);

  const SVG_NS = "http://www.w3.org/2000/svg";
  const isPdfMode = new URLSearchParams(window.location.search).get("pdf") === "1";

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function storageSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      // Ignora silenciosamente caso o navegador bloqueie localStorage
    }
  }

  function isPlaceholder(val) {
    return !val || (val.startsWith("__") && val.endsWith("__"));
  }

  function sanitizeHttpsUrl(rawUrl, allowedHostSet) {
    if (typeof rawUrl !== "string" || !rawUrl.trim()) return null;
    try {
      const u = new URL(rawUrl.trim());
      if (u.protocol !== "https:") return null;
      if (allowedHostSet && !allowedHostSet.has(u.hostname.toLowerCase())) return null;
      return u.toString();
    } catch {
      return null;
    }
  }

  function sanitizeLocalAssetPath(relPath) {
    if (typeof relPath !== "string") return null;
    const trimmed = relPath.trim();
    if (/^assets\/(?:logos|thumbs)\/[A-Za-z0-9_-]{1,64}\.(?:png|jpg|jpeg|webp|avif|gif)$/.test(trimmed)) {
      return trimmed;
    }
    return null;
  }

  function createEl(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "className") {
        node.className = String(v);
      } else if (k === "textContent") {
        node.textContent = String(v);
      } else if (k === "dataset" && typeof v === "object") {
        for (const [dk, dv] of Object.entries(v)) {
          node.dataset[dk] = String(dv);
        }
      } else {
        node.setAttribute(k, String(v));
      }
    }
    for (const child of children) {
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    }
    return node;
  }

  function createSvgEl(tag, attrs = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) {
        node.setAttribute(k, String(v));
      }
    }
    for (const child of children) {
      if (child) node.appendChild(child);
    }
    return node;
  }

  function makeCopyIcon() {
    return createSvgEl(
      "svg",
      {
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2.2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true"
      },
      [
        createSvgEl("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2", ry: "2" }),
        createSvgEl("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
      ]
    );
  }

  function makeCheckIcon() {
    return createSvgEl(
      "svg",
      {
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2.6",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true"
      },
      [createSvgEl("polyline", { points: "20 6 9 17 4 12" })]
    );
  }

  function makeFilterIcon() {
    return createSvgEl(
      "svg",
      {
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2.2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true"
      },
      [createSvgEl("polygon", { points: "22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" })]
    );
  }

  function makePlayIcon() {
    return createSvgEl(
      "svg",
      { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": "true" },
      [createSvgEl("polygon", { points: "6,4 20,12 6,20" })]
    );
  }

  function formatNumberBR(num) {
    if (num === null || num === undefined || Number.isNaN(Number(num))) return "Em breve";
    const n = Number(num);
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")}M`;
    if (n >= 10_000) return `${(n / 1_000).toFixed(1).replace(".", ",")}K`;
    return new Intl.NumberFormat("pt-BR").format(n);
  }

  function formatMiniNumber(num) {
    if (num === null || num === undefined || Number.isNaN(Number(num))) return "—";
    return formatNumberBR(num);
  }

  function formatDateBR(iso) {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }).format(d);
  }

  function applyTheme(theme) {
    const safeTheme = theme === "light" ? "light" : "dark";
    const target = isPdfMode ? "light" : safeTheme;
    document.documentElement.setAttribute("data-theme", target);
    if (isPdfMode) document.documentElement.classList.add("pdf-mode");
    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = target === "dark" ? "Modo Claro" : "Modo Escuro";
  }

  function initHeroAvatarFallback() {
    const avatarSlot = document.getElementById("avatarSlot");
    const avatarImg = document.getElementById("heroAvatarImg");
    if (!avatarSlot || !avatarImg) return;

    const applyFallback = () => {
      avatarImg.remove();
      avatarSlot.textContent = "EB";
    };

    avatarImg.addEventListener("error", applyFallback, { once: true });
    if (avatarImg.complete && avatarImg.naturalWidth === 0) {
      applyFallback();
    }
  }

  function initControls() {
    const savedTheme = storageGet("elblond_theme");
    const prefersLight = Boolean(window.matchMedia?.("(prefers-color-scheme: light)").matches);
    applyTheme(savedTheme || (prefersLight ? "light" : "dark"));

    document.getElementById("themeToggle")?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      storageSet("elblond_theme", next);
      applyTheme(next);
    });

    const savedMotion = storageGet("elblond_reduce_motion");
    const prefersReduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    const reduced = savedMotion ? savedMotion === "true" : prefersReduced;
    document.documentElement.classList.toggle("reduce-motion", reduced);

    const motionBtn = document.getElementById("motionToggle");
    if (motionBtn) {
      motionBtn.setAttribute("aria-pressed", String(reduced));
      motionBtn.addEventListener("click", () => {
        const next = !document.documentElement.classList.contains("reduce-motion");
        document.documentElement.classList.toggle("reduce-motion", next);
        storageSet("elblond_reduce_motion", String(next));
        motionBtn.setAttribute("aria-pressed", String(next));
      });
    }
  }

  function setCouponButtonContent(btn, iconFactory, labelText) {
    btn.replaceChildren(iconFactory(), createEl("span", { textContent: labelText }));
  }

  function renderPartners() {
    const grid = document.getElementById("partnersGrid");
    if (!grid) return;

    const cards = PARCEIROS.map((p) => {
      const safeSiteUrl = sanitizeHttpsUrl(p.siteUrl, ALLOWED_EXTERNAL_HOSTS) || "#";
      const safeIgUrl = sanitizeHttpsUrl(p.instagramUrl, ALLOWED_EXTERNAL_HOSTS) || "#";
      const safeLogo = sanitizeLocalAssetPath(p.logo);

      const logoLink = createEl("a", {
        className: "partner-logo",
        href: safeSiteUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `Site ${p.nome}`
      });

      if (safeLogo) {
        const logoImg = createEl("img", { alt: `Logo ${p.nome}` });
        logoImg.addEventListener(
          "error",
          () => {
            logoLink.textContent = p.iniciais;
          },
          { once: true }
        );
        logoImg.src = safeLogo;
        logoLink.appendChild(logoImg);
      } else {
        logoLink.textContent = p.iniciais;
      }

      const actions = createEl("div", { className: "partner-actions" }, [
        createEl("a", {
          className: "partner-link",
          href: safeIgUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          textContent: `${p.instagramHandle} ↗`
        }),
        createEl("a", {
          className: "partner-link",
          href: safeSiteUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          textContent: "Site ↗"
        })
      ]);

      if (p.cupom) {
        const couponBtn = createEl("button", {
          type: "button",
          className: "coupon-btn",
          title: "Clique para copiar o cupom",
          dataset: { coupon: p.cupom }
        });
        setCouponButtonContent(couponBtn, makeCopyIcon, `CUPOM: ${p.cupom}`);
        actions.appendChild(couponBtn);
      }

      const titleLink = createEl("a", {
        href: safeSiteUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        textContent: p.nome
      });

      const info = createEl("div", { className: "partner-info" }, [
        createEl("h3", {}, [titleLink]),
        createEl("p", { textContent: p.descricao }),
        actions
      ]);

      return createEl("article", { className: "partner-card" }, [logoLink, info]);
    });

    grid.replaceChildren(...cards);

    grid.addEventListener("click", async (e) => {
      const btn = e.target.closest(".coupon-btn");
      if (!btn) return;
      const code = btn.dataset.coupon || "";
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code);
        setCouponButtonContent(btn, makeCheckIcon, `Copiado: ${code}`);
        setTimeout(() => {
          setCouponButtonContent(btn, makeCopyIcon, `CUPOM: ${code}`);
        }, 1800);
      } catch {
        // Fallback silencioso se clipboard não estiver disponível
      }
    });
  }

  function extractYoutubeId(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtu.be")) return u.pathname.slice(1);
      return u.searchParams.get("v") || "";
    } catch {
      return "";
    }
  }

  let rpgVideoDatesMap = {};
  let renderRpgFn = null;

  function initRpgPortfolio() {
    const filtersEl = document.getElementById("rpgFilters");
    const gridEl = document.getElementById("rpgGrid");
    const moreWrap = document.getElementById("rpgMoreWrap");
    const toggleBtn = document.getElementById("rpgToggleBtn");
    const pdfListEl = document.getElementById("rpgPdfList");
    const countBadge = document.getElementById("rpgCountBadge");
    if (!filtersEl || !gridEl) return;

    if (countBadge) countBadge.textContent = `${MESAS_RPG.length} mesas`;

    const channels = [...new Set(MESAS_RPG.map((m) => m.canal))];
    const campaignsCount = MESAS_RPG.filter((m) => m.tipo === "Campanha").length;
    const oneShotsCount = MESAS_RPG.filter((m) => m.tipo === "One-shot").length;

    const formatFilters = [
      { key: "ALL", label: `Todas (${MESAS_RPG.length})` },
      { key: "CAMPANHA", label: `Campanhas (${campaignsCount})` },
      { key: "ONESHOT", label: `One-shots (${oneShotsCount})` }
    ];

    const channelFilters = channels.map((ch) => ({
      key: `CH:${ch}`,
      label: `${ch} (${MESAS_RPG.filter((m) => m.canal === ch).length})`
    }));

    let activeFilter = "ALL";
    let expandedAll = false;

    function sortByDateDesc(list) {
      return [...list].sort((a, b) => {
        const da = rpgVideoDatesMap[extractYoutubeId(a.url)] || "";
        const db = rpgVideoDatesMap[extractYoutubeId(b.url)] || "";
        if (da && db) return db.localeCompare(da);
        if (db) return 1;
        if (da) return -1;
        return 0;
      });
    }

    function getFiltered() {
      if (activeFilter === "ALL") return sortByDateDesc(MESAS_RPG);
      if (activeFilter === "CAMPANHA") return sortByDateDesc(MESAS_RPG.filter((m) => m.tipo === "Campanha"));
      if (activeFilter === "ONESHOT") return sortByDateDesc(MESAS_RPG.filter((m) => m.tipo === "One-shot"));
      const ch = activeFilter.slice(3);
      return sortByDateDesc(MESAS_RPG.filter((m) => m.canal === ch));
    }

    function buildFilterButtons(list) {
      return list.map((f) =>
        createEl("button", {
          type: "button",
          className: `rpg-filter-btn${f.key === activeFilter ? " is-active" : ""}`,
          role: "tab",
          "aria-selected": String(f.key === activeFilter),
          dataset: { filter: f.key },
          textContent: f.label
        })
      );
    }

    function renderRpg() {
      const heading = createEl("div", { className: "rpg-filter-heading" }, [
        makeFilterIcon(),
        createEl("span", { textContent: "Filtrar mesas por" })
      ]);

      const formatGroup = createEl("div", { className: "rpg-filter-group" }, [
        createEl("span", { className: "rpg-group-label", textContent: "Formato:" }),
        ...buildFilterButtons(formatFilters)
      ]);

      const channelGroup = createEl("div", { className: "rpg-filter-group" }, [
        createEl("span", { className: "rpg-group-label", textContent: "Canal:" }),
        ...buildFilterButtons(channelFilters)
      ]);

      filtersEl.replaceChildren(heading, formatGroup, channelGroup);

      const items = getFiltered();
      const limit = activeFilter === "ALL" && !expandedAll ? 6 : items.length;
      const visible = items.slice(0, limit);

      const itemNodes = visible.map((m) => {
        const safeUrl = sanitizeHttpsUrl(m.url, ALLOWED_EXTERNAL_HOSTS) || "#";
        const tipoBadge = createEl("span", {
          className: m.tipo === "One-shot" ? "badge badge-mint" : "badge",
          textContent: m.tipo === "One-shot" ? "One-shot" : "Playlist"
        });
        const papelBadge = m.papel
          ? createEl("span", { className: "badge badge-amber", textContent: m.papel })
          : null;

        const rawDate = rpgVideoDatesMap[extractYoutubeId(m.url)];
        const yearNum = rawDate ? new Date(rawDate).getFullYear() : NaN;
        const yearTag = Number.isFinite(yearNum) ? ` • ${yearNum}` : "";

        const titleRow = createEl("div", { className: "rpg-item-title" }, [
          m.titulo,
          papelBadge,
          tipoBadge
        ]);

        const metaRow = createEl("div", {
          className: "rpg-item-meta",
          textContent: `${m.sistema} • ${m.canal}${yearTag}`
        });

        const descRow = m.resumo
          ? createEl("p", { className: "rpg-item-desc", textContent: m.resumo })
          : null;

        return createEl(
          "a",
          {
            className: "rpg-item",
            href: safeUrl,
            target: "_blank",
            rel: "noopener noreferrer"
          },
          [
            createEl("div", { className: "rpg-item-main" }, [titleRow, metaRow, descRow]),
            createEl("span", { className: "rpg-item-arrow", "aria-hidden": "true", textContent: "↗" })
          ]
        );
      });

      gridEl.replaceChildren(...itemNodes);

      if (moreWrap && toggleBtn) {
        if (activeFilter === "ALL" && items.length > 6) {
          moreWrap.style.display = "flex";
          toggleBtn.textContent = expandedAll
            ? "Mostrar menos mesas"
            : `Ver todas as ${items.length} mesas`;
        } else {
          moreWrap.style.display = "none";
        }
      }

      if (pdfListEl) {
        const pdfNodes = sortByDateDesc(MESAS_RPG).map((m) => {
          const safeUrl = sanitizeHttpsUrl(m.url, ALLOWED_EXTERNAL_HOSTS) || "#";
          return createEl("div", { className: "rpg-pdf-item" }, [
            createEl("a", { href: safeUrl, textContent: m.titulo }),
            m.papel ? " " : null,
            m.papel ? createEl("strong", { textContent: `(${m.papel})` }) : null,
            " ",
            createEl("span", { textContent: `— ${m.sistema} • ${m.canal}` })
          ]);
        });
        pdfListEl.replaceChildren(...pdfNodes);
      }
    }

    renderRpgFn = renderRpg;

    filtersEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".rpg-filter-btn");
      if (!btn) return;
      activeFilter = btn.dataset.filter || "ALL";
      expandedAll = false;
      renderRpg();
    });

    toggleBtn?.addEventListener("click", () => {
      expandedAll = !expandedAll;
      renderRpg();
    });

    renderRpg();
  }

  function resolveVideoTitle(v, ytTitles, featuredMeta) {
    const meta = v.metaKey && featuredMeta && typeof featuredMeta === "object" ? featuredMeta[v.metaKey] : null;
    const raw =
      (v.ytId && ytTitles && typeof ytTitles[v.ytId] === "string" && ytTitles[v.ytId].trim()) ||
      (typeof meta?.title === "string" && meta.title.trim()) ||
      v.titulo;
    return String(raw).slice(0, 160);
  }

  let refreshVideosCarouselFn = null;

  function refreshVideosCarousel() {
    if (typeof refreshVideosCarouselFn === "function") {
      refreshVideosCarouselFn();
      return;
    }

    const rail = document.getElementById("videosRail");
    const prevBtn = document.getElementById("videosPrevBtn");
    const nextBtn = document.getElementById("videosNextBtn");
    const dotsEl = document.getElementById("videosDots");
    if (!rail) return;

    let stops = [0];
    let currentStop = 0;
    let scrollRaf = 0;

    function computeStops() {
      const cards = Array.from(rail.querySelectorAll(".video-card"));
      if (cards.length <= 1) return [0];

      const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
      if (maxScroll <= 4) return [0];

      const baseLeft = cards[0].offsetLeft;
      const list = [];
      for (const card of cards) {
        const offset = Math.max(0, card.offsetLeft - baseLeft);
        if (offset < maxScroll - 4) {
          list.push(offset);
        } else {
          break;
        }
      }
      list.push(maxScroll);
      return list;
    }

    function findNearestStop(scrollLeft) {
      let bestIdx = 0;
      let bestDist = Infinity;
      stops.forEach((pos, idx) => {
        const dist = Math.abs(pos - scrollLeft);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    }

    function updateControlsUI() {
      const singlePage = stops.length <= 1;
      if (prevBtn) {
        prevBtn.disabled = currentStop <= 0;
        prevBtn.style.display = singlePage ? "none" : "";
      }
      if (nextBtn) {
        nextBtn.disabled = currentStop >= stops.length - 1;
        nextBtn.style.display = singlePage ? "none" : "";
      }
      if (dotsEl) {
        dotsEl.style.display = singlePage ? "none" : "";
        const dotBtns = dotsEl.querySelectorAll(".carousel-dot");
        dotBtns.forEach((btn, idx) => {
          const active = idx === currentStop;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-current", active ? "true" : "false");
        });
      }
    }

    function rebuildLayout() {
      stops = computeStops();
      currentStop = findNearestStop(rail.scrollLeft);

      if (dotsEl) {
        const total = stops.length;
        const dots = stops.map((_, idx) =>
          createEl("button", {
            type: "button",
            className: `carousel-dot${idx === currentStop ? " is-active" : ""}`,
            dataset: { stop: idx },
            "aria-label": `Ir para posição ${idx + 1} de ${total}`,
            "aria-current": idx === currentStop ? "true" : "false"
          })
        );
        dotsEl.replaceChildren(...dots);
      }

      updateControlsUI();
    }

    function scrollToStop(targetIdx) {
      stops = computeStops();
      const clamped = Math.max(0, Math.min(stops.length - 1, targetIdx));
      currentStop = clamped;
      updateControlsUI();
      const reduced = document.documentElement.classList.contains("reduce-motion");
      rail.scrollTo({
        left: stops[clamped] || 0,
        behavior: reduced ? "auto" : "smooth"
      });
    }

    prevBtn?.addEventListener("click", () => {
      stops = computeStops();
      scrollToStop(findNearestStop(rail.scrollLeft) - 1);
    });

    nextBtn?.addEventListener("click", () => {
      stops = computeStops();
      scrollToStop(findNearestStop(rail.scrollLeft) + 1);
    });

    dotsEl?.addEventListener("click", (e) => {
      const dot = e.target.closest(".carousel-dot");
      if (!dot) return;
      const idx = Number(dot.dataset.stop);
      if (Number.isFinite(idx)) {
        scrollToStop(idx);
      }
    });

    rail.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stops = computeStops();
        scrollToStop(findNearestStop(rail.scrollLeft) + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stops = computeStops();
        scrollToStop(findNearestStop(rail.scrollLeft) - 1);
      }
    });

    rail.addEventListener(
      "scroll",
      () => {
        if (scrollRaf) return;
        scrollRaf = window.requestAnimationFrame(() => {
          scrollRaf = 0;
          const nextIdx = findNearestStop(rail.scrollLeft);
          if (nextIdx !== currentStop) {
            currentStop = nextIdx;
            updateControlsUI();
          }
        });
      },
      { passive: true }
    );

    window.addEventListener("resize", rebuildLayout);

    refreshVideosCarouselFn = () => {
      window.requestAnimationFrame(rebuildLayout);
    };

    refreshVideosCarouselFn();
  }

  function renderFeaturedVideos(ytTitles = {}, featuredMeta = {}, localThumbs = {}) {
    const rail = document.getElementById("videosRail");
    const pdfList = document.getElementById("videosPdfList");
    if (!rail) return;

    const cards = FEATURED_VIDEOS.map((v, idx) => {
      const title = resolveVideoTitle(v, ytTitles, featuredMeta);
      const safeExternalUrl = sanitizeHttpsUrl(v.url, ALLOWED_EXTERNAL_HOSTS) || "#";
      const localThumb =
        v.thumbKey && localThumbs && typeof localThumbs === "object"
          ? sanitizeLocalAssetPath(localThumbs[v.thumbKey])
          : null;

      const stage = createEl("div", {
        className: "video-stage",
        dataset: { videoIdx: idx }
      });

      if (localThumb) {
        const thumbImg = createEl("img", {
          className: "video-thumb",
          alt: title,
          loading: "lazy"
        });
        thumbImg.addEventListener(
          "error",
          () => {
            thumbImg.remove();
          },
          { once: true }
        );
        thumbImg.src = localThumb;
        stage.appendChild(thumbImg);
      }

      const pill = createEl("span", {
        className: "video-platform-pill",
        textContent: v.plataforma
      });

      const playBtn = createEl(
        "button",
        {
          type: "button",
          className: "video-play-btn",
          dataset: { playIdx: idx },
          "aria-label": `Reproduzir ${title}`
        },
        [makePlayIcon()]
      );

      stage.append(pill, playBtn);

      const foot = createEl("div", { className: "video-foot" }, [
        createEl("div", { className: "video-title", textContent: title }),
        createEl("a", {
          className: "video-ext-link",
          href: safeExternalUrl,
          target: "_blank",
          rel: "noopener noreferrer",
          textContent: `Abrir no ${v.plataforma} ↗`
        })
      ]);

      return createEl("article", { className: "video-card" }, [stage, foot]);
    });

    rail.replaceChildren(...cards);
    refreshVideosCarousel();

    rail.onclick = (e) => {
      const btn = e.target.closest(".video-play-btn");
      if (!btn) return;
      const idx = Number(btn.dataset.playIdx);
      const v = FEATURED_VIDEOS[idx];
      const stage = rail.querySelector(`.video-stage[data-video-idx="${idx}"]`);
      if (!v || !stage) return;

      const safeEmbedUrl = sanitizeHttpsUrl(v.embedUrl, ALLOWED_EMBED_HOSTS);
      if (!safeEmbedUrl) return;

      const iframe = createEl("iframe", {
        src: safeEmbedUrl,
        title: v.titulo,
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
        allowfullscreen: "",
        loading: "lazy",
        referrerpolicy: "strict-origin-when-cross-origin"
      });
      stage.replaceChildren(iframe);
    };

    if (pdfList) {
      const pdfNodes = FEATURED_VIDEOS.map((v) => {
        const title = resolveVideoTitle(v, ytTitles, featuredMeta);
        const safeUrl = sanitizeHttpsUrl(v.url, ALLOWED_EXTERNAL_HOSTS) || "#";
        return createEl("div", { className: "rpg-pdf-item" }, [
          createEl("a", { href: safeUrl, textContent: title }),
          " ",
          createEl("span", { textContent: `— ${v.plataforma}` })
        ]);
      });
      pdfList.replaceChildren(...pdfNodes);
    }
  }

  function renderBarChart(containerId, items, fallbackText, isCity = false) {
    const el = document.getElementById(containerId);
    if (!el) return;

    if (!Array.isArray(items) || items.length === 0) {
      const safeFallback = typeof fallbackText === "string" && fallbackText.trim() ? fallbackText.trim() : "Em breve";
      el.replaceChildren(createEl("div", { className: "metric-mini-val", textContent: safeFallback }));
      return;
    }

    const maxPct = Math.max(...items.map((i) => Number(i?.pct) || 0), 1);
    const rows = items.slice(0, 8).map((item) => {
      const label = String(item?.label || "").slice(0, 80);
      const pct = Math.max(0, Math.min(100, Math.round(Number(item?.pct) || 0)));
      const width = Math.max(8, Math.round((pct / maxPct) * 100));

      const fill = createEl("div", {
        className: `bar-fill${isCity ? " is-city" : ""}`
      });
      fill.style.width = `${width}%`;

      return createEl("div", { className: `bar-row${isCity ? " is-city" : ""}` }, [
        createEl("span", { className: "bar-lbl", title: label, textContent: label }),
        createEl("div", { className: "bar-track" }, [fill]),
        createEl("span", { className: "bar-pct", textContent: `${pct}%` })
      ]);
    });

    el.replaceChildren(createEl("div", { className: "bar-chart" }, rows));
  }

  function renderGenderDonut(containerId, items, fallbackText) {
    const el = document.getElementById(containerId);
    if (!el) return;

    if (!Array.isArray(items) || items.length === 0) {
      const safeFallback = typeof fallbackText === "string" && fallbackText.trim() ? fallbackText.trim() : "Em breve";
      el.replaceChildren(createEl("div", { className: "metric-mini-val", textContent: safeFallback }));
      return;
    }

    const colors = ["#8C52FF", "#6DBFB0", "#7ED956", "#E5A93C"];
    const r = 32;
    const circumference = 2 * Math.PI * r;
    const cleanItems = items.slice(0, 4);
    const total = cleanItems.reduce((sum, i) => sum + (Number(i?.pct) || 0), 0) || 100;
    let offset = 0;

    const svgChildren = [
      createSvgEl("circle", {
        cx: "43",
        cy: "43",
        r: String(r),
        fill: "none",
        stroke: "var(--border)",
        "stroke-width": "12"
      })
    ];

    const legendNodes = [];

    cleanItems.forEach((item, idx) => {
      const pct = Math.max(0, Math.min(100, Math.round(Number(item?.pct) || 0)));
      const dash = (pct / total) * circumference;
      const color = colors[idx % colors.length];

      svgChildren.push(
        createSvgEl("circle", {
          cx: "43",
          cy: "43",
          r: String(r),
          fill: "none",
          stroke: color,
          "stroke-width": "12",
          "stroke-dasharray": `${dash.toFixed(2)} ${circumference.toFixed(2)}`,
          "stroke-dashoffset": (-offset).toFixed(2)
        })
      );
      offset += dash;

      const dot = createEl("span", { className: "donut-dot" });
      dot.style.background = color;

      const labelText = String(item?.short || item?.label || "").slice(0, 40);
      legendNodes.push(
        createEl("div", { className: "donut-item" }, [
          createEl("span", { className: "donut-label" }, [dot, labelText]),
          createEl("span", { className: "donut-pct", textContent: `${pct}%` })
        ])
      );
    });

    const svg = createSvgEl(
      "svg",
      { class: "donut-svg", viewBox: "0 0 86 86", "aria-hidden": "true" },
      svgChildren
    );

    el.replaceChildren(
      createEl("div", { className: "donut-wrap" }, [
        svg,
        createEl("div", { className: "donut-legend" }, legendNodes)
      ])
    );
  }

  function renderFormats(formats) {
    const grid = document.getElementById("formatsGrid");
    if (!grid) return;
    const safeList = Array.isArray(formats) ? formats : [];

    const cards = safeList.map((f) => {
      const titulo = String(f?.titulo || "").slice(0, 120);
      const tag = typeof f?.tag === "string" && f.tag.trim() ? f.tag.trim().slice(0, 40) : "";
      const descricao = String(f?.descricao || "").slice(0, 500);

      return createEl("article", { className: "format-card" }, [
        createEl("div", { className: "format-top" }, [
          createEl("h3", { textContent: titulo }),
          tag ? createEl("span", { className: "badge", textContent: tag }) : null
        ]),
        createEl("p", { textContent: descricao })
      ]);
    });

    grid.replaceChildren(...cards);
  }

  function renderMetrics(data) {
    const syncDot = document.getElementById("syncDot");
    const syncText = document.getElementById("syncText");
    const formattedDate = formatDateBR(data?.updatedAt);

    if (formattedDate) {
      syncDot?.classList.remove("is-pending");
      if (syncText) syncText.textContent = `Última verificação em ${formattedDate}`;
      const pdfChip = document.getElementById("pdfDateChip");
      const pdfChipText = document.getElementById("pdfDateChipText");
      if (pdfChipText) pdfChipText.textContent = `Verificado em ${formattedDate}`;
      if (pdfChip) pdfChip.style.display = "inline-flex";
      const sub = document.getElementById("metricsSubtitle");
      if (sub) {
        sub.textContent = "Alcance referente aos últimos 28 dias • Datas de referência individuais por plataforma";
      }
    } else {
      syncDot?.classList.add("is-pending");
      if (syncText) syncText.textContent = "Aguardando primeira sincronização das APIs";
    }

    function formatPlatformRef(plat, primaryValue) {
      const refDate = formatDateBR(plat?.lastSuccessAt);
      if (refDate) return `Ref.: ${refDate}`;
      if (primaryValue !== null && primaryValue !== undefined && !Number.isNaN(Number(primaryValue))) {
        return "Ref.: manual";
      }
      return "";
    }

    if (typeof data?.profile?.miniBio === "string" && data.profile.miniBio.trim()) {
      const bioEl = document.getElementById("heroBio");
      if (bioEl) bioEl.textContent = data.profile.miniBio;
    }
    if (typeof data?.profile?.baseCity === "string" && data.profile.baseCity.trim()) {
      const cityChip = document.getElementById("cityChip");
      const cityText = document.getElementById("cityChipText");
      if (cityText) cityText.textContent = `Base: ${data.profile.baseCity}`;
      if (cityChip) cityChip.style.display = "inline-flex";
    }
    if (typeof data?.profile?.pricingMode === "string" && data.profile.pricingMode.trim()) {
      const pricingEl = document.getElementById("pricingBadge");
      if (pricingEl) pricingEl.textContent = data.profile.pricingMode;
    }

    const yt = data?.platforms?.youtube;
    const ytSubs = document.getElementById("ytSubscribers");
    const ytViews = document.getElementById("ytViews");
    const ytVideos = document.getElementById("ytVideos");
    const ytRef = document.getElementById("ytUpdatedRef");
    if (ytSubs) ytSubs.textContent = formatNumberBR(yt?.subscribers);
    if (ytViews) ytViews.textContent = formatMiniNumber(yt?.totalViews);
    if (ytVideos) ytVideos.textContent = formatMiniNumber(yt?.videos);
    if (ytRef) ytRef.textContent = formatPlatformRef(yt, yt?.subscribers);

    const ig = data?.platforms?.instagram;
    const igFollowers = document.getElementById("igFollowers");
    const igPosts = document.getElementById("igPosts");
    const igReach = document.getElementById("igReach");
    const igRef = document.getElementById("igUpdatedRef");
    if (igFollowers) igFollowers.textContent = formatNumberBR(ig?.followers);
    if (igPosts) igPosts.textContent = formatMiniNumber(ig?.posts);
    if (igReach) igReach.textContent = formatMiniNumber(ig?.monthlyReach);
    if (igRef) igRef.textContent = formatPlatformRef(ig, ig?.followers);

    const tt = data?.platforms?.tiktok;
    const ttFollowers = document.getElementById("ttFollowers");
    const ttLikes = document.getElementById("ttLikes");
    const ttVideos = document.getElementById("ttVideos");
    const ttRef = document.getElementById("ttUpdatedRef");
    if (ttFollowers) ttFollowers.textContent = formatNumberBR(tt?.followers);
    if (ttLikes) ttLikes.textContent = formatMiniNumber(tt?.totalLikes);
    if (ttVideos) ttVideos.textContent = formatMiniNumber(tt?.videos);
    if (ttRef) ttRef.textContent = formatPlatformRef(tt, tt?.followers);

    const demo = data?.demographics;
    const demoDate = formatDateBR(demo?.referenceDate);
    const demoNoteText = demoDate ? `Instagram • ${demoDate}` : "Base Instagram";
    for (const noteId of ["demoAgeNote", "demoGenderNote", "demoCityNote"]) {
      const noteEl = document.getElementById(noteId);
      if (noteEl) noteEl.textContent = demoNoteText;
    }
    renderBarChart("demoAgeChart", demo?.ageBreakdown, demo?.ageRange, false);
    renderGenderDonut("demoGenderChart", demo?.genderBreakdown, demo?.genderSplit);
    renderBarChart("demoCityChart", demo?.cityBreakdown, demo?.topLocations, true);

    if (data?.rpgVideoDates && typeof data.rpgVideoDates === "object") {
      rpgVideoDatesMap = data.rpgVideoDates;
      if (typeof renderRpgFn === "function") renderRpgFn();
    }

    renderFeaturedVideos(
      data?.ytVideoTitles || {},
      data?.featuredVideosMeta || {},
      data?.localThumbs || {}
    );

    renderFormats(data?.formats);

    // Bloco de contato do PDF (sempre link clicável HTTPS validado)
    const defaultPublicUrl = "https://diegoblond.github.io/MediaKitElBlond/";
    const candidateUrl = isPlaceholder(BUILD_CONFIG.publicUrl)
      ? defaultPublicUrl
      : BUILD_CONFIG.publicUrl;
    const basePublicUrl = sanitizeHttpsUrl(candidateUrl, ALLOWED_EXTERNAL_HOSTS) || defaultPublicUrl;
    const contactHref = basePublicUrl.includes("#")
      ? basePublicUrl
      : `${basePublicUrl.replace(/\/$/, "")}/#sec-contato`;

    const pdfLinkEl = document.getElementById("pdfPublicUrlLink");
    if (pdfLinkEl) {
      pdfLinkEl.href = contactHref;
      pdfLinkEl.textContent = contactHref;
    }

    if (!isPlaceholder(BUILD_CONFIG.commercialEmailPdf)) {
      const emailEl = document.getElementById("pdfEmailLine");
      if (emailEl) {
        emailEl.textContent = `E-mail comercial: ${BUILD_CONFIG.commercialEmailPdf}`;
        emailEl.style.display = "block";
      }
    }
  }

  // Máscara suave de WhatsApp brasileiro mantendo compatibilidade com autofill (autocomplete="tel")
  function formatBrPhone(raw) {
    let digits = raw.replace(/\D/g, "");
    if (digits.startsWith("55") && digits.length >= 12) {
      digits = digits.slice(2);
    }
    digits = digits.slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  function buildLeadWhatsAppLink(rawPhone, name, brand) {
    let digits = rawPhone.replace(/\D/g, "");
    if (!digits) return "";
    if (!digits.startsWith("55") && (digits.length === 10 || digits.length === 11)) {
      digits = `55${digits}`;
    }
    const brandPart = brand ? ` da ${brand}` : "";
    const greeting = encodeURIComponent(
      `Olá ${name}! Recebi seu contato${brandPart} pelo Mídia Kit do ElBlond (@elblond_oficial). Vamos conversar?`
    );
    return `https://wa.me/${digits}?text=${greeting}`;
  }

  // Sitekey oficial gratuita do Web3Forms para validação server-side via hCaptcha
  const WEB3FORMS_HCAPTCHA_SITEKEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";
  const CONSENT_TEXT_VERSION = "2026-12-22-v1";
  const PRIVACY_POLICY_VERSION = "2026-12-22";

  function initCommercialForm() {
    const form = document.getElementById("commercialForm");
    const nameInput = document.getElementById("leadName");
    const brandInput = document.getElementById("leadBrand");
    const phoneInput = document.getElementById("leadWhatsapp");
    const emailInput = document.getElementById("leadEmail");
    const msgInput = document.getElementById("leadMessage");
    const consentInput = document.getElementById("leadIntlConsent");
    const captchaContainer = document.getElementById("hcaptchaContainer");
    const captchaHint = document.getElementById("captchaHint");
    const fieldCaptchaWrap = document.getElementById("fieldCaptcha");
    const fieldConsentWrap = document.getElementById("fieldConsent");
    const nameCounter = document.getElementById("nameCharCounter");
    const brandCounter = document.getElementById("brandCharCounter");
    const emailCounter = document.getElementById("emailCharCounter");
    const msgCounter = document.getElementById("msgCharCounter");
    const statusBox = document.getElementById("formStatus");
    const submitBtn = document.getElementById("submitBtn");

    if (
      !form ||
      !nameInput ||
      !brandInput ||
      !phoneInput ||
      !emailInput ||
      !msgInput ||
      !consentInput ||
      !statusBox ||
      !submitBtn
    ) {
      return;
    }

    const formReadyAt = Date.now();
    let lastSuccessSubmitAt = 0;
    let hcaptchaWidgetId = null;
    let hcaptchaLoadPromise = null;

    const fieldMap = [
      { input: nameInput, wrap: document.getElementById("fieldName") },
      { input: phoneInput, wrap: document.getElementById("fieldWhatsapp") },
      { input: emailInput, wrap: document.getElementById("fieldEmail") },
      { input: msgInput, wrap: document.getElementById("fieldMessage") },
      { input: consentInput, wrap: fieldConsentWrap }
    ];

    function setFieldError(wrap, input, hasError) {
      if (!wrap) return;
      wrap.classList.toggle("has-error", hasError);
      if (input && typeof input.setAttribute === "function") {
        input.setAttribute("aria-invalid", hasError ? "true" : "false");
      }
    }

    function clearAllErrors() {
      fieldMap.forEach(({ input, wrap }) => setFieldError(wrap, input, false));
      setFieldError(fieldCaptchaWrap, captchaContainer, false);
    }

    function ensureHcaptchaLoaded() {
      if (isPdfMode || !captchaContainer) return Promise.resolve(false);
      if (hcaptchaWidgetId !== null) return Promise.resolve(true);
      if (hcaptchaLoadPromise) return hcaptchaLoadPromise;

      hcaptchaLoadPromise = new Promise((resolve) => {
        const mountWidget = () => {
          const started = Date.now();
          const poll = () => {
            if (window.hcaptcha && typeof window.hcaptcha.render === "function") {
              try {
                const activeTheme =
                  document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
                hcaptchaWidgetId = window.hcaptcha.render(captchaContainer, {
                  sitekey: WEB3FORMS_HCAPTCHA_SITEKEY,
                  theme: activeTheme,
                  callback: () => {
                    setFieldError(fieldCaptchaWrap, captchaContainer, false);
                  }
                });
                if (captchaHint) {
                  captchaHint.textContent = "Marque a verificação antispam acima para liberar o envio.";
                }
                resolve(true);
              } catch {
                hcaptchaLoadPromise = null;
                resolve(false);
              }
              return;
            }
            if (Date.now() - started > 5000) {
              hcaptchaLoadPromise = null;
              resolve(false);
              return;
            }
            setTimeout(poll, 60);
          };
          poll();
        };

        if (window.hcaptcha && typeof window.hcaptcha.render === "function") {
          mountWidget();
          return;
        }

        const script = document.createElement("script");
        script.src = "https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&hl=pt";
        script.async = true;
        script.defer = true;
        script.addEventListener("load", mountWidget, { once: true });
        script.addEventListener(
          "error",
          () => {
            hcaptchaLoadPromise = null;
            resolve(false);
          },
          { once: true }
        );
        document.head.appendChild(script);
      });

      return hcaptchaLoadPromise;
    }

    // Carrega o hCaptcha SOMENTE após o visitante marcar o consentimento específico (LGPD art. 33, VIII)
    consentInput.addEventListener("change", () => {
      if (consentInput.checked) {
        if (captchaHint && hcaptchaWidgetId === null) {
          captchaHint.textContent = "Carregando verificação antispam (hCaptcha)...";
        }
        void ensureHcaptchaLoaded();
      }
    });

    const trackedCounters = [
      { input: nameInput, counter: nameCounter, max: 40, warnAt: 35 },
      { input: brandInput, counter: brandCounter, max: 50, warnAt: 44 },
      { input: emailInput, counter: emailCounter, max: 60, warnAt: 52 },
      { input: msgInput, counter: msgCounter, max: 500, warnAt: 430 }
    ];

    function enforceLimitAndUpdateCounters() {
      for (const { input, counter, max, warnAt } of trackedCounters) {
        if (!input) continue;
        if (input.value.length > max) {
          input.value = input.value.slice(0, max);
        }
        if (counter) {
          const len = input.value.length;
          counter.textContent = `${len} / ${max}`;
          counter.classList.toggle("is-near", len >= warnAt);
        }
      }
    }

    brandInput.addEventListener("input", enforceLimitAndUpdateCounters);

    fieldMap.forEach(({ input, wrap }) => {
      const evtName = input === consentInput ? "change" : "input";
      input.addEventListener(evtName, () => {
        if (input === phoneInput) {
          phoneInput.value = formatBrPhone(phoneInput.value);
        }
        enforceLimitAndUpdateCounters();
        if (wrap?.classList.contains("has-error")) {
          setFieldError(wrap, input, false);
        }
      });
    });

    enforceLimitAndUpdateCounters();

    function showStatus(type, message) {
      statusBox.className = `form-status is-visible is-${type}`;
      statusBox.textContent = message;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearAllErrors();

      const nome = nameInput.value.trim();
      const empresa = brandInput.value.trim();
      const whatsapp = phoneInput.value.trim();
      const email = emailInput.value.trim();
      const formato = document.getElementById("leadFormat")?.value || "";
      const mensagem = msgInput.value.trim();
      const consentOk = Boolean(consentInput.checked);
      const botcheck = Boolean(form.querySelector('input[name="botcheck"]')?.checked);

      // Proteções antispam: honeypot + tempo mínimo humano + cooldown entre envios
      if (botcheck) return;
      if (Date.now() - formReadyAt < 1200) {
        showStatus("warn", "Aguarde um instante e confirme o envio da proposta.");
        return;
      }
      if (lastSuccessSubmitAt && Date.now() - lastSuccessSubmitAt < 30_000) {
        showStatus("warn", "Sua proposta já foi enviada há poucos segundos. Aguarde um instante antes de enviar outra.");
        return;
      }

      const digits = whatsapp.replace(/\D/g, "");
      const emailValid = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      const checks = [
        { ok: Boolean(nome) && nome.length <= 40, wrap: document.getElementById("fieldName"), input: nameInput },
        { ok: digits.length >= 10 && digits.length <= 11, wrap: document.getElementById("fieldWhatsapp"), input: phoneInput },
        { ok: emailValid && email.length <= 60, wrap: document.getElementById("fieldEmail"), input: emailInput },
        { ok: Boolean(mensagem) && mensagem.length <= 500, wrap: document.getElementById("fieldMessage"), input: msgInput },
        { ok: consentOk, wrap: fieldConsentWrap, input: consentInput }
      ];

      let firstInvalid = null;
      checks.forEach(({ ok, wrap, input }) => {
        if (!ok) {
          setFieldError(wrap, input, true);
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (firstInvalid) {
        showStatus("error", "Revise os campos destacados em vermelho antes de enviar.");
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      const safeEmpresa = empresa.slice(0, 50);
      const waLink = buildLeadWhatsAppLink(whatsapp, nome, safeEmpresa);
      const senderLabel = safeEmpresa ? `${nome} (${safeEmpresa})` : nome;
      const resumoAlerta = `${senderLabel} tentou contato pelo Mídia Kit — chamar no WhatsApp: ${waLink}`;

      const rawEndpoint = BUILD_CONFIG.formEndpoint;
      if (isPlaceholder(rawEndpoint)) {
        showStatus(
          "warn",
          `Modo prévia local (Secret COMMERCIAL_FORM_ENDPOINT ainda não configurado). Notificação pronta que será enviada ao ElBlond: "${resumoAlerta}"`
        );
        return;
      }

      const safeEndpoint = sanitizeHttpsUrl(rawEndpoint, null);
      if (!safeEndpoint) {
        showStatus("error", "Configuração de envio indisponível no momento.");
        return;
      }

      const captchaReady = await ensureHcaptchaLoaded();
      if (!captchaReady || hcaptchaWidgetId === null || !window.hcaptcha) {
        setFieldError(fieldCaptchaWrap, captchaContainer, true);
        showStatus(
          "error",
          "Não foi possível carregar a verificação antispam (hCaptcha). Verifique bloqueadores de conteúdo no navegador e tente novamente."
        );
        return;
      }

      const captchaToken = String(window.hcaptcha.getResponse(hcaptchaWidgetId) || "").trim();
      if (!captchaToken) {
        setFieldError(fieldCaptchaWrap, captchaContainer, true);
        showStatus("error", "Conclua a verificação antispam (hCaptcha) antes de enviar.");
        captchaContainer?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Enviando...";

      try {
        const submittedAtUtc = new Date().toISOString();
        const payload = {
          "h-captcha-response": captchaToken,
          subject: `[Mídia Kit ElBlond] Novo contato: ${senderLabel}`,
          from_name: "Mídia Kit ElBlond",
          nome,
          empresa: safeEmpresa || "Não informada",
          whatsapp_informado: whatsapp,
          link_whatsapp_para_responder: waLink,
          alerta_rapido: resumoAlerta,
          email: email || "Não informado",
          formato_parceria: formato,
          mensagem,
          consentimento_transferencia_internacional:
            "Autorizado especificamente pelo titular no envio (LGPD art. 33, VIII)",
          consentimento_versao_texto: CONSENT_TEXT_VERSION,
          politica_privacidade_versao: PRIVACY_POLICY_VERSION,
          submissao_horario_utc: submittedAtUtc
        };

        if (!isPlaceholder(BUILD_CONFIG.formAccessKey)) {
          payload.access_key = BUILD_CONFIG.formAccessKey;
        }

        const res = await fetch(safeEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        lastSuccessSubmitAt = Date.now();
        form.reset();
        if (window.hcaptcha && hcaptchaWidgetId !== null) {
          window.hcaptcha.reset(hcaptchaWidgetId);
        }
        clearAllErrors();
        enforceLimitAndUpdateCounters();
        showStatus(
          "success",
          "Proposta enviada com sucesso! O ElBlond recebeu seu WhatsApp e retornará o contato em breve."
        );
      } catch {
        if (window.hcaptcha && hcaptchaWidgetId !== null) {
          try {
            window.hcaptcha.reset(hcaptchaWidgetId);
          } catch {
            // Ignora erro de reset do widget
          }
        }
        showStatus("error", "Não foi possível enviar agora. Confirme o hCaptcha e tente novamente em alguns instantes.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Enviar proposta";
      }
    });

    // Habilita o botão SOMENTE após o interceptador seguro de POST/fetch estar registrado
    submitBtn.disabled = false;
  }

  function initQuickNav() {
    const linksWrap = document.getElementById("quickNavLinks");
    const navItems = Array.from(document.querySelectorAll("[data-nav-target]"));
    if (!navItems.length) return;

    const targetMap = new Map();
    const sections = [];
    navItems.forEach((item) => {
      const id = item.getAttribute("data-nav-target");
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      targetMap.set(id, item);
      sections.push({ id, el: target });
    });

    if (!sections.length) return;

    let currentActiveId = null;

    const setActive = (id) => {
      if (!id || id === currentActiveId) return;
      currentActiveId = id;

      navItems.forEach((item) => {
        const isCurrent = item.getAttribute("data-nav-target") === id;
        item.classList.toggle("is-active", isCurrent);
        if (isCurrent) {
          item.setAttribute("aria-current", "location");
        } else {
          item.removeAttribute("aria-current");
        }
      });

      const activeLink = targetMap.get(id);
      if (linksWrap && activeLink && linksWrap.contains(activeLink)) {
        const wrapRect = linksWrap.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        if (linkRect.left < wrapRect.left || linkRect.right > wrapRect.right) {
          const reduced = document.documentElement.classList.contains("reduce-motion");
          linksWrap.scrollTo({
            left: activeLink.offsetLeft - linksWrap.clientWidth / 2 + activeLink.clientWidth / 2,
            behavior: reduced ? "auto" : "smooth"
          });
        }
      }
    };

    const computeActiveByScroll = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (scrollBottom >= docHeight - 40) {
        setActive(sections[sections.length - 1].id);
        return;
      }

      // Linha de referência logo abaixo da barra sticky
      const probeY = Math.min(180, Math.round(window.innerHeight * 0.28));
      let activeId = sections[0].id;
      for (const section of sections) {
        const rect = section.el.getBoundingClientRect();
        if (rect.top <= probeY) {
          activeId = section.id;
        } else {
          break;
        }
      }
      setActive(activeId);
    };

    let ticking = false;
    const onScrollOrResize = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        computeActiveByScroll();
      });
    };

    navItems.forEach((item) => {
      item.addEventListener("click", () => {
        const id = item.getAttribute("data-nav-target");
        if (id) setActive(id);
      });
    });

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    computeActiveByScroll();
  }

  async function bootstrap() {
    initHeroAvatarFallback();
    initControls();
    initQuickNav();
    renderPartners();
    initRpgPortfolio();
    renderFeaturedVideos();
    initCommercialForm();

    try {
      const res = await fetch("data/metrics.json", { cache: "no-store" });
      if (!res.ok) throw new Error("metrics.json indisponível");
      const data = await res.json();
      renderMetrics(data);
    } catch {
      renderMetrics({});
    } finally {
      document.body.setAttribute("data-hydrated", "true");
    }
  }

  bootstrap();
})();
