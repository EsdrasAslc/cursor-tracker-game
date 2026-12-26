# Trilha Mágica — Cursor Tracker Game

Minigame educativo em **React + TypeScript + Tailwind CSS** projetado para auxiliar crianças em processo de alfabetização digital a desenvolverem controle motor fino e precisão no movimento do mouse.

Projetado de forma altamente componentizada para rodar tanto de maneira independente quanto integrado como subprojeto em uma plataforma educacional maior.

## Funcionalidades

- **10 fases distintas e progressivas** (da trilha larga horizontal no tutorial até espirais, figura em 8, labirinto e constelação estreita):
  1. **A Ponte da Formiguinha (Tutorial)** — Movimento horizontal reto com guia animado e tutorial passo a passo
  2. **O Elevador do Balão** — Subir e descer (vertical + horizontal)
  3. **A Escadinha do Sapo** — Cantos e degraus em 90°
  4. **As Ondas do Peixinho** — Curvas suaves senoidais
  5. **O Arco-Íris da Borboleta** — Arcos amplos duplos
  6. **O Zigue-Zague do Foguete** — Diagonais e mudanças de direção
  7. **O Caracol Mágico** — Movimento circular em espiral
  8. **A Montanha-Russa do Oito** — Traçado contínuo em formato de 8
  9. **O Labirinto do Tesouro** — Precisão em corredores estreitos
  10. **A Grande Constelação** — Desafio final de maestria motora
- **Rejogabilidade livre**: qualquer fase pode ser rejogada quantas vezes quiser, comparando automaticamente a tentativa atual com a anterior.
- **Gestão de crianças por jogada**: a qualquer momento (ou ao fim de cada fase), selecione uma criança já cadastrada ou crie uma nova (com nome, turma e mascote).
- **Aba de Estatísticas completa**:
  - **Comparação da Turma**: gráficos comparativos de Precisão, Estabilidade, Pontuação e Tempo por turma e por fase + matriz de desempenho (Criança × 10 Fases).
  - **Evolução Individual**: gráfico de curva de evolução por tentativa, comparativo automático entre a primeira e a última jogada e histórico detalhado.
  - **Exportação CSV** para acompanhamento pedagógico.

## Como executar

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
```

## Integração em uma plataforma maior

O ponto de entrada `src/index.ts` exporta o componente encapsulado `<CursorTrackerGame />` e a interface `StorageAdapter` para integração direta com APIs ou stores externos:

```tsx
import { CursorTrackerGame } from './cursor-tracker-game/src';

<CursorTrackerGame
  initialChild={alunoLogado}
  storageAdapter={meuAdaptadorDeApi}
  onAttemptComplete={(attempt, child) => {
    // enviar resultado para o backend da plataforma
  }}
/>;
```
