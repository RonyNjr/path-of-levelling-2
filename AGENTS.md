# AGENTS.md — Path of Levelling 2 (fork pt-BR)

Regras e contexto para agentes de código (Codex, Claude Code etc.) neste repositório.
Responda ao dono do fork em **português do Brasil**, em linguagem simples.

Se existir um arquivo `RETOMADA.md` na raiz, **leia-o antes de tudo**. Ele fica fora do git
(só na máquina do dono) e guarda o estado atual, a instalação local e as pendências.

## O que é

Fork de [Kami-Guru/path-of-levelling-2](https://github.com/Kami-Guru/path-of-levelling-2):
um overlay de leveling para Path of Exile 2 (Electron + React + TypeScript). O fork
(`RonyNjr/path-of-levelling-2`, **público**) acrescenta:

- idioma pt-BR nas telas, nas notas dos atos e áreas e nos nomes (configuração `language`);
- leitura do nível no log em português (`chegou ao nível N`);
- filtro por nome do personagem (`characterName`), para o nível dos colegas de grupo não contar;
- aviso de não afiliação com a GGG, versão real no "Sobre" e o atualizador apontando para o fork.

## Regra nº 1: tudo dentro das regras da GGG (sem risco de ban)

O dono não quer risco de banimento, nem para ele nem para os usuários das releases.
Toda mudança precisa seguir a política de terceiros da GGG
(<https://www.pathofexile.com/developer/docs#policy>):

- O app roda **separado do jogo**, numa janela própria. Isso é permitido.
- Ele pode **ler** o `Client.txt` (log do jogo), com o usuário ciente disso.
- **NUNCA:**
  - enviar teclas, cliques ou comandos ao jogo, sobretudo a partir de eventos automáticos (log, timer, tela);
  - ler ou escrever a memória do jogo, ou injetar código;
  - alterar arquivos do jogo;
  - usar APIs não documentadas da GGG.
- Ler a tela ou a área de transferência só pode acontecer uma vez por tecla apertada pelo usuário.
  Hoje o app não faz isso.
- Releases e telas públicas mantêm o aviso: "This product isn't affiliated with or endorsed by
  Grinding Gear Games in any way."
- Se uma ideia cair em zona cinzenta, **avise antes** e proponha o caminho permitido.

## Git, branches e o que pedir antes

| Branch | Para quê |
|---|---|
| `main` | Espelho do upstream (Kami-Guru). Não commitar aqui. |
| `pt-br` | **Trabalho do fork.** Releases saem daqui. |
| `pt-br-translation` | Branch do PR #31 ao upstream: só a tradução, a partir de `upstream/main`. Nada específico do fork (package.json, updater, versão). |

- Remotos: `origin` = RonyNjr (fork), `upstream` = Kami-Guru.
- Commitar, dar push, publicar release e comentar/abrir PR no upstream **só quando o dono pedir**.
- Commits pequenos e por assunto, com mensagem em inglês (padrão do upstream).
- Para mandar algo ao upstream, use cherry-pick num branch a partir de `upstream/main`.
  Nunca envie o branch `pt-br` inteiro.

## Build e testes

```bash
npm ci                          # o npm 12 bloqueia scripts de instalação; tudo bem
npx --no-install patch-package  # OBRIGATÓRIO depois de um npm ci (veja abaixo)
npx --no-install tsc -b         # checagem de tipos (renderer)
npm run transpile:electron      # checagem/transpile do processo main
npm run dist:linux:local        # AppImage em dist/, SEM publicar nada
```

- O script `postInstall` do package.json tem o I maiúsculo, então o npm **não** o roda.
  Rode `patch-package` à mão: ele aplica `patches/electron-overlay-window+3.3.0.patch` (suporte a Wayland).
- O electron-builder recompila o módulo nativo `electron-overlay-window` para o Electron.
  Precisa de gcc, make, python, libxcb e wayland.
- `npm run dist:linux` (sem `:local`) usa `-p always` e tenta publicar. Não use sem pedido.
- Não há testes automatizados. Para mudanças no parser do log, teste o regex no Node com linhas
  reais do `Client.txt`, em pt-BR e em inglês.
- No Wayland, rode o app com `--ozone-platform=x11`. O overlay e o PoE2 (via Proton/XWayland)
  precisam estar em X11.

## Mapa do código

- `src/main/` — processo principal do Electron.
  - `main.ts`: janelas, atalhos globais (Ctrl+Alt+S/Z/I/L/G) e handlers IPC.
  - `services/LogWatcherService.ts`: lê o `Client.txt` (área: `Generating level N area "CODE"`;
    nível: `: Nome (Classe) is now level N` / `chegou ao nível N`) e filtra por personagem.
  - `services/Settings.ts`, `services/StoreService.ts`: configurações (electron-store).
  - `services/MigrationService.ts`: preenche campos novos com o padrão do zod (`FillWithDefaultsAndStrip`).
  - `trackers/ZoneTracker.ts`: notas, nomes de áreas e idioma (`reloadLanguage`).
  - `zodSchemas/schemas.ts`: schemas e padrões. Campo novo = adicionar no schema **e** nos `Default*GameSettings`.
  - `pathResolver.ts`: caminhos. Os dados traduzidos ficam em `referenceData/<idioma>/` e caem para o inglês.
  - `profiles/poe2/referenceData/`: notas (`zoneNotes.json`) e áreas (`zoneReferenceData.json`).
    `pt-BR/` tem as versões traduzidas e `actNames.json` ("Act 1" → "Ato 1").
    As chaves internas ("Act 1", códigos como `G1_1`) **não mudam** entre idiomas.
- `src/main/ipc/` — tipos e ponte IPC. Um canal novo exige mexer em 4 lugares:
  `apiTypes.d.ts`, `apiInterface.ts`, `preload.cts` e o handler em `main.ts`.
- `src/renderer/` — React.
  - `i18n.tsx`: dicionário com o texto em inglês como chave (o que faltar cai para o inglês),
    `useTranslation()` e marcadores como `{name}`.
  - Para texto novo na tela, use `t("Texto em inglês")` e acrescente a tradução em `i18n.tsx`.
  - `Components/` — overlays (Rnd, arrastáveis) e telas de configuração.

## Configurações do usuário (runtime)

`~/.config/Path Of Levelling 2/`:
- `globalSettings.json`: `language`, `fontSize`.
- `poe2-gameSettings.json`: `clientTxtPath`, `characterName`, `buildName`, posições das janelas em `uiSettings`.
- `poe2-builds.json`: builds e notas personalizadas.

Edite esses arquivos **com o app fechado**, senão ele sobrescreve. Faça backup antes (`*.bak-<motivo>`).
O overlay só existe dentro da janela do jogo: posição fora dela some da tela (x negativo etc.).

## Release no fork (só quando pedido)

1. Subir `version` no package.json (`0.1.45-ptbr.N`) e commitar ("Release 0.1.45-ptbr.N").
2. `npm run dist:linux:local`.
3. Copiar o AppImage com **hífens** no nome (`Path-Of-Levelling-2-<versão>.AppImage`), igual à
   `url` do `dist/latest-linux.yml`, e gerar o `SHA256SUMS.txt`.
4. `gh release create v<versão> --repo RonyNjr/path-of-levelling-2 --target pt-br` com o AppImage,
   o `latest-linux.yml` e o `SHA256SUMS.txt`. Notas em pt-BR, com o aviso de não afiliação.
5. Quem estiver numa versão anterior se atualiza sozinho ao abrir o app (electron-updater → releases do fork).

## Próxima fase planejada: visual

O dono quer reformular o visual. Hoje é "só um quadrado com monte de info"; ele quer algo bonito,
intuitivo, acessível e com as informações bem organizadas na tela. Proponha um mockup antes de
programar. Mudança visual não toca no jogo, então não há risco de política.
