# Dear Days (app e site em Expo)

Dear Days para Android, iPhone e navegador, feito em React Native com Expo.

**Nome:** use **Dear Days** do mesmo jeito em todo lugar: app, site, Play Store, App Store e Instagram.
Usa o mesmo formato de dados do planner web, então a cópia baixada lá entra aqui direto.

## Um projeto, três lugares

O mesmo código vira **o site** (navegador do computador ou do celular), **o app Android** e **o app iPhone**.
Todos entram com a mesma conta e leem a mesma tabela `docs` no Supabase. Mexeu no site, o celular atualiza na hora, e o contrário também.

| Onde | Como abre | Como atualiza |
|---|---|---|
| Site | endereço da Netlify | `npm run web:build` e publicar a pasta `dist` |
| Android | APK de teste ou Play Store | `eas build -p android` |
| iPhone | TestFlight ou App Store | `eas build -p ios` |

No computador (tela larga) o site mostra o menu na lateral e as páginas em duas colunas. No celular, as abas ficam embaixo e o resto fica em **Mais**.

## O que tem

| Página | O que tem |
|---|---|
| Início | resumo de hoje, contagem até a próxima tarefa, caixa de entrada, revisão da semana, metas e saldo |
| Dia | Dia completo ou Modo foco, prioridades, rotinas, tarefas com subtarefas, hábitos, humor, água, sono, exercício, alimentação, horários, gastos e "uma coisa boa" |
| Semana | compromissos de cada dia, prioridades, a fazer e humor da semana |
| Mês | calendário, 3 metas, prioridades e notas |
| Hábitos | marcar os dias, porcentagem e sequência com folga |
| Finanças | entradas, fixas (com dia de vencimento e aviso), variáveis, orçamento por categoria, para onde foi o dinheiro (comparado com o mês passado), parcelas, outras despesas, esperar 24h, caixinhas que acumulam mês a mês, meta de economia e "trazer do mês anterior" |
| Timer (em Mais) | timer visual de 60 minutos: o disco encolhe até zerar, arraste para escolher o tempo, pausar, +5 min, pausa de 5 min e cor do disco. O mesmo mostrador aparece no Modo foco e nas sessões de estudo e leitura |
| Estudos | sessões com disciplina e assunto escolhidos na hora, marcar assunto concluído, tempo por disciplina, revisões espaçadas |
| Leitura | vários livros ao mesmo tempo: escolha o livro ao registrar páginas ou direto no cartão de cada livro |
| Emoções | calendário das emoções e flor do sentir |
| Gráficos | dinheiro, saldo mês a mês, humor, tarefas, água, hábitos e categorias |
| Plano do ano | palavra do ano, 10 áreas com nota, meta e passo, metas de cada mês |
| Tarefas fixas | criar, escolher dias e cor |
| Ferramentas | Prefácio, Pilares, Roda da vida, Metas para 5 anos, Plano de vida, Do sentir à ação, Hobbies, Top 3 de sonhos, Diário de leituras, Memórias, Reflexão semestral, Carta para o eu do futuro, Notas rápidas, Escrita terapêutica |
| Personalizar (em Mais) | cor do planner, abas e ordem, blocos do Início, atalhos e a tela que abre primeiro (Início, Dia ou Modo foco). Fica em `t-cfg` e vale no site e no app |
| Google Agenda | botão em cada tarefa (abre o evento já preenchido), tarefas fixas entram como evento que se repete, e "Agenda" no Dia baixa um arquivo .ics com o dia inteiro (Google, iPhone ou Outlook) |
| Conta | senha, avisos, baixar e importar cópia, sair |

Tudo salva sozinho: primeiro no aparelho (funciona sem internet) e depois no Supabase.

## 1. Instalar no computador

Precisa do [Node.js LTS](https://nodejs.org). Na pasta do projeto:

```bash
npm install
```

## 2. Testar sem Supabase (mais rápido)

```bash
npx expo start
```

- No celular, instale o app **Expo Go** e leia o QR code que aparece no terminal.
- Ou aperte `w` para abrir no navegador.

Sem o arquivo `.env`, a tela de login mostra **Testar sem conta**. Os dados ficam só naquele aparelho.

## 3. Ligar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com) (o plano grátis serve).
2. Vá em **SQL Editor > New query**, cole o arquivo `supabase/schema.sql` e clique em **Run**.
3. Em **Project Settings > API**, copie a **Project URL** e a **Publishable key**.
4. Copie `.env.example` para `.env` e cole os dois valores.
5. Rode `npx expo start` de novo (o `.env` só é lido ao iniciar).
6. Em **Authentication > URL Configuration**, coloque o endereço do seu site em Site URL
   (é para onde vai o link de confirmação de e-mail).

Use a mesma tabela no planner web e no app, assim os dois ficam sincronizados.

## 4. Trazer seus dados do planner antigo

1. No planner web: **Ajustes > Baixar cópia** (baixa um `.json`).
2. Mande o arquivo para o celular (e-mail, Drive, WhatsApp).
3. No app: toque no ícone de pessoa no Início, depois **Escolher arquivo de cópia**.

## 5. Gerar o APK para testar

```bash
npm install -g eas-cli
eas login
eas build:configure      # só na primeira vez
eas build -p android --profile preview
```

O perfil `preview` (em `eas.json`) gera um **.apk** que você instala direto no Android.
No fim aparece um link e um QR code para baixar.

Antes do primeiro build, troque `com.seunome.deardays` em `app.json` pelo seu nome
(ex.: `com.rayane.deardays`). Depois de publicar na loja, esse nome não muda mais.

As variáveis do `.env` não vão junto no build da nuvem. Cadastre as duas também no site
do Expo: **Project > Environment variables**, ambiente *preview* e *production*
(ou rode `eas env:create`).

Para a Play Store, use `eas build -p android --profile production` (gera .aab).

## 6. Publicar o site

O site é o mesmo app. As chaves do Supabase entram **na hora de gerar o site**, então gere com o `.env` preenchido.

**Jeito mais simples (arrastar e soltar):**
1. Rode `npm run web:build`. Isso cria a pasta `dist`.
2. Entre em app.netlify.com/drop e arraste a pasta `dist`.
3. A Netlify dá um endereço (ex.: `deardays.netlify.app`). Você pode trocar o nome em Site configuration.
4. Para atualizar depois, gere de novo e arraste em **Deploys > Drag and drop**.

**Jeito automático (pelo GitHub):**
1. Suba o projeto para um repositório no GitHub (o `.env` não vai junto, isso é bom).
2. Na Netlify: **Add new site > Import an existing project** e escolha o repositório. O `netlify.toml` já diz o comando e a pasta.
3. Em **Site configuration > Environment variables**, cadastre `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. A cada envio para o GitHub, o site se atualiza sozinho.

**Depois de publicar, no Supabase:**
1. **Authentication > URL Configuration > Site URL**: o endereço do site.
2. Em **Redirect URLs**, adicione o endereço do site com `/**` no fim (ex.: `https://deardays.netlify.app/**`) e também `deardays://**` (para o app).

Os links de confirmação de conta e de "esqueci a senha" voltam para o site. No "esqueci a senha", o site abre a Conta para você criar a senha nova.

O arquivo `public/_redirects` (e o `netlify.toml`) faz páginas como `/dia` e `/ferramenta?k=roda` abrirem direto, mesmo recarregando.

## 7. Sair do planner antigo do Claude

O planner que está no Claude não consegue falar com o Supabase, então ele não sincroniza com o app. O site novo substitui ele.
1. No planner antigo: **Ajustes > Baixar cópia**.
2. No site novo ou no app: **Conta > Escolher arquivo de cópia**.
3. Pronto: tudo aparece no site e no celular.

## 8. Assinatura (Asaas, Pix e cartão)

Cada pessoa nova ganha **7 dias grátis**. Depois disso, o app mostra a tela **Assinatura** e só libera de novo quando o pagamento é confirmado. Os dados nunca são apagados.

Preços: **R$ 14,90/mês** e **R$ 119,90/ano**. Para mudar, troque em dois lugares: `src/lib/assinatura.ts` (o que aparece no app) e os segredos `PRECO_MENSAL` / `PRECO_ANUAL` do Supabase (o que é cobrado).

Como funciona: o app chama uma função do Supabase, ela cria a assinatura no Asaas e abre a página de pagamento do próprio Asaas. Quando a pessoa paga, o Asaas avisa o Supabase (webhook) e o acesso libera sozinho. **A chave do Asaas fica só no Supabase**, nunca no app, no site ou no Git.

### 8.1 Criar as tabelas
Supabase > **SQL Editor** > New query > cole o conteúdo de `supabase/assinatura.sql` > **Run**.
Quem já tem conta ganha 7 dias de teste a partir de agora.

### 8.2 Instalar a ferramenta do Supabase e entrar
No terminal, dentro da pasta do projeto:
```
npx supabase login
npx supabase link --project-ref fjpqwwqkewkqlhxwbeau
```
(o `login` abre o navegador; o `link` pede a senha do banco, a mesma de quando você criou o projeto)

### 8.3 Guardar os segredos
Invente uma senha longa para o webhook (por exemplo 30 letras e números misturados). Depois rode, trocando os valores **no seu terminal** (não mande a chave para ninguém):
```
npx supabase secrets set ASAAS_ENV=sandbox ASAAS_API_KEY='COLE_A_CHAVE_DO_ASAAS' ASAAS_WEBHOOK_TOKEN='SUA_SENHA_DO_WEBHOOK'
```
Use aspas simples em volta de **nome=valor inteiro**, porque a chave do Asaas começa com `$` (no PowerShell do Windows, sem aspas o `$` some):
```
npx supabase secrets set ASAAS_ENV=sandbox 'ASAAS_API_KEY=COLE_A_CHAVE' 'ASAAS_WEBHOOK_TOKEN=SUA_SENHA'
```
Mais fácil ainda: Supabase > **Edge Functions > Secrets** (ou Project Settings > Edge Functions) > adicione `ASAAS_ENV`, `ASAAS_API_KEY` e `ASAAS_WEBHOOK_TOKEN` pela tela, sem terminal.
Para mudar o preço (opcional): `npx supabase secrets set PRECO_MENSAL=14.90 PRECO_ANUAL=119.90`

### 8.4 Publicar as funções
```
npx supabase functions deploy assinar
npx supabase functions deploy cancelar
npx supabase functions deploy asaas-webhook --no-verify-jwt
```

### 8.5 Ligar o webhook no Asaas
Asaas > **Integrações > Webhooks** > Adicionar:
- **URL:** `https://fjpqwwqkewkqlhxwbeau.supabase.co/functions/v1/asaas-webhook`
- **Token de autenticação:** a mesma senha do `ASAAS_WEBHOOK_TOKEN`
- **Versão da API:** v3, **Tipo de envio:** sequencial, **Ativo:** sim
- **Eventos:** Cobrança confirmada, Cobrança recebida, Cobrança vencida, Cobrança estornada, Chargeback solicitado, Assinatura removida, Assinatura inativada
  (nomes técnicos: `PAYMENT_CONFIRMED`, `PAYMENT_RECEIVED`, `PAYMENT_OVERDUE`, `PAYMENT_REFUNDED`, `PAYMENT_CHARGEBACK_REQUESTED`, `SUBSCRIPTION_DELETED`, `SUBSCRIPTION_INACTIVATED`)

### 8.6 Testar no sandbox
1. Entre no site com uma conta de teste > **Conta > Assinatura > Ver planos e assinar**.
2. Use um CPF de teste válido (por exemplo um gerado em geradores de CPF) e escolha Pix ou cartão.
3. Na página do Asaas:
   - **Cartão:** número `4444 4444 4444 4444`, validade futura, CVV `123`.
   - **Pix:** no painel do sandbox, abra a cobrança e use **Confirmar pagamento** (no sandbox ninguém paga de verdade).
4. Volte ao Dear Days: em alguns segundos aparece **Assinatura ativa**. Se não aparecer, toque em **Já paguei, atualizar**.
5. Se der erro: Supabase > **Edge Functions > asaas-webhook > Logs**, e no Asaas a fila do webhook mostra o que foi enviado.

Para testar o bloqueio sem esperar 7 dias, no SQL Editor:
`update subscriptions set trial_ends_at = now() - interval '1 day' where status = 'trial';`

### 8.7 Quando for vender de verdade
1. Gere a chave de **produção** no Asaas (conta aprovada).
2. `npx supabase secrets set ASAAS_ENV=producao ASAAS_API_KEY='CHAVE_DE_PRODUCAO'`
3. Crie o mesmo webhook no Asaas de produção.
4. A chave de sandbox que você criou vence em **14/11/2026**. Se ainda for testar depois disso, gere outra e rode o `secrets set` de novo.

### 8.8 Bloqueio também no servidor (opcional)
O bloqueio é feito no app. Se quiser que o banco também recuse salvar para quem não assinou, rode as políticas comentadas no fim de `supabase/assinatura.sql`.

## 9. Novidades: o que configurar

O código já está pronto. Algumas partes precisam de um passo seu no Supabase ou em outro serviço.

### 9.1 Publicar as funções novas
```
npx supabase functions deploy excluir-conta
npx supabase functions deploy agenda
npx supabase functions deploy lembretes --no-verify-jwt
npx supabase functions deploy resumo-semanal --no-verify-jwt
```
- **excluir-conta**: botão "Excluir minha conta" em Conta (cancela a assinatura e apaga tudo).
- **agenda**: lê o Google Agenda (só leitura) para mostrar os compromissos no Dia.

### 9.2 Lembretes no site (site instalável)
1. Gere as chaves de notificação (uma vez só):
   ```
   npx web-push generate-vapid-keys
   ```
2. Invente outra senha longa para os agendamentos (CRON_SECRET) e guarde os segredos:
   ```
   npx supabase secrets set 'VAPID_PUBLIC_KEY=CHAVE_PUBLICA' 'VAPID_PRIVATE_KEY=CHAVE_PRIVADA' 'CRON_SECRET=OUTRA_SENHA' 'VAPID_EMAIL=seu@email.com'
   ```
3. Supabase > **Database > Extensions**: ligue **pg_cron** e **pg_net**.
4. Abra `supabase/extras.sql`, troque as duas vezes `TROQUE_PELO_CRON_SECRET` pela mesma senha do passo 2 e rode no SQL Editor.
5. No site: Conta > Avisos > ligue "Início das tarefas". O navegador pede permissão.
   - **Android/computador**: funciona direto no Chrome ou Edge.
   - **iPhone**: primeiro Safari > Compartilhar > **Adicionar à Tela de Início**, abra o Dear Days por esse ícone e ligue os avisos ali (iOS 16.4 ou mais novo).

### 9.3 Resumo semanal por e-mail (Resend)
1. Crie uma conta em resend.com e gere uma API key.
2. Para enviar para qualquer pessoa, o Resend pede um **domínio seu** verificado (por exemplo deardays.com.br). Sem domínio, ele só envia para o seu próprio e-mail (bom para testar).
3. Guarde os segredos:
   ```
   npx supabase secrets set 'RESEND_API_KEY=re_...' 'EMAIL_DE=Dear Days <oi@seudominio.com.br>' 'SITE_URL=https://dear-day.netlify.app'
   ```
4. O `extras.sql` já agenda o envio para todo domingo às 19h. Quem não usou o planner na semana não recebe. Cada pessoa pode desligar em Conta > Avisos.

### 9.4 E-mails do Supabase em português
Siga `supabase/templates/LEIA-ME.txt`: em Authentication > Emails, troque o assunto e cole o HTML de cada modelo.
Dica: o e-mail padrão do Supabase envia poucos e-mails por hora. Para vender, ligue um SMTP próprio em Authentication > Emails > SMTP Settings (o próprio Resend serve: smtp.resend.com, porta 465, usuário "resend", senha = API key).

### 9.5 Termos de uso e Política de privacidade
Ficam em `/termos` e `/privacidade` no site. **Revise o texto** em `src/lib/legal.ts` e troque os campos entre colchetes (nome, CPF/CNPJ, e-mail de contato).

### 9.6 Outras novidades (não precisam de configuração)
- **Primeiro acesso guiado**: conta nova vê 3 passos (humor, uma tarefa, o que aparece no Início).
- **Modo escuro**: Personalizar > Aparência (claro, escuro ou igual ao celular).
- **Google Agenda**: Conta > Google Agenda, cole o "Endereço secreto no formato iCal". Os compromissos aparecem no Dia, em Tarefas, com um + para virar tarefa.
- **Site instalável**: ícone do Dear Days, nome e cor na tela inicial do celular.
- **Prévia de compartilhamento**: o link no WhatsApp mostra a imagem `public/og.png`.
- **Hábitos em bolinhas**: cada hábito com sua cor e a porcentagem do mês.
- **Finanças**: sobra prevista, botões + Gasto e + Entrada, contas a pagar com "Marcar paga" e últimos lançamentos.
- **Sono** e **Lista de compras**: páginas novas em Mais (dá para colocar como aba em Personalizar).
- **Anotar escrevendo do jeito que fala**: no botão +, "dentista amanhã 15h" vira tarefa e "gastei 32 no mercado" vira gasto. Tudo no aparelho, sem custo.
- **Potinho do mês**: no Início, cada tarefa, prioridade e hábito feito vira uma bolinha colorida no pote. Nunca esvazia.
- **Quero parar**: página em Mais para acompanhar algo que quer deixar de fazer (dias sem, próximo marco, dinheiro economizado e recorde). Recomeçar não apaga o recorde.
- **Importar extrato e fatura**: em Finanças, "Importar extrato ou fatura do cartão". Lê arquivos OFX e CSV no próprio navegador (nada é enviado), sugere a categoria de cada gasto, deixa desmarcado o pagamento da fatura, transferências, estornos e contas fixas, e não importa o mesmo lançamento duas vezes. PDF ainda não é lido.
- **Hábitos Atômicos** (Hábitos): cada hábito tem um plano com identidade ("Sou uma pessoa que..."), quando e onde, empilhar ("depois de..."), versão de 2 minutos e recompensa. Mostra os votos do mês, sugere o próximo hábito da pilha, e quando ontem não deu, lembra com carinho de não deixar virar dois dias. Bolinha clarinha = versão de 2 minutos.
- **Estudos** (em Mais): matérias com o mesmo plano, sessões com cronômetro ("Começar com 2 min" ou 25 min), "Já estudei", meta semanal, os últimos 7 dias em bolinhas e revisões automáticas (amanhã, em 7 e em 30 dias). Bloco "Estudos e revisões" disponível no Início.
- **Leitura** (em Mais): plano de leitura (identidade, quando, onde, versão de 2 minutos, recompensa, meta de páginas por dia), sessão com cronômetro, "Já li", livros lendo / quero ler / lidos com progresso e previsão de término. Usa os mesmos livros do Diário de leituras. Bloco "Leitura de hoje" disponível no Início.
- **Progresso dos estudos**: em Estudos, toque em "Ver progresso" no cartão. Monte o edital (disciplinas e assuntos, colando um por linha), marque os assuntos concluídos e veja o anel de %, os marcos de 25/50/75/100%, o gráfico de evolução, horas por semana, questões com % de acerto (geral, por semana e por disciplina) e a contagem até a prova. Marcar um assunto já agenda as revisões.
- **Progresso da leitura**: meta de livros no ano, páginas acumuladas, páginas por semana, livros por mês e melhor sequência.
- **Quero parar**: campos "como deixar mais difícil" e "o que fazer no lugar".
- **Lembretes de hábitos e estudos**: em Conta > Avisos, "Hábitos e estudos no horário". No site, publique de novo a função: `npx supabase functions deploy lembretes --no-verify-jwt`.

## 10. Uso pessoal (sem venda) e app no celular

**Venda desligada:** em `src/lib/assinatura.ts`, `VENDAS = false`. Ninguém é bloqueado e não aparecem teste grátis, planos nem cobrança. Para vender, troque para `true`.

**Avisos no navegador:** em Conta > Avisos. Chegam enquanto o Dear Days estiver aberto no navegador (mesmo em outra aba). No app do celular chegam sempre, sem precisar de servidor.

**Gerar o app (APK) para Android:**
1. Crie uma conta grátis em expo.dev.
2. Na pasta do projeto:
   ```
   npx eas-cli@latest login
   npx eas-cli@latest init
   npx eas-cli@latest build -p android --profile preview
   ```
   Na primeira vez, aceite criar a chave do app (keystore). O build leva de 10 a 20 minutos e termina com um link e um QR code.
3. No celular, abra o link, baixe o APK e instale (o Android vai pedir para permitir instalar apps desta fonte).
4. No Supabase, em Authentication > URL Configuration > Redirect URLs, adicione `deardays://**`.

## 11. Versão simplificada

- **Tirados por serem repetidos** (os dados continuam guardados): Diário de leituras (use Leitura), Notas rápidas (use a Caixa de entrada; as notas antigas aparecem num link dentro dela), cartões Sono e Gastos do dia no Dia (use a página Sono e o + Gasto), Prefácio.
- **Juntados**: Plano de vida (pilares, roda da vida, áreas de foco, sonhos e metas para 5 anos), Fim de ano (memórias, reflexão semestral e carta) e Emoções (com Do sentir à ação e Escrita terapêutica dentro).
- **Escondidos** (aparecem na busca do Mais e podem voltar em Personalizar ou em "Escolher o que aparece" no Dia): Hobbies, Gráficos, Semana e o cartão Alimentação.

## 12. Dicas de preenchimento

- Cada página mostra, na primeira vez, um cartão "Como preencher" com exemplos. Toque em "Entendi" para sumir.
- Para ver todas de novo: Personalizar, "Mostrar as dicas de preenchimento de novo".
- Os textos ficam em src/lib/dicas.ts.
- O modelo pronto do edital do TJDFT foi retirado da página de estudo.

## 13. O jogo do Início

- 🔥 Dias seguidos: conta qualquer coisa registrada no dia (humor, estudo, leitura, tarefa, hábito, água, desafio ou fechar o dia).
- ⭐ XP e nível: aparecer 10, cada 10 min de estudo 5, cada 5 páginas 5, tarefa 5, hábito 5, fechar o dia 20, desafio 50.
- 🪴 Jardim do mês: 🌱 por dia que você aparece, 🌷 a cada 7 dias seguidos.
- 🎯 Desafio do dia, 🏅 selos e 🎁 surpresa (uma coisa boa que você escreveu há uns 30 dias).
- 🌙 Fechar o dia (/noite) e 🗓️ Sua semana (/semana-resumo).
- Para esconder: Personalizar, "Esconder o jogo do Início". Cálculos em src/lib/jogo.ts.
- Placar no topo das páginas (Dia, Mês, Hábitos, Finanças, Estudos, Leitura, Emoções, Sono): src/components/Placar.tsx. Some junto com o jogo.
- Títulos dos cartões ganham emoji pela lista EMOJI em src/components/ui.tsx.
- O Potinho do mês saiu do app.

## Comandos úteis

| Comando | Para quê |
|---|---|
| `npx expo start` | rodar no Expo Go ou no navegador |
| `npm run typecheck` | conferir erros de TypeScript |
| `npx expo lint` | conferir o código |
| `npm run web:build` | gerar o site |
| `npx expo install nome-do-pacote` | instalar pacote na versão certa do Expo |

## Onde está cada coisa

```
src/app/              telas (cada arquivo é uma rota)
  _layout.tsx         fontes e login
  login.tsx           entrar, criar conta, esqueci a senha
  conta.tsx           importar cópia e sair
  (tabs)/             as abas de baixo
src/lib/
  planner.ts          regras do planner (tarefas fixas, hábitos, parcelas, somas)
  store.ts            dados na memória, cópia no aparelho e sincronização
  supabase.ts         conexão com o Supabase
  dates.ts, money.ts  datas, feriados e dinheiro em reais
  theme.ts            cores e fontes
src/components/       peças reaproveitadas (cartões, campos, carinhas, copos)
supabase/schema.sql   tabela e regras de segurança
```

## Pensado para TDAH

| Recurso | Onde fica | Onde guarda |
|---|---|---|
| Modo foco (uma tarefa por vez, Feito, Pular, Passar para amanhã) | Dia > Modo foco | `t-cfg.app.foco` |
| Escolher quais cartões aparecem | Dia > fim da tela > Escolher o que aparece | `t-cfg.app.ocultos` |
| Primeiro passo, estimativa de tempo, energia que a tarefa pede | Dia > tarefa > seta | `tl[i].first`, `est`, `real`, `en` |
| Energia do dia (com energia baixa, o foco guarda as tarefas pesadas) | Dia, no resumo do topo | `d-.energia` (0, 1, 2) |
| Só 5 minutos e timer visual (o tempo gasto vai para "levou X min") | Modo foco | `tl[i].real` |
| Linha do "agora" em Horários e contagem até a próxima tarefa | Dia e Início | |
| Botão + em todas as abas e caixa de entrada | botão roxo, Início | `t-inbox.l` |
| Trazer tarefas de ontem para hoje, sem bronca | topo do Dia | |
| Sequência de hábitos com 1 folga por semana | Hábitos | |
| Vibração leve e pulinho ao marcar, anel de progresso | todo o app | |
| Rotina da manhã e da noite em sequência | Dia > Agora | `t-rotinas`, `d-.rot` |
| Revisão da semana em 3 passos | Início (sexta a domingo) | `w-.rev`, `w-<próxima>.prios` |
| Esperar 24h antes de comprar | Finanças | `t-wish` |
| Avisos gentis (tarefas, água, compras) | Conta > Avisos | `t-cfg.app.avisos` |

**Avisos no celular:** os avisos são agendados no próprio aparelho, sem servidor. No Expo Go eles funcionam com limitações; para testar de verdade, gere o APK de teste (`eas build -p android --profile preview`). No navegador não há avisos.

## Modo foco, cartões e subtarefas

- O modo escolhido (Dia completo ou Modo foco) e quais cartões estão fechados ficam salvos em `t-cfg` (`app.foco` e `app.fechados`), então valem em todos os aparelhos.
- A fila do modo foco segue esta ordem: prioridades, depois tarefas e tarefas fixas pelo horário. "Depois" manda a tarefa para o fim da fila só enquanto a tela está aberta.
- Subtarefas ficam dentro da tarefa: `tl[i].sub = [{ t, ok }]`. Quando todas são marcadas, a tarefa também fica feita. O planner web ainda não mostra as subtarefas, mas guarda elas sem apagar.

## Formato dos dados

Uma tabela `docs` com uma linha por página: `d-2026-11-04` (dia), `m-2026-11` (mês),
`f-2026-11` (finanças), `w-...` (semana), `y-2026` (ano) e `t-...` (hábitos, tarefas fixas,
parcelas, ajustes e ferramentas). Cada linha guarda um JSON igual ao do planner web.

## 7. Ajuda do Gemini (quebrar tarefas e organizar a caixa)

O que faz:
- **Me ajuda a quebrar** (abra uma tarefa, em Subtarefas) ou **Travou? Quebrar em passos** (embaixo de uma tarefa sem subtarefas): o Gemini sugere o primeiro passo de 2 minutos, de 3 a 6 passos pequenos e quanto tempo leva. Se a tarefa estiver marcada com energia baixa, os passos vêm ainda menores. Você vê a sugestão e escolhe **Usar esses passos**, **Outra ideia** ou **Descartar**.
- **Organizar com IA** (na Caixa de entrada): escreva tudo solto, ou toque em **Organizar a caixa**, e o Gemini separa em tarefas (com dia e hora, se você disse), gastos, entradas e notas. Nada salva antes de você tocar em **Salvar**. Toque no dia de uma tarefa para trocar entre hoje, amanhã e sem dia.

Precisa de login (não funciona no "Testar sem conta").

Para ligar:
1. Crie a chave grátis em https://aistudio.google.com/apikey (botão **Create API key**).
2. No Supabase: **Edge Functions > Secrets > Add new secret**, nome `GEMINI_API_KEY`, valor a chave.
3. Publique a função (no terminal, na pasta do projeto):
   ```bash
   npx supabase functions deploy ia
   ```
4. Pronto. O app e o site já chamam a função `ia`; não precisa mudar o `.env`.

Opcional: o segredo `GEMINI_MODEL` troca o modelo (o padrão é `gemini-flash-lite-latest`, o mais barato e rápido). Se o Gemini responder que o modelo não existe, cadastre um que apareça no AI Studio, por exemplo `gemini-flash-latest`.

No plano grátis o Gemini tem limite de pedidos por minuto; se aparecer "pediu uma pausa", espere um minuto. A chave nunca vai para o app: fica só no Supabase.

## 8. Visual (Dear Days rosé)

- Paleta em `src/lib/theme.ts`: fundo blush `#FAF1EC`, cartões `#FFFDFB`, marrom `#3A2E2A`, caramelo `#97603F`, e sálvia, rosa, lavanda, azul e dourado nos detalhes (`PASTEL` e `BARRAS`).
- Fontes: EB Garamond nos títulos e IBM Plex Sans nos textos.
- Menu lateral (computador) com logo de lótus, perfil e convite Premium: `src/components/Sidebar.tsx` e `src/components/Logo.tsx`.
- Painel do Início e partes do Dia (progresso, data e clima, agenda em linha do tempo, tarefas prioritárias, hábitos, finanças, estudos, frase): `src/components/Painel.tsx`.
- Ilustrações em `assets/ilustracoes/` (`folhas.png`, `xicara.png`). Para trocar, salve um PNG com fundo transparente com o mesmo nome.
- Prioridade nas tarefas (Alta, Média, Baixa): abra a tarefa e escolha em "Prioridade".
- Clima: escreva sua cidade em Personalização > Você. Usa o Open-Meteo, sem chave.
- Seu nome no "Olá, …!": Personalização > Você.
- Cabeçalho igual em todas as páginas (título, frase, data e folhas): `Cabecalho` em `src/components/ui.tsx`; as frases ficam em `FRASE_PAG`.
- Semana: grade com as tarefas de cada dia, prioridades, metas (estudo e hábitos), resumo e frase. Os compromissos de texto de cada dia continuam em "Compromissos e lembretes".
- Estudos: meta da semana, cursos, matérias em foco, cronograma semanal (o que estudar em cada dia, salvo em `t-est.crono`) e últimas sessões: `src/components/PainelEstudos.tsx`.
- Leitura: livro atual com capa desenhada, biblioteca com abas, metas do ano e suas anotações dos livros: `src/components/PainelLeitura.tsx`.

## 9. Inglês (dentro de Estudos)

Em Estudos, toque no cartão **Inglês** (também está em Mais).

- **Seu nível**: escolha de A1 a C1. O Gemini cria cartões e textos nesse nível.
- **Flash cards**: escreva você mesma (inglês, tradução e um exemplo) ou peça ao Gemini cartões sobre um tema e escolha quais guardar.
- **Revisar hoje**: o cartão mostra a palavra; pense, toque para ver a resposta e marque Errei, Difícil ou Acertei. Errei volta no fim da mesma revisão. Acertei volta cada vez mais tarde (1, 3, 7, 14, 30 e 60 dias).
- **Textos**: peça ao Gemini um texto sobre um tema (vem com tradução, perguntas e palavras) ou cole um texto seu (o botão Traduzir com o Gemini traduz).
- **Ouvir**: lê o texto em voz alta em inglês, devagar, normal ou rápido. Usa a voz do aparelho.
- **Tocar numa palavra**: ela é lida em voz alta, e você pode traduzir e virar cartão. Palavras que já são cartões ficam sublinhadas em verde.

Depois de atualizar, rode `npx supabase functions deploy ia` (a função ganhou os modos de inglês) e `npm install` (entrou o pacote `expo-speech`).
