# CHECKLIST BLINDADO — HB STUDIO & PALCO TV (`v5.5.3 Modular`)

> **Lei Imutável do Projeto:** Nenhuma função existente foi removida. A pasta `estudio_v5_5/` é 100% independente — suas pastas `estudio/` e `estudio_v5_4/` permanecem intactas.

---

## 1. Novidades Consolidadas na `v5.5.3`

### A · SmartBox Universal (6 Rotas Completas no Estúdio E no Palco TV)
1. **Rota Cinema & Aulas:** YouTube (vídeo, Shorts, live e **Playlists**), Vimeo, Dailymotion, **Loom**, **Twitch**, **Streamable**, Google Drive Vídeo, MP4/WebM e **Stream Ao Vivo HLS (`.m3u8`)** sob demanda.
2. **Rota Estúdio de Som:** Áudios diretos (`.mp3`, `.wav`, `.m4a`, `.flac`) + embeds nativos para **Spotify**, **SoundCloud** e **Deezer**.
3. **Rota Biblioteca & Leitor:** **PDFs** externos (Google Docs Viewer + Tela Cheia), **Office** (`.docx`, `.pptx`, `.xlsx`), **Pastas do Google Drive** (`/drive/folders/` em grade embutida), **Google Forms**, **E-books (`.epub`)** e leitura dark nativa de **`.md`/`.txt`** locais.
4. **Rota Gráficos & Interativos:** Conversores automáticos para **Canva**, **Looker Studio**, **Power BI**, **Figma**, **Miro**, **CodePen**, **TradingView** e Google Docs/Sheets/Slides.
5. **Rota Portal / Notícia / Vitrine (Cartão Editorial Rico):** Portais de notícias e lojas abrem como **Cartão Editorial Profissional** com botão direto para a fonte e opção secundária *Tentar Incorporar Aqui*.
6. **Rota Cofre Local Ampliado (`IndexedDB`):** Upload local liberado para **Imagem (incluindo `.jfif`), Vídeo, Áudio, PDF, E-book, Markdown e TXT**.

### B · Palco de Monitores (4 Modos de Escala + Mãozinha `✋`)
- Disponível tanto no **Modal de Preview da Rede Social (`estudio_v5_5/index.html`)** quanto no **Palco TV (`estudio_v5_5/palco_tv/index.html`)**:
  - **`50%`** (Mini-Monitor compacto) · **`ATUAL`** (padrão intacto) · **`REAL`** (1:1 nativo) · **`+50%`** (Zoom 150%) + **`✋ Mãozinha`** (arrastar X/Y + scroll + duplo clique para centralizar).

### C · Addon Palco TV v5.5.3 (`estudio_v5_5/palco_tv/`)
- **SmartBox Universal Integrada (`palco_tv/js/hb_tv_palco.js`):** Suporte completo às 6 rotas direto na barra do Palco TV e via cast do Estúdio.
- **Ambilight Estático Ultraleve:** Capa desfocada via CSS + micro-grade obsidiana (zero vídeo duplicado).
- **2 Cards Laterais `1:1` Contextuais:** Alimentados por `palco_tv/vitrine_cards_1x1.json` (Asa Esquerda: Oferta Afiliado + QR Code; Asa Direita: Patrocinador Local / WhatsApp + QR Code). Recolhem automaticamente no modo `16:9` e no celular.
- **3 Modos de Tela Preservados:** **`2D`** · **`Cabine Curva (3D Leve com Vídeo Reto a 60 FPS + Asas 3D)`** · **`3D Lite Otimizado`** (sem `backdrop-filter` pesado, `contain: layout paint` e neon sem repaint).
- **Conexão Ao Vivo:** Recebe transmissões direto da Bancada e da Rede Social via `BroadcastChannel('hb_brute_cast')`.

---

## 2. Como Testar no PC Local

1. Extraia **`HB_Studio_v5_5_1_Modular.zip`** na pasta servida pelo seu servidor local (ex.: ao lado de `estudio/` e `studiodata/`, ou em uma pasta dedicada servida em outra porta como `python -m http.server 8002`).
2. Abra o Estúdio + Rede Social v5.5.3: **`http://localhost:8001/estudio_v5_5/`** (ou na porta `8002`).
3. Abra o Palco TV v5.5.3 (ou clique no botão `🎬 Palco TV` no menu lateral): **`http://localhost:8001/estudio_v5_5/palco_tv/`**
