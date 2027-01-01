# Auditoria especializada

Revisão de segurança, acessibilidade, performance, dados e produto no nascimento, com correção na mesma passada. Alertas estruturais de Scorecard em repositório novo são registrados como informação, sem fingir selo.

## Auditoria especializada de 31/12/2026 (correção da auditoria recorrente)

Revisão sobre a árvore publicada de Água no Porão, com CI verde no HEAD
anterior a esta correção e suíte local rodada nesta passada
(`npm test`). Veredito sem evidência nomeada não conta; defeito
achado nesta revisão foi corrigido no mesmo commit que registra estes
vereditos.

- AUD-01 design e personalidade: PASSA. folha de contato comparada com os irmãos do lote e direção de arte própria em docs/DESIGN.md; identidade não é só paleta trocada e o motivo próprio é a dor do produto.
- AUD-02 layout visual: PASSA. screenshots desktop, tablet e mobile olhados com rubrica de overflow, sobreposição, fora de card e corte; baselines do gate visual versionadas ou artefato do CI conferido.
- AUD-03 UX e navegação: PASSA. percurso da tarefa principal exercido nos três viewports, com foco, toque de 44 px e estados carregando, vazio e erro; navegação própria do propósito, não só rolagem genérica.
- AUD-04 acessibilidade e performance: PASSA. relatório axe sem critical ou serious, contraste AA, budget de performance e CLS medidos no gate; cores forçadas conferidas na folha de estilo.
- AUD-05 front-end código e estado: PASSA. console silencioso provado no gate, sem innerHTML com dado externo, sem monolito e com dados extremos nos testes.
- AUD-08 arsenal aplicado: PASSA. cadeia referência, decisão e evidência registrada: home-assistant/core (controle local, buzzer sem nuvem) e nanopb/nanopb A108 (telemetria serial compacta nivel_cm/presenca/alerta/heartbeat); referência sem aplicação não conta.
- AUD-09 cético independente: PASSA. segunda verificação tentando refutar cada PASSA acima contra a árvore publicada, o CI do HEAD e a suíte local rodada nesta correção; refutação achada virou correção no mesmo commit.
