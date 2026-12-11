// Perguntas que entram no banco na primeira vez que você entra no app.
// "padrao: true" = já vem marcada em todo check-in novo. Você muda tudo isso no app, em Perguntas.
window.PERGUNTAS_PADRAO = [
  {chave:'adesao',   tipo:'escala', min:0, max:10, padrao:true,  texto:'De 0 a 10, como foi a sua adesão ao plano nesta semana?'},
  {chave:'seguiu',   tipo:'texto',  padrao:true,  texto:'O que você conseguiu seguir bem?'},
  {chave:'nao_seguiu', tipo:'texto', padrao:true, texto:'E o que não conseguiu seguir?'},
  {chave:'deslize',  tipo:'simnao', padrao:true,  texto:'Teve algum deslize nesta semana?', detalhe:'Qual foi o principal?'},
  {chave:'fome',     tipo:'escolha', opcoes:['Baixa','Ok','Alta'], padrao:true, texto:'Como está a sua fome?', detalhe:'Algum horário em que ela pega mais?'},
  {chave:'energia',  tipo:'escala', min:0, max:10, padrao:true, texto:'De 0 a 10, como está a sua energia no dia a dia?'},
  {chave:'treino',   tipo:'escolha', opcoes:['Melhorou','Manteve','Piorou','Não treinei'], padrao:true, texto:'Como está o rendimento no treino?', detalhe:'Quer contar algo do treino?'},
  {chave:'corpo',    tipo:'texto',  padrao:true,  texto:'Notou alguma mudança no corpo (estética, roupas, medidas)?'},
  {chave:'fds',      tipo:'multipla', opcoes:['Bebi álcool','Comi fora','Festa ou evento','Viagem','Nada fora da rotina'], padrao:true, texto:'Teve algo fora da rotina no fim de semana?', detalhe:'Conta rapidinho como foi.'},
  {chave:'beliscou', tipo:'simnao', padrao:true,  texto:'Beliscou alguma coisa no fim de semana?', detalhe:'O quê?'},
  {chave:'agua',     tipo:'numero', unidade:'L', min:0, max:10, padrao:true, texto:'Quantos litros de água por dia, em média?'},
  {chave:'sono',     tipo:'escolha', opcoes:['Melhorou','Igual','Piorou'], padrao:true, texto:'Viu alguma mudança no sono?', detalhe:'Quantas horas tem dormido?'},
  {chave:'estresse', tipo:'escolha', opcoes:['Menor','Igual','Maior'], padrao:true, texto:'E o estresse, como está?', detalhe:'O que está acontecendo com você neste momento?'},
  {chave:'pesagem',  tipo:'escolha', opcoes:['Sim, sempre','Às vezes','Não estou pesando'], padrao:true, texto:'Está conseguindo pesar os alimentos como combinamos?'},
  {chave:'ajuste',   tipo:'texto',  padrao:true,  texto:'Se eu pudesse ajustar uma coisa no seu plano agora, o que seria?'},
  // Sugestões extras (desmarcadas por padrão; marque no paciente quando fizer sentido)
  {chave:'peso',     tipo:'numero', unidade:'kg', min:20, max:300, padrao:false, texto:'Qual foi o seu peso em jejum nesta semana?'},
  {chave:'intestino',tipo:'escolha', opcoes:['Normal','Preso','Solto'], padrao:false, texto:'Como está o seu intestino?'},
  {chave:'refeicao_dificil', tipo:'texto', padrao:false, texto:'Qual refeição está sendo a mais difícil de seguir?'},
  {chave:'suplementos', tipo:'escolha', opcoes:['Tomando certinho','Às vezes esqueço','Parei'], padrao:false, texto:'Está tomando os suplementos combinados?'},
  {chave:'saude',    tipo:'texto',  padrao:false, texto:'Aconteceu algo de saúde que eu deva saber (lesão, sintoma, remédio novo)?'},
  {chave:'motivacao',tipo:'escala', min:0, max:10, padrao:false, texto:'De 0 a 10, qual a sua motivação para a próxima semana?'}
];

window.TERMO_PADRAO = 'Ao responder, você autoriza que as informações deste check-in (alimentação, rotina, sono, treino e outras sobre a sua saúde) sejam usadas pelo seu nutricionista apenas para acompanhar e ajustar o seu plano. Os dados ficam guardados com acesso restrito a ele e não são compartilhados com terceiros. Você pode pedir a correção ou a exclusão dos seus dados a qualquer momento, direto com o seu nutricionista.';

window.MSG_PADRAO = 'Oi, {primeiro_nome}! Chegou a hora do seu check-in. Leva uns 3 minutinhos e me ajuda muito a ajustar o seu plano:\n{link}';
