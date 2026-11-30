/**
 * "Como preencher": aparece no topo de cada página até a pessoa tocar em "Entendi".
 * Cada item é [o que é, exemplo]. A chave é a rota (ou a ferramenta, em /ferramenta?k=...).
 * Fica guardado em t-cfg.app.dicas.<chave> = true. Em Personalizar dá para mostrar todas de novo.
 */
export type Dica = { titulo: string; itens: [string, string][]; pos?: number };

export const DICAS: Record<string, Dica> = {
  dia: {
    titulo: 'Como usar o seu dia',
    itens: [
      ['Prioridades: até 3 coisas que fazem o dia valer', 'estudar 1h de Constitucional · pagar a conta de luz · caminhar 20 min'],
      ['Tarefas: o resto que precisa sair hoje', 'responder o e-mail do cliente · comprar ração'],
      ['Hábitos: toque para marcar o que fez', 'leu 1 página no dia corrido? Marque a versão de 2 minutos, ela conta'],
      ['Rotina da manhã e da noite: escolha um modelo e vá marcando', 'beber água → arrumar a cama → 5 min de alongamento'],
    ],
  },
  mes: {
    titulo: 'Como usar o mês',
    itens: [
      ['3 metas do mês: o que você quer ter feito até o dia 30', 'terminar os assuntos de Administrativo · ler 2 livros'],
      ['Prioridades: o que vem primeiro quando faltar tempo', 'estudo antes de série'],
      ['Toque em um dia do calendário para abrir a página dele', 'anotar a consulta do dia 12'],
    ],
  },
  habitos: {
    titulo: 'Como criar um hábito que fica',
    itens: [
      ['Nome: a ação, bem concreta', 'ler 10 páginas'],
      ['Sou uma pessoa que... (quem você quer ser)', 'lê todos os dias'],
      ['Quando e onde', '21:30, na cama'],
      ['Depois de: algo que você já faz', 'depois de escovar os dentes'],
      ['Versão de 2 minutos: para os dias difíceis', 'ler 1 página'],
      ['Prêmio: algo gostoso logo depois', 'um chá quentinho'],
    ],
  },
  financas: {
    titulo: 'Como preencher as finanças',
    itens: [
      ['+ Gasto: o que saiu do bolso hoje', 'mercado, 230,50'],
      ['+ Entrada: o que entrou', 'salário, 3.500,00 · freela, 400,00'],
      ['Despesas fixas: as contas de todo mês, com o dia do vencimento', 'aluguel, 1.200,00, vence dia 10'],
      ['Parcelas: lance uma vez e o app distribui pelos meses', 'geladeira, 2.400,00 em 10x'],
      ['Esperar 24h: vontade de comprar? Anote e decida amanhã', 'tênis novo, 350,00'],
      ['Valores sempre com vírgula', '1.250,90'],
    ],
  },
  estudos: {
    titulo: 'Como montar seus estudos',
    itens: [
      ['Crie um estudo para cada objetivo', 'Concurso · Inglês'],
      ['Sou uma pessoa que...', 'estuda um pouco todo dia'],
      ['Quando, onde e depois de quê', '20:00, na escrivaninha, depois do jantar'],
      ['Versão de 2 minutos', 'abrir o caderno e revisar 5 cartões'],
      ['Ao terminar uma sessão, escreva o que estudou: o app agenda as revisões', 'art. 5º, incisos I a X'],
    ],
  },
  estudo: {
    titulo: 'Como preencher este estudo',
    pos: 2,
    itens: [
      ['Disciplinas: uma por matéria', 'Direito Constitucional'],
      ['Assuntos: cole do edital, um por linha', '1. Princípios fundamentais\n2. Direitos e garantias'],
      ['Marque cada assunto que terminar: o gráfico sobe', 'terminou o art. 5º? Toque nele'],
      ['Questões: quantas fez e quantas acertou', '20 feitas, 15 certas'],
      ['Data da prova: aparece a contagem de dias', '15/06/2027'],
    ],
  },
  leitura: {
    titulo: 'Como acompanhar a leitura',
    itens: [
      ['Adicionar livro: título, autor e total de páginas', 'O Poder do Hábito, Charles Duhigg, 408'],
      ['Começar a ler ou deixar em "Quero ler"', 'um livro por vez é mais leve'],
      ['Depois de ler, anote a página em que parou', 'parei na 45'],
      ['Plano: quando, onde e uma meta pequena', '22:00, na cama, 10 páginas'],
    ],
  },
  emocoes: {
    titulo: 'Como registrar as emoções',
    itens: [
      ['Toque em um dia do mês e escolha a emoção', 'ansiosa, calma, feliz'],
      ['Do sentir à ação: o que sinto e por quê', 'ansiosa porque a prova está chegando'],
      ['O que esse sentimento me pede', 'organizar o que falta estudar'],
      ['Uma ação pequena', 'listar 3 assuntos para esta semana'],
      ['Escrita terapêutica: escreva sem se corrigir', '5 minutos sobre o seu dia'],
    ],
  },
  sono: {
    titulo: 'Como registrar o sono',
    itens: [
      ['Dormi ontem às / acordei hoje às', '23:30 e 07:00'],
      ['Como acordou: escolha a carinha', 'descansada, cansada'],
      ['Faça isso pela manhã: em uma semana aparece a sua média', ''],
    ],
  },
  parar: {
    titulo: 'Como parar com algo',
    itens: [
      ['O quê', 'menos redes sociais à noite'],
      ['Já está há quantos dias', '0 se começa hoje'],
      ['Como deixar mais difícil', 'tirar o app da tela inicial'],
      ['O que fazer no lugar', 'ler 5 minutos'],
    ],
  },
  rotina: {
    titulo: 'Como usar as tarefas fixas',
    itens: [
      ['Tarefa: o que se repete', 'estudar 1h'],
      ['Início e fim', '20:00 às 21:00'],
      ['Detalhes, se quiser', 'Constitucional, com questões'],
    ],
  },
  compras: {
    titulo: 'Como usar a lista de compras',
    itens: [
      ['Escreva no campo da seção; pode separar por vírgula', 'arroz, feijão, café'],
      ['Crie uma seção nova para o que for diferente', 'Pet, Farmácia'],
      ['Marque ao pegar e, no fim, toque em "Nova compra"', ''],
    ],
  },
  caixa: {
    titulo: 'Para que serve a caixa de entrada',
    pos: 1,
    itens: [
      ['Anote rápido qualquer coisa que vier na cabeça', 'ligar para o dentista · ideia de post'],
      ['Depois, com calma, mande cada item para o dia certo ou apague', ''],
    ],
  },
  revisao: {
    titulo: 'Como fazer a revisão da semana',
    pos: 1,
    itens: [
      ['O que deu certo', 'fiz a rotina da manhã 3 dias'],
      ['O que ajustar', 'dormir mais cedo na quarta'],
      ['3 prioridades da próxima semana', 'terminar Atos administrativos'],
    ],
  },
  ano: {
    titulo: 'Como planejar o ano',
    pos: 1,
    itens: [
      ['Minha palavra para o ano', 'constância'],
      ['Em dezembro, quero estar...', 'leve, no controle, com a rotina de estudos firme'],
      ['Áreas da vida: uma meta por área', 'Saúde: caminhar 3x por semana'],
    ],
  },
  vida: {
    titulo: 'Como preencher o plano de vida',
    pos: 4,
    itens: [
      ['Abra uma parte de cada vez; não precisa fazer tudo hoje', ''],
      ['Pilares: o que sustenta a sua vida', 'saúde, família, liberdade'],
      ['Roda da vida: nota de 0 a 10 para cada área', 'Finanças: 6'],
      ['Sonhos: o sonho e um passo para este ano', 'casa própria · juntar a entrada'],
      ['Metas para 5 anos', 'Em 2031, quero estar trabalhando com dados'],
    ],
  },
  fimdeano: {
    titulo: 'Como preencher o fim de ano',
    pos: 4,
    itens: [
      ['Memórias: momentos, pessoas, conquistas', 'a viagem com a família'],
      ['Reflexão semestral: o que levo e o que deixo', 'levo a rotina de estudos'],
      ['Carta: escreva para você daqui a um ano', 'Querida eu do futuro, ...'],
    ],
  },
};
