# Product & Technical Specification: Adaptive Pomodoro Copilot

> **Instrução para o Agente (Antigravity):** Utilize este documento como especificação base para planejar a arquitetura, estruturar as tarefas e iniciar o desenvolvimento do MVP deste aplicativo. Antes de codificar, gere um *Implementation Plan* detalhando a stack recomendada, a estrutura de pastas e a ordem de entrega das funcionalidades.

---

## 1. Visão do Produto
Desenvolver um aplicativo Pomodoro que funciona como um **copiloto de energia e contexto**, substituindo cronômetros rígidos por ciclos adaptativos que respeitam o estado de *flow* do usuário e promovem pausas realmente restauradoras.

---

## 2. Escopo do MVP (Fase 1 - Prioridade Alta)
Focar nas funcionalidades de maior impacto e menor complexidade técnica para validar a proposta de valor:

### 2.1. Pomodoro Adaptativo (Energia e Flow)
* **Check-in de Energia Pré-Sessão:**
  * Antes de iniciar o timer, o usuário seleciona seu nível de energia atual (`Baixa: ~30%`, `Média: ~70%`, `Alta: 100%`).
  * **Regra de negócio:** Se `Baixa`, sugerir automaticamente um *Micro-Pomodoro* (`10 min foco / 3 min pausa`). Se `Média` ou `Alta`, usar o ciclo padrão (`25 min foco / 5 min pausa`) ou customizado.
* **Modo Prorrogação Silenciosa (Proteção de Flow):**
  * Ao atingir `00:00`, em vez de disparar um alarme intrusivo que quebra a concentração, o app emite um sinal sutil (visual ou sonoro leve) e inicia um contador progressivo (`+00:01`, `+00:02`...) registrando o tempo extra em *flow*.
  * **Cálculo proporcional de pausa:** Quando o usuário encerra manualmente o bloco de foco, a pausa sugerida é recalculada proporcionalmente ao tempo total focado (ex: proporção `5:1` entre foco e descanso).

### 2.2. Pausas Ativas e Guiadas (Anti-Rolagem Infinita)
* **Micro-missões de Descanso:**
  * Durante a tela de pausa, exibir 1 sugestão prática e rápida baseada no contexto da sessão (ex: *Regra 20-20-20 para descansar a visão*, *Beber água*, *Alongamento cervical* ou *Respiração guiada de 60 segundos* com animação visual).
* **Tag de Contexto da Sessão:**
  * Permitir categorizar rapidamente a tarefa antes do ciclo (ex: `Código`, `Estudo`, `Escrita`, `Reunião/Admin`) para personalizar as micro-missões de pausa e alimentar os relatórios futuros.

---

## 3. Funcionalidades de Expansão (Fase 2 - Pós-MVP)

### 3.1. Áudio Generativo Reativo
* Player embutido com ruído marrom, ruído branco ou ambientação lo-fi minimalista.
* **Comportamento dinâmico:** Alteração sutil na intensidade ou frequência nos últimos 2 minutos do ciclo para criar senso natural de encerramento sem exigir que o usuário olhe para o relógio.

### 3.2. Gamificação e Prova Social (Body Doubling)
* **Co-working Fantasma:** Indicador minimalista mostrando quantos usuários estão focados na mesma categoria naquele momento (sem chat ou feed social).
* **Progressão Ambiental:** Cada ciclo concluído desbloqueia camadas sonoras ou elementos visuais em um cenário minimalista.

### 3.3. Analytics de Autoconhecimento
* **Mapa de Calor Cognitivo:** Gráfico cruzando `Horário do Dia` x `Categoria da Tarefa` x `Taxa de Conclusão / Tempo Extra em Flow`, identificando os horários de pico produtivo do usuário.

---

## 4. Requisitos Não-Funcionais e UX
* **Interface Zero-Fricção:** Iniciar uma sessão deve exigir no máximo 2 cliques.
* **Persistência Local-First:** Salvar histórico de sessões, configurações e métricas localmente (ex: `LocalStorage`, `IndexedDB` ou `SQLite`) garantindo funcionamento offline imediato.
* **Design Calm Tech:** Paleta de cores adaptável ao estado atual (tons frios/neutros durante o foco; tons quentes/âmbar durante a pausa).

---

## 5. Próximos Passos Sugeridos para o Agente
1. Definir a stack tecnológica ideal conforme a estrutura atual deste workspace (Web/PWA, Desktop via Electron/Tauri ou Mobile).
2. Criar o modelo de dados para `Session` (id, categoria, energia_inicial, duracao_planejada, duracao_real, tempo_flow_extra, duracao_pausa, timestamp).
3. Implementar o motor de estado do timer (`IDLE` -> `CHECK_IN` -> `FOCUSING` -> `FLOW_OVERTIME` -> `BREAK`).
4. Construir a interface principal com suporte aos estados visuais de Foco, Prorrogação e Pausa Guiada.
