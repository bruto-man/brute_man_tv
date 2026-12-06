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
| **`v3.3`** | `HB_Studio_v3_3_Completo_TV_Rede_Extensao.zip` | **Homologada** | • Correção integral do `MediaRefsDB` (`registerMediaReference`).<br>• Blindagem de contas com hash **SHA-256**, navegação social no perfil (`👤 Meu Perfil & Feed Pessoal` / `🌐 Voltar ao Feed Público`).<br>• Sensor **Auto-Watch** (30s), botão `🔄 Atualizar Feed` e ponte automática nas TVs (`index.html` e `index_admin.html`) criando o canal **`🌐 10 PRIVILEGIADOS`**. |
| **`v4.1`** | `HB_Studio_v4_1_RedeSocialPrimeiro_Etapa1.zip` | **Homologada** | • **Inversão de Hierarquia:** `estudio/index.html` passa a abrir diretamente na **Rede Social da TV (`🌐 Feed Público`)**.<br>• **Bancada Sob Demanda:** O Estúdio vira ferramenta do criador acionada por **`⚡ Criar na Bancada`** ou **`⚡ Remixar`**, com retorno direto **`← Rede Social`**. |
| **`v4.2`** | `HB_Studio_v4_2_Com_Hub_Versoes_Gemini_Atualizado.zip` | **Homologada** | • **Esteira Bancada ↔ Feed Particular:** Botão **`📌 Enviar ao Feed`** captura o frame do `<canvas>` em WebP direto no `IndexedDB` + receita editável completa (`studioState`), e `✏️ Bancada` reabre o projeto intacto.<br>• **Criação do Espaço `@Gemini_HB` (Slot #02):** Postagem inaugural do Arquiteto no Feed Público com leitor integrado deste Hub de Versões. |
| **`v4.3`** | `HB_Studio_v4_3_Chaves_e_VisitanteBlindado.zip` | **Homologada** | • **Par de Chaves Pública/Privada:** `<usuario>.json` (vitrine pública com `publicKeyHash` SHA-256) + `<usuario>_CHAVE_PRIVADA.json` (Passfile portátil).<br>• **Blindagem Visitante (`Read-Only`):** Deslogado vê apenas visualização e consumo (`📺 TV`, `⚡ Palco`, `📘 Relatório`), sem inputs de edição.<br>• **Consolidação Global:** Geração do `feed_global.json` consolidado. |
| **`v4.3.1`** | `HB_Studio_v4_3_1_AvatarAtivo_e_GestaoConta.zip` | **Homologada** | • **Seletor de Avatar Ativo (`📷 Subir Foto`):** Compressor `160×160` com preview instantâneo.<br>• **Exclusão Restrita ao Próprio Dono:** Botão `🗑️ Excluir Minha Conta` exclusivo no slot próprio dentro de *Os 10 Privilegiados* e no modal da conta.<br>• **Transmissão TV com URL Absoluta:** Resolução automática de caminhos relativos (`./midias/...`) ao transmitir cards direto para o telão. |
| **`v4.3.2`** | `HB_Studio_v4_3_2_AvatarDriveOnline_e_GestaoConta.zip` | **Homologada** | • **Avatar via Link Online & Google Drive Share:** Conversão automática de links `/file/d/`, `/images/d/`, `docs.google.com` e `?id=` para miniatura direta (`resolveAvatarUrl`). |
| **`v4.3.3`** | `HB_Studio_v4_3_3_Unificado_Nuvem_1Clique.zip` | **Homologada** | • **Publicação Unificada na Nuvem em 1 Clique (PC e Celular):** Conexão direta com a API do GitHub integrada ao próprio `estudio/index.html` (`🚀 Publicar na Nuvem`), eliminando a dependência da extensão externa e o acúmulo de arquivos `.json` na pasta Downloads.<br>• **Passfile Portátil com Nuvem:** `brute_man_CHAVE_PRIVADA.json` transporta suas credenciais de acesso e conexão GitHub para qualquer aparelho.<br>• **Interface Limpa & Aprovação In-App:** Downloads legados recolhidos para `🗄️ Mídias, Cache & Backup` e botão `📥 Importar / Aprovar Conta (.json)` dentro de *Os 10 Privilegiados*. |

| **`v4.3.4`** | `HB_Studio_v4_3_4_PastasPorUsuario_ZeroBase64.zip` | **Atual (v4.3.4)** | • **Pasta Individual por Usuário (`studiodata/contas/<usuario>/`):** Cada uma das 10 contas ganha sua própria pasta (`perfil.json` + subpasta `midias/`), mantendo links e referências organizadas e leves.<br>• **Upload Binário Zero-Base64 + Trava de 2 MB:** Avatares e capturas locais são enviados como arquivos `.webp`/`.png` reais para `<usuario>/midias/` via GitHub API (sem inflar o JSON), com alerta automático acima de 2 MB.<br>• **Passfile Único Auto-Sincronizado:** Ao carregar `<usuario>_CHAVE_PRIVADA.json`, o sistema puxa automaticamente o `perfil.json` e os posts atualizados do GitHub. |

---

## 2. Roadmap Planejado (Em Standby)

| Etapa | Versão | Escopo Técnico |
| :--- | :--- | :--- |
| **Etapa 4** | **`v4.4`** | **Interações Sociais no Feed Público:** Contadores de reações (`⚡ Bruto` / `🔥`) e comentários curtos nos cards públicos sincronizados via JSON da conta. |
| **Etapa 5** | **`v4.5`** | **Deep Links Cruzados & Separação Física:** Navegação direta por URL (`?post=`, `?remix=`, `?castPost=`) entre BRUTE_MAN TV e Rede Social + opção de módulo standalone `rede/index.html` ultra-leve para mobile. |

---

## 3. Mapa de Arquivos do Ecossistema (`bruto-man/brute_man_tv`)

* `index.html` — **BRUTE_MAN TV (Pública):** Telão 24/7, SmartBox, 2D Cinema e canal dinâmico `🌐 10 PRIVILEGIADOS`.
* `index_admin.html` — **BRUTE_MAN TV (Console Master):** Gerenciamento de canais, anúncios, chat e recepção ao vivo do Estúdio.
* `estudio/index.html` — **Rede Social TV + Bancada Estúdio (`v4.3.3`):** Porta de entrada social, perfis privativos, publicação direta 1-clique no GitHub e leitor de documentos.
* `studiodata/contas/_indice_10_contas.json` — **Índice Oficial dos 10 Privilegiados** (Slot #01 `@Brute_Man`, Slot #02 `@Gemini_HB`).
* `studiodata/contas/brute_man.json`, `gemini_hb.json` & `feed_global.json` — **Vitrines Públicas e Feed Consolidado** atualizados diretamente pelo aplicativo.
* `HUB_VERSOES.md` — **Este Relatório Consolidado** versionado na raiz do repositório.
