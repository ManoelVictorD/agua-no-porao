
export const FONTE_CASO = {"fonte": "INMET via RadarAlerta e PIY, 21 e 22/12/2026; análise de mercado de 22/12/2026", "verificadoEm": "2026-12-31", "validadeDias": 21, "recorte": "O INMET manteve aviso de tempestade para 2.975 municípios em 22/12/2026, com chuva de 20 a 30 mm por hora ou até 50 mm por dia, vento de 40 a 60 km por hora e granizo (INMET via RadarAlerta e PIY, 21 e 22/12/2026)."};
export function texto(v){return v===null||v===undefined?"":String(v).trim();}
export function numero(v){const n=Number(String(v??"").replace(",","."));return Number.isFinite(n)?n:0;}
export function tentarJson(s){try{const v=JSON.parse(s);return v&&typeof v==="object"?v:{};}catch{return {};}}
export function achado(codigo,severidade,titulo,detalhe,alvo){return {codigo,severidade,titulo,detalhe,alvo:texto(alvo)};}
export function resultado(achados,itens,roteiro){const desconto=achados.reduce((s,a)=>s+(a.severidade==="alta"?25:a.severidade==="media"?12:5),0);
 const nota=Math.max(0,100-desconto);
 const classificacao=nota>=85?"Caminho seguro com as conferências feitas":nota>=60?"Atenção: corrija os pontos antes de seguir":nota>=35?"Risco alto: não siga sem corrigir":"Pare: o desenho é o do problema descrito na fonte";
 const resumo=achados.length?achados.length+" ponto(s) para corrigir, nota "+nota+" de 100.":"Nenhum ponto de risco nas regras conferidas, nota "+nota+" de 100.";
 return {nota,classificacao,resumo,achados,itens,roteiro,erro:null};}
export function relatorioMarkdown(r,data){const linhas=["# Relatório Água no Porão","","Data: "+(data||"sem data"),"Nota: "+r.nota+" de 100","Classificação: "+r.classificacao,"",r.resumo,"","## Itens conferidos"];
 for(const i of r.itens)linhas.push("- "+i.nome+": "+i.tipo);
 linhas.push("","## Achados");
 if(!r.achados.length)linhas.push("- Nenhum achado nas regras conferidas.");
 for(const a of r.achados)linhas.push("- "+a.codigo+" ("+a.severidade+") "+a.titulo+": "+a.detalhe+" Alvo: "+a.alvo);
 linhas.push("","## Roteiro");
 r.roteiro.forEach((p,i)=>linhas.push((i+1)+". "+p));
 linhas.push("","Fonte do caso: "+FONTE_CASO.fonte+". Ferramenta educativa e local, sem envio de dados.");
 return linhas.join("\n")+"\n";}


export function minutosAteLimiar(nivel,limiar,taxa){if(taxa<=0)return null;if(nivel>=limiar)return 0;return Math.round(((limiar-nivel)/taxa)*60);}
export function analisar(entrada){const e=typeof entrada==="string"?tentarJson(entrada):(entrada||{});const achados=[];const itens=[];
 const nivel=numero(e.nivelCm),limiar=Math.max(1,numero(e.limiarCm)||8),taxa=numero(e.taxaSubida),chuva=numero(e.chuvaMmHora),bateria=numero(e.bateriaPct),heart=numero(e.heartbeatMin);
 const minutos=minutosAteLimiar(nivel,limiar,taxa);
 itens.push({nome:"Ambiente",tipo:texto(e.ambiente)||"porao"},{nome:"Nível atual",tipo:nivel+" cm"},{nome:"Limiar",tipo:limiar+" cm"},{nome:"Tempo até o limiar",tipo:minutos===null?"sem subida medida":minutos+" minutos"});
 if(nivel>=limiar)achados.push(achado("A01","alta","Água já passou do limiar","O nível medido atingiu o limiar do ambiente. Alerta sonoro local e no celular, sem esperar a próxima leitura.",nivel+" cm"));
 else if(nivel>=limiar*0.7)achados.push(achado("A02","media","Água perto do limiar","O nível passou de 70% do limiar. Vale avisar quem está perto e conferir ralo e bomba.",nivel+" cm"));
 if(minutos!==null&&minutos>0&&minutos<=60)achados.push(achado("A03","alta","Limiar em menos de uma hora","Na taxa atual o limiar chega em cerca de "+minutos+" minutos. Tempo de tirar o que está no chão.",minutos+" min"));
 if(texto(e.presenca)==="molhado"&&nivel<1)achados.push(achado("A04","media","Piso molhado com nível baixo","Presença de água no piso antes de o nível subir indica entrada por ralo, fresta ou retorno de esgoto.","presenca"));
 if(texto(e.presenca)==="sem sensor")achados.push(achado("A05","baixa","Sem sensor de presença","Só o nível percebe a água depois que ela acumula. Presença no piso antecipa o aviso.","presenca"));
 if(chuva>=20)achados.push(achado("A06","media","Chuva forte agora","Chuva a partir de 20 mm por hora foi a faixa do aviso de tempestade do INMET em 22/12/2026.",chuva+" mm/h"));
 if(bateria>0&&bateria<25)achados.push(achado("A07","alta","Bateria do nó baixa","Nó sem bateria não avisa. Troque ou carregue antes da próxima chuva.",bateria+"%"));
 if(texto(e.sinal)==="sem sinal")achados.push(achado("A08","alta","Nó sem sinal de rede","Sem rede o alerta remoto não sai. O alarme sonoro local continua sendo a última linha.","sinal"));
 else if(texto(e.sinal)==="fraco")achados.push(achado("A09","baixa","Sinal de rede fraco","Sinal fraco atrasa o alerta. Aproxime o roteador ou use antena externa.","sinal"));
 if(heart>15)achados.push(achado("A10","alta","Nó silencioso há muito tempo","Sem sinal de vida há mais de 15 minutos, o silêncio pode ser falha e não ausência de água.",heart+" min"));
 if(texto(e.ralo)!=="funcionando")achados.push(achado("A11","media","Escoamento sem garantia","Sem bomba funcionando ou com ralo obstruído, o sensor avisa mas a água fica.",texto(e.ralo)));
 return resultado(achados,itens,["Suba móveis, caixas e eletrodomésticos do chão do ambiente vigiado.","Confira ralo, válvula de retenção e bomba de recalque antes de viajar.","Deixe uma pessoa de confiança com chave e com o alerta no celular.","Teste o sensor com um copo de água no piso e confirme o aviso de ponta a ponta."]);}
export const SIMULADOR={titulo:"Simulador da noite de tempestade",descricao:"Arraste o nível e a taxa de subida e veja quando o alerta dispara, sem hardware.",campos:["nivelCm","taxaSubida","chuvaMmHora"]};


export const EXEMPLOS={"risco": {"ambiente": "porao", "nivelCm": 7, "limiarCm": 8, "taxaSubida": 3, "chuvaMmHora": 28, "presenca": "molhado", "bateriaPct": 18, "sinal": "fraco", "heartbeatMin": 22, "ralo": "obstruido ou desconhecido"}, "seguro": {"ambiente": "porao", "nivelCm": 0, "limiarCm": 8, "taxaSubida": 0, "chuvaMmHora": 2, "presenca": "seco", "bateriaPct": 95, "sinal": "forte", "heartbeatMin": 1, "ralo": "funcionando"}};
