# GoAll

Aplicação web para consulta de informações sobre os recursos de acessibilidade disponíveis em estabelecimentos.

O GoAll busca apoiar pessoas com deficiência no planejamento de visitas e deslocamentos, permitindo conhecer previamente os recursos informados pelos responsáveis dos locais.

## Proposta

A plataforma reúne informações de acessibilidade em uma consulta pública, com busca, filtros, lista de estabelecimentos e mapa interativo.

Os responsáveis pelos estabelecimentos utilizam uma área autenticada para cadastrar e atualizar os próprios registros. Os visitantes podem consultar as informações sem criar uma conta.

## Funcionalidades

### Consulta pública

- Busca por nome, endereço ou categoria.
- Filtros por recursos de acessibilidade.
- Visualização dos estabelecimentos em lista e mapa.
- Pontos numerados relacionados aos cartões dos estabelecimentos.
- Seleção de um estabelecimento para destacá-lo no mapa.
- Página de detalhes com os recursos informados e a data da última atualização.
- Alternância entre lista e mapa no celular.

### Área do responsável

- Cadastro de conta, autenticação e recuperação de senha.
- Painel “Meus estabelecimentos”.
- Cadastro e edição dos estabelecimentos vinculados à conta.
- Localização do endereço e prévia do ponto no mapa.
- Seleção dos recursos de acessibilidade disponíveis.
- Confirmação de responsabilidade pelas informações.
- Resumo dos cadastros e das declarações registradas.

## Recursos de acessibilidade

A plataforma contempla sete recursos:

- Rampa de acesso.
- Banheiro adaptado.
- Cardápio em Braille.
- Piso tátil.
- Atendimento em Língua Brasileira de Sinais — Libras.
- Mesa acessível.
- Estacionamento reservado.

Os recursos não selecionados são apresentados como **“Não informado”**. A ausência de uma informação não comprova que o recurso não exista no estabelecimento.

## Tecnologias

| Tecnologia | Utilização |
| --- | --- |
| React | Construção da interface |
| TypeScript | Tipagem do código |
| Vite | Ferramentas de desenvolvimento e compilação |
| Tailwind CSS e CSS | Estilização e adaptação das telas |
| React Router | Navegação entre páginas |
| Firebase Authentication | Autenticação dos responsáveis |
| Cloud Firestore | Armazenamento dos registros |
| Leaflet e React Leaflet | Exibição dos mapas |
| OpenStreetMap | Base cartográfica |
| Nominatim | Busca de endereços e coordenadas |

## Interface e acessibilidade digital

A interface utiliza tons de azul e verde, cartões com informações estruturadas e organização adaptada a computadores e celulares.

Entre os recursos implementados estão:

- Rótulos associados aos campos dos formulários.
- Foco visível para navegação por teclado.
- Link para pular ao conteúdo principal.
- Mensagens de carregamento, sucesso e erro.
- Alternativa em lista à consulta pelo mapa.
- Identificação textual dos recursos, sem depender apenas de cores.

Essas medidas não substituem a avaliação da acessibilidade e da usabilidade com pessoas com deficiência.

## Origem e responsabilidade pelos dados

As informações são **autodeclaradas pelos responsáveis dos estabelecimentos**.

O GoAll não realiza certificação técnica de acessibilidade nem vistoria presencial. O cadastro de recursos não comprova a acessibilidade integral do espaço.

Cada responsável deve revisar e atualizar os dados sempre que as condições do estabelecimento mudarem.

A vinculação de uma conta a um estabelecimento é declarada pelo usuário e não representa comprovação de sua representação legal.

## Controle de acesso

O projeto inclui regras do Firestore destinadas a permitir:

- Consulta pública dos estabelecimentos.
- Cadastro por usuários autenticados.
- Edição somente pelo responsável vinculado ao registro.
- Preservação da autoria e da data de criação.

A proteção do banco publicado depende da implantação dessas regras no projeto Firebase correspondente.

## Escopo

Esta versão concentra-se na consulta pública e no gerenciamento das informações pelos responsáveis.

Avaliações por estrelas, comentários, favoritos, gamificação e geração de rotas acessíveis não integram o escopo atual.

## Contexto acadêmico

Projeto desenvolvido no contexto do Trabalho de Conclusão de Curso de Análise e Desenvolvimento de Sistemas do Instituto Federal do Piauí — IFPI.

A proposta possui caráter tecnológico e social, com foco na redução de barreiras informacionais e no apoio à autonomia das pessoas com deficiência.

**Situação:** protótipo em desenvolvimento.
