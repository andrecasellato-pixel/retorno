# Retorno · app de check-ins

App próprio de acompanhamento: você monta um check-in individualizado para cada paciente, manda o link pelo WhatsApp, o paciente responde no celular (sem baixar nada, sem login) e as respostas aparecem no seu painel com gráficos de evolução.

## O que tem aqui

| Arquivo | Para que serve |
|---|---|
| `index.html` | Seu painel (só você entra, com e-mail e senha) |
| `checkin.html` | Tela que o paciente abre pelo link |
| `privacidade.html` | Política de privacidade (LGPD) que o paciente pode ler |
| `supabase/schema.sql` | Cria o banco de dados e as regras de segurança |
| `js/config.js` | Onde entram os 2 códigos do Supabase |
| `js/perguntas-padrao.js` | Perguntas, termo e mensagem que entram na primeira vez |

Sem os códigos do Supabase o app roda em **modo demonstração** (dados só no navegador).

## Colocar no ar (cerca de 30 minutos, custo zero)

### 1. Supabase (banco de dados)
1. Entre em supabase.com e crie a conta (pode usar "Continue with GitHub").
2. **New project** → nome `retorno` → crie uma senha forte para o banco (guarde) → região **South America (São Paulo)** → plano Free.
3. Quando terminar de criar: **SQL Editor → New query**, cole todo o conteúdo de `supabase/schema.sql` e clique **Run**. Deve aparecer "Success".
4. **Authentication → Sign In / Providers → Email**: deixe ligado.
5. **Project Settings → API**: copie o **Project URL** e a chave **anon public**.
6. Cole os dois em `js/config.js`.

> A chave "anon public" pode ficar no site: ela não abre nenhum dado sozinha. As regras do `schema.sql` garantem que só você (logado) vê pacientes e respostas, e que o paciente só consegue responder o check-in do link dele. **Nunca** coloque a chave `service_role` no site.

### 2. GitHub Pages (deixa o app no ar)
1. Em github.com, **New repository** → nome `retorno` → **Private** não funciona no Pages grátis; use **Public** (o código fica público, os dados não: eles ficam no Supabase, protegidos).
2. **Add file → Upload files**: arraste todos os arquivos desta pasta (mantendo as pastas `css`, `js`, `supabase`) → **Commit changes**.
3. **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
4. Em 1 ou 2 minutos o app fica em `https://SEU-USUARIO.github.io/retorno/`.

### 3. Ajustes finais no Supabase
1. **Authentication → URL Configuration**: em **Site URL** coloque o endereço do app (`https://SEU-USUARIO.github.io/retorno/`) e adicione o mesmo em **Redirect URLs**. Sem isso, o link de confirmação de e-mail e o de troca de senha não voltam para o app.
2. Abra o app, clique **Criar minha conta** com o seu e-mail, confirme pelo e-mail e entre.
3. Depois de criar a sua conta: **Authentication → Sign In / Providers → Email → desligue "Allow new users to sign up"**. Assim ninguém mais cria conta no seu painel.

## Uso no dia a dia
1. **Pacientes → Novo paciente**: serviço (3, 6, 9 meses ou exceção), frequência do check-in.
2. **Novo check-in**: começa com as perguntas padrão (ou com as da última vez desse paciente). Edite o texto, tire, reordene, puxe do banco ou crie perguntas só para ele.
3. **Link fixo**: cada paciente tem um link que não muda (aparece na ficha dele). Mande uma vez; a cada check-in novo, o mesmo link abre as perguntas da vez. O botão **Abrir no WhatsApp** já manda esse link com a mensagem pronta.
4. O paciente aceita o termo (só na primeira vez) e responde, uma pergunta por tela. Se fechar no meio, continua de onde parou.
5. **Início** mostra quem está para enviar, respostas novas, quem não respondeu (botão de lembrete) e acompanhamentos terminando.
6. **Paciente → Evolução**: gráficos (adesão, energia, água, peso…) e a tabela semana a semana.

## Limites conhecidos
- **WhatsApp com 1 clique, não automático.** Envio sem clique exige a API oficial do WhatsApp (paga por mensagem). Dá para ligar depois sem refazer o app.
- **Consulta online:** o botão "Agendar consulta" abre o Google Agenda preenchido; marque "Adicionar videoconferência do Google Meet" antes de salvar e o Google envia o convite ao e-mail do paciente.
- **Plano grátis do Supabase:** projetos sem nenhum uso por cerca de uma semana podem ser pausados (confira as regras atuais no site). Com check-ins semanais, o uso é contínuo. Se pausar, é só reativar no painel do Supabase; os dados não se perdem.
- **Backup:** no Supabase, **Database → Backups** (o plano grátis tem limites). Exporte as tabelas de vez em quando (Table Editor → Export to CSV).
- **LGPD:** você é o controlador dos dados. Revise o termo e a política (`privacidade.html`) e ajuste o prazo de guarda conforme as normas do CFN para registros de atendimento.
