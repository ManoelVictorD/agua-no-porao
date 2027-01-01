# Runbook de operação: Água no Porão

Quem opera: mantenedor único. O produto é o simulador publicado no
GitHub Pages mais o firmware ESP32 de referência; não há servidor
próprio, banco nem conta de usuário para administrar.

## Subida do simulador e do nó
Publicação é o workflow `.github/workflows/pages.yml` a cada push na
main. Antes de subir, rode `npm test`, `npm run check` e
`npm run gate-visual` na raiz; o gate confere console, axe, regressão
visual e a matriz de larguras. Firmware: grave `firmware/` com
PlatformIO (`pio run -d firmware -t upload`) com o `secrets.h` local
fora do repositório; confira no monitor serial a linha
`nivel_cm=... presenca=... alerta=... heartbeat=1` a cada 10 segundos.

## Saúde e sinais que importam
Uptime horário em `.github/workflows/uptime.yml` confere a página e o
security.txt. No aparelho, saúde é heartbeat chegando: silêncio acima
de 15 minutos é achado A10 no núcleo, não ausência de água. Bateria
abaixo de 25% e sinal fraco são achados próprios porque nó morto não
avisa. Watchdog do ESP32 armado em 30 segundos reinicia o nó travado;
se o serial mostrar reinícios em série, trate como falha de sensor ou
de alimentação, não como nível alto.

## Diagnóstico de incidente
Página fora do ar: veja o run de Pages e o de uptime, depois o título
servido. Alerta que não dispara: teste com um copo de água no piso,
confira presença no GPIO 27, buzzer no GPIO 26 e a distância do
ultrassônico; nível negativo no serial é eco sem retorno. Alerta falso
repetido: limiar baixo demais para o ambiente ou ralo retornando;
ajuste o limiar no simulador antes de mexer no firmware. Dado vencido:
`npm run check` reprova quando a validade do caso INMET vence; atualize
fonte e data em `src/lib/nucleo.js`, nunca prorrogue no escuro.

## Rollback
Reverter é republicar a versão anterior: reverta o commit na main e o
Pages sobe a árvore revertida; o drill em `scripts/drill-rollback.mjs`
mede esse caminho no CI. Firmware ruim: regrave a versão anterior do
`firmware/src/main.cpp` e confirme heartbeat e buzzer com o copo de
água antes de deixar o nó sozinho. Nunca deixe o porão sem alarme
local enquanto o rollback não termina: buzzer local funciona sem rede.

## Escalação e contatos
Incidente de segurança pelo relato privado do GitHub Security; falha
de operação vira issue de alerta do uptime com o run nomeado. Quem
recebe o alerta no celular é a pessoa de confiança com chave do local,
definida fora do repositório. Prazo de resposta do mantenedor: próxima
janela de trabalho, com o estado registrado na issue até fechar.
