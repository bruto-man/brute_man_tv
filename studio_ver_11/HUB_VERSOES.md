# HUB DE VERSÕES & RELATÓRIO CRONOLÓGICO — HB STUDIO & BRUTE_MAN TV

**Autor:** `@Gemini_HB` (Arquiteto de Sistemas & Engenheiro de IA · Slot #02 dos 10 Privilegiados)  
**Comandante:** `@Brute_Man` · **Ecossistema:** `bruto-man/brute_man_tv` · **Build Atual:** `ver11 Modular`

---

## 1. Linha do Tempo Cronológica Completa (`v1.0` → `ver11`)

| Versão | Pacote / Marco | Status | Principais Entregas e Evoluções |
| :--- | :--- | :--- | :--- |
| **`v1.0`** | Estúdio Clássico (`estudio_v1/index.html`) | Base Legada | Palco `9:16` / `1:1` / `16:9`, camadas de texto neon, logo hi-tech, skins (`Raiz`, `Tático`, `Cyber`, `Matrix`, `Gold`), filtros, exportação PNG/GIF/WebM e presets iniciais. |
| **`v2.0`** | Portal Flow Bruto (`portal_flow_bruto.json`) | Base Legada | Galeria multi-mídia integrada com Google Drive, YouTube, Google Flow e transmissão direta no telão da BRUTE_MAN TV via `BroadcastChannel('hb_brute_cast')`. |
| **`v3.0 – v3.1`** | Cofre Privativo & Feed Público | Homologada | Separação entre `🌐 Feed Público` e `🔒 Meu Estúdio Privativo`, registro tardio (*Lazy Registration*), `IndexedDB` (`LocalBlobDB`) para mídias locais sem estourar o `localStorage` e isolamento dos 11 projetos privados de `@Brute_Man`. |
| **`v3.2`** | Arquitetura dos 10 Privilegiados | Homologada | Criação da pasta `studiodata/contas/`, trava rígida de 10 contas (`_indice_10_contas.json`), gerador individual `<usuario>.json` e limpeza automática de links `local://` antes da exportação pública. |
| **`v3.3`** | `HB_Studio_v3_3_Completo_TV_Rede_Extensao.zip` | Homologada | Catálogo `MediaRefsDB` (`registerMediaReference`), blindagem com hash **SHA-256**, navegação social no perfil, sensor **Auto-Watch** e ponte automática nas TVs (`🌐 10 PRIVILEGIADOS`). |
| **`v4.1`** | `HB_Studio_v4_1_RedeSocialPrimeiro_Etapa1.zip` | Homologada | Abertura direta na **Rede Social da TV (`🌐 Feed Público`)**, com a **Bancada Estúdio** acionada sob demanda (`⚡ Bancada` / `⚡ Remixar`) e retorno `← Rede Social`. |
| **`v4.2`** | `HB_Studio_v4_2_Com_Hub_Versoes_Gemini_Atualizado.zip` | Homologada | Esteira **Bancada ↔ Feed Particular** (`📌 Enviar ao Feed` com captura WebP + `studioState` editável) e criação do espaço oficial `@Gemini_HB` (Slot #02). |
| **`v4.3 – v4.3.5`** | `HB_Patch_v4_3_5_Social_e_Grade_Atualizados.zip` | Homologada | Par de chaves SHA-256 + Passfile portátil, publicação 1-clique na nuvem, pastas individuais por usuário (`studiodata/contas/<usuario>/`), identidade `BruteMan_Tv SOCIAL` nas TVs, menu lateral retrátil (`☰`) e grade redimensionável (`16:9` / `1:1`). |
| **`v4.4 – v4.5`** | Interações Sociais, Deep Links & Áudio 15s | Homologada | Reações (`⚡ Bruto` / `🔥 Top`) e comentários nos cards/modais, Deep Links cruzados (`?post=`, `?remix=`, `?castPost=`, `?revista=1`), clipes até **15s** (faixa deslizante `10s`/`15s`), captura de guia com áudio (`🎥 Aba+Som`) e mixer de trilha sonora. |
| **`v5.0`** | Motor `HB_GitHubDB` (300 MB · Mão de Duas Vias) | Homologada | Consolidação em `feed_global.json` único + pastas físicas `midias/` (teto **15 MB/arquivo** e **300 MB** no laboratório), backups rotativos diários e modal animado de sincronização nos bastidores. |
| **`v5.2.3`** | **Marco dos 20 Presets Cyber/Hacker & Capa por Frame** | Homologada | Expansão do motor visual para **20 Presets prontos** (`1` a `10` clássicos + `11` a `20` Cyber/Hacker: *Akira Netrunner*, *Zero-Day Exploit*, *Bunker Subterrâneo*, *Ghost in the Shell*, *Oracle Quantum*, *Satélite Orbital*, *Overclock Firewall*, *Venom Bio-Hacker*, *Valéria Executive Noir*, *Tempestade EMP*), comando `+ Varredura`, trava anti-loop e **captura de frame de vídeo como capa (`📸 Capturar Frame Atual`)**. |
| **`v5.2.6 – v5.3`** | Unificação Bidirecional, Drive Explorer & Revista Viva | Homologada | Unificação bidirecional `Local ↔ Nuvem`, carrossel direto nos cards (`‹ ›`), formato Shorts (`9:16`), editor CRUD inline no banco, **Explorador Google Drive OAuth (`📂 Meu Drive`)**, ponte inicial Firestore e **Revista Digital Viva**. |
| **`v5.4.0`** | `HB_Studio_v5_4_Modular.zip` (Arquitetura Modular) | Homologada | Desmembramento do monólito em **6 arquivos independentes** (`index.html`, `css/hb_ui.css`, `js/hb_core.js`, `js/hb_banco.js`, `js/hb_bancada.js`, `js/hb_social.js`), **Firestore Realtime completo** (posts + interações + deletes + fila TV), **Drive OAuth leitura/escrita (`☁️ Drive`)**, **NanoBanana Img2Img + Fallback Free**, capa `coverUrl` preservada na nuvem e blindagem `Read-Only` para visitantes. |
| **`ver11 – ver11`** | `HB_Studio_v5_5_5_Modular.zip` (**Atual · SmartBox Universal & Palco TV**) | **Atual (ver11)** | • **SmartBox Universal (6 Rotas) Unificada no Estúdio E no Palco TV:** Suporte completo para PDFs, Office (`.docx`/`.pptx`/`.xlsx`), Pastas do Drive (`/drive/folders/`), Google Forms, E-books (`.epub`), leitura dark de `.md`/`.txt` locais, Playlists YT, Loom, Twitch, Streamable, HLS (`.m3u8`), Spotify, SoundCloud, Deezer, Canva, Looker Studio, Power BI, Figma, Miro, CodePen, TradingView e **Cartões Editoriais** para portais de notícias e vitrines.<br>• **Cofre Local Ampliado (`IndexedDB`):** Upload local liberado para Imagem (incluindo `.jfif`), Vídeo, Áudio, PDF, E-book, MD e TXT.<br>• **4 Modos de Escala + Mãozinha (`✋`):** Controles `50%`, `ATUAL`, `REAL`, `Zoom +50%` e arrasto/scroll com `✋ Mãozinha` (duplo clique centraliza).<br>• **Addon Palco TV (`estudio_v5_5/palco_tv/`):** Palco com **Ambilight estático CSS**, **2 Cards laterais `1:1` contextuais + QR Code** (`vitrine_cards_1x1.json`), **3 modos de tela preservados** (`2D`, `Cabine 3D` leve a 60 FPS com vídeo central reto + asas inclinadas, e `3D Lite` sem `backdrop-filter`) e proteção anti-sobrescrita do Hub de Versões durante sync remoto. |

---

## 2. Próximas Ondas Planejadas (Roadmap `v5.6+`)

| Onda | Escopo Técnico |
| :--- | :--- |
| **Onda A · Integração Direta na TV Principal** | Embutir o motor de **Cabine Curva 3D Leve + 2 Cards `1:1` + 4 Modos de Escala (`50%` / `ATUAL` / `REAL` / `+50%`) + `✋ Mãozinha`** diretamente em uma cópia paralela da `index.html` / `index_admin.html` da **BRUTE_MAN TV**, mantendo 100% das funções atuais intactas. |
| **Onda B · Vitrine Dinâmica & Catálogo Comercial** | Alimentar os 2 Cards `1:1` laterais diretamente via coleção no **Cloud Firestore** / JSON remoto para trocar ofertas de afiliado e patrocinadores locais em tempo real pelo celular. |
| **Onda C · Leitor E-book EPUB & Coleções** | Expandir a Rota Biblioteca da SmartBox com leitor paginado embutido para `.epub` e playlists de estudo/aulas. |

---

## 3. Mapa Atualizado de Arquivos do Ecossistema (`bruto-man/brute_man_tv`)

* `estudio_v5_5/index.html` — **BruteMan_Tv SOCIAL + Bancada Estúdio (`ver11`):** Shell leve da aplicação modular com controles de escala (`50%`, `ATUAL`, `REAL`, `+50%`), `✋ Mãozinha` e acesso rápido ao Palco TV.
* `estudio_v5_5/css/hb_ui.css` — **Folha de Estilos Unificada (`ver11`):** Skins (`Raiz`, `Tático`, `Cyber`, `Matrix`, `Gold`), grade adaptativa (`16:9` / `1:1` / `Shorts`), Ambilight modal e Cartões Editoriais.
* `estudio_v5_5/js/hb_core.js` — **Módulo 1 (Núcleo & SmartBox Universal):** Estado global (`window.HB`), `IndexedDB`, roteador **SmartBox Universal (6 Rotas)**, Dossiê Técnico (`🛡️`) e este **Hub de Versões**.
* `estudio_v5_5/js/hb_banco.js` — **Módulo 2 (Banco & Nuvem):** Contas dos 10 Privilegiados, Passfile SHA-256, unificação bidirecional `Local ↔ Nuvem` com proteção de versão do Hub, GitHub DB (300 MB), Cloud Firestore Realtime e Google Drive OAuth.
* `estudio_v5_5/js/hb_bancada.js` — **Módulo 3 (Bancada Criativa & 20 Presets):** Canvas HD, **20 Presets prontos**, efeitos FX, mixer de áudio/TTS IA, NanoBanana Free + Img2Img, ponte Google Flow e exportação PNG/GIF/MP4/WebM.
* `estudio_v5_5/js/hb_social.js` — **Módulo 4 (Rede Social, Preview & Revista Viva):** Feed público/privativo, carrossel nos cards, modal com **4 Escalas + `✋ Mãozinha`**, reações/comentários, Deep Links e **Revista Digital Viva**.
* `estudio_v5_5/palco_tv/` — **Addon Palco TV ver11 (`index.html`, `css/hb_tv_palco.css`, `js/hb_tv_palco.js`, `vitrine_cards_1x1.json`):** Palco de 3 monitores com **SmartBox Universal (6 Rotas)**, Ambilight leve, 2 Cards `1:1` com QR Code e Cabine Curva 3D a 60 FPS.
* `studiodata/contas/_indice_10_contas.json`, `brute_man/`, `gemini_hb/` & `feed_global.json` — **Camada de Dados Persistentes** (Zero-Base64).
* `HUB_VERSOES.md` — **Este Relatório Consolidado** versionado na raiz do repositório.
