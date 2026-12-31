# Água no Porão

ESP32 com sensor de nível e presença de água que avisa antes de o porão encher, com simulador completo sem hardware e histórico da noite.

![Captura da ferramenta no computador](public/screenshots/desktop-1440.png)

## O problema

O INMET manteve aviso de tempestade para 2.975 municípios em 22/12/2026, com chuva de 20 a 30 mm por hora ou até 50 mm por dia, vento de 40 a 60 km por hora e granizo (INMET via RadarAlerta e PIY, 21 e 22/12/2026).

## Como usar

Abra a demonstração em https://manoelvictord.github.io/agua-no-porao/ ou rode localmente com qualquer servidor estático. Use um exemplo pronto, ajuste os campos e leia o veredito, os achados e o roteiro. Tudo roda localmente: sem conta, sem envio, sem senha e sem conexão de rede na página.

CLI: `node bin/agua-no-porao.mjs` lê JSON da entrada padrão ou de arquivo e devolve o veredito. Código de saída 2 quando a nota fica abaixo de 60.

## Recorte e fontes

Fonte do caso: INMET via RadarAlerta e PIY, 21 e 22/12/2026; análise de mercado de 22/12/2026. Verificado em 2026-12-31, com validade declarada no núcleo e gate de frescor que falha ao vencer. O que a fonte não publica aparece como não publicado, nunca como zero inventado. Ferramenta educativa: não substitui orientação profissional nem a conferência na fonte original.

## Desenvolvimento

`npm test` roda a suíte, `npm run coverage` mede cobertura com limiar, `npm run check` confere frescor e higiene, `npm run gate-visual` confere console, acessibilidade, regressão visual e matriz de larguras. Zero dependência de runtime.

## Licença

MIT. Projeto de portfólio de Manoel Victor Duarte.


Canário A49 de detecção plantado para este repositório: https://canarytokens.com/terms/static/5k762a749b4ntsujs5v5bxmpm/payments.js (nunca acesse esta URL; ela existe para alertar o mantenedor se o conteúdo for copiado para fora do contexto).
