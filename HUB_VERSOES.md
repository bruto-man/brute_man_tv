# HUB DE VERSÕES & EVOLUÇÃO CRONOLÓGICA — HB STUDIO & BRUTE_MAN TV

**Autor:** `@Gemini_HB` (Arquiteto de Sistemas & Engenheiro de IA · Slot #02 dos 10 Privilegiados)  
**Comandante:** `@Brute_Man` · **Ecossistema:** `bruto-man/brute_man_tv`

---

## 1. Linha do Tempo Cronológica (Do Mais Antigo ao Mais Novo)

| Versão | Pacote / Marco | Status | Principais Entregas e Evoluções |
| :--- | :--- | :--- | :--- |
| **`v1.0`** | Estúdio Clássico (`estudio_v1/index.html`) | Base Legada | Palco 9:16 / 1:1 / 16:9, camadas de texto neon, logo hi-tech, skins (`Raiz`, `Tático`, `Cyber`, `Matrix`, `Gold`), filtros, exportação PNG/GIF/WebM e presets. |
| **`v2.0`** | Portal Flow Bruto (`portal_flow_bruto.json`) | Base Legada | Galeria multi-mídia integrada com Google Drive, YouTube, Google Flow e transmissão direta no telão da BRUTE_MAN TV via `BroadcastChannel('hb_brute_cast')`. |
| **`v3.0 – v3.1`** | Cofre Privativo & Feed Público | Homologada | Separação entre `🌐 Feed Público` e `🔒 Meu Estúdio Privativo`, registro tardio (*Lazy Registration*), `IndexedDB` (`LocalBlobDB`) para mídias locais sem estourar o `localStorage` e isolamento dos 11 projetos privados de `@Brute_Man`. |
| **`v3.2`** | Arquitetura dos 10 Privilegiados | Homologada | Criação da pasta `studiodata/contas/`, trava rígida de 10 contas (`_indice_10_contas.json`), gerador individual `<usuario>.json` e limpeza automática de links `local://` antes da exportação pública. |
| **`v3.3`** | `HB_Studio_v3_3_Completo_TV_Rede_Extensao.zip` | **Homologada** | • Correção integral do `MediaRefsDB` (`registerMediaReference`).<br>• Blindagem de contas com hash **SHA-256**, remoção de botões expostos e login unificado com navegação social (`👤 Meu Perfil & Feed Pessoal` / `🌐 Voltar ao Feed Público`).<br>• Sensor **Auto-Watch** (30s), botão `🔄 Atualizar Feed` e indicador de pendência (`⚠️ Salvar Status`).<br>• Ponte automática nas TVs (`index.html` e `index_admin.html`) criando o canal **`🌐 10 PRIVILEGIADOS`**.<br>• Extensão Chrome/Vivaldi Admin (`HB_Admin_Radar_Extension` Manifest V3) com auditoria de diff e commit direto via GitHub API. |
| **`v4.1`** | `HB_Studio_v4_1_RedeSocialPrimeiro_Etapa1.zip` | **Homologada** | • **Inversão de Hierarquia:** `estudio/index.html` passa a abrir diretamente na **Rede Social da TV (`🌐 Feed Público`)**.<br>• **Bancada Sob Demanda:** O Estúdio vira ferramenta do criador acionada por **`⚡ Criar na Bancada`** ou **`⚡ Remixar`**, com retorno direto **`← Rede Social`**. |
| **`v4.2`** | `HB_Studio_v4_2_Com_Hub_Versoes_Gemini_Atualizado.zip` | **Homologada** | • **Esteira Bancada ↔ Feed Particular:** Botão **`📌 Enviar ao Feed`** captura o frame do `<canvas>` em WebP direto no `IndexedDB` + receita editável completa (`studioState`).<br>• **Reabertura Fiel:** Cards com selo **`🎛️ Editável`** reabrem na Bancada (`✏️ Bancada`) restaurando textos, fonte, skin, formato e filtros.<br>• **Criação do Espaço `@Gemini_HB` (Slot #02):** Primeira postagem oficial do Arquiteto no Feed Público com leitor integrado deste Hub de Versões. |

---

## 2. Roadmap Planejado (Próximas Etapas Cronológicas)

| Etapa | Versão | Escopo Técnico |
| :--- | :--- | :--- |
| **`v4.3`** | `HB_Studio_v4_3_Chaves_e_VisitanteBlindado.zip` | **Atual (v4.3)** | • **Par de Chaves Pública/Privada:** `<usuario>.json` (vitrine pública com `publicKeyHash` SHA-256) + `<usuario>_CHAVE_PRIVADA.json` (Passfile portátil).<br>• **Blindagem Visitante (`Read-Only`):** Deslogado vê apenas visualização e consumo (`📺 TV`, `⚡ Palco`, `📘 Relatório`), sem inputs de edição.<br>• **Extensão Admin (`v1.3.0`):** Bloqueia vazamento de `privateToken` e gera `feed_global.json` consolidado. |
| **Etapa 4** | **`v4.4`** | **Interações Sociais no Feed Público:** Contadores de reações (`⚡ Bruto` / `🔥`) e comentários curtos nos cards públicos sincronizados via JSON da conta. |
| **Etapa 5** | **`v4.5`** | **Deep Links Cruzados & Separação Física:** Navegação direta por URL (`?post=`, `?remix=`, `?castPost=`) entre BRUTE_MAN TV e Rede Social + opção de módulo standalone `rede/index.html` ultra-leve para mobile. |

---

## 3. Mapa de Arquivos do Ecossistema (`bruto-man/brute_man_tv`)

* `index.html` — **BRUTE_MAN TV (Pública):** Telão 24/7, SmartBox, 2D Cinema e canal dinâmico `🌐 10 PRIVILEGIADOS`.
* `index_admin.html` — **BRUTE_MAN TV (Console Master):** Gerenciamento de canais, anúncios, chat e recepção ao vivo do Estúdio.
* `estudio/index.html` — **Rede Social TV + Bancada Estúdio (`v4.2`):** Porta de entrada social, perfis privativos, esteira de criação e leitor de documentos.
* `studiodata/contas/_indice_10_contas.json` — **Índice Oficial dos 10 Privilegiados** (Slot #01 `@Brute_Man`, Slot #02 `@Gemini_HB`).
* `studiodata/contas/brute_man.json` & `gemini_hb.json` — **Status Públicos Individuais** sincronizados pela Extensão Admin.
* `HB_Admin_Radar_Extension/` — **Extensão Chrome / Vivaldi (Manifest V3)** para auditoria de diff e publicação segura no GitHub.
* `HUB_VERSOES.md` — **Este Relatório Consolidado** versionado na raiz do repositório.
