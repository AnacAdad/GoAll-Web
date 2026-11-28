# Adequação do GoAll à proposta do TCC 1

Esta cópia foi preparada a partir da branch master, commit c902dc7a4dafcc746a1d75620a833408ec84a198, do repositório AnacAdad/Go-All. As mudanças estão na branch local feat/proposta-responsaveis. Não foram publicadas no GitHub nem no Firebase.

## Alterações

- Painel Meus estabelecimentos e edição dos registros vinculados à conta.
- Responsabilidade autodeclarada com confirmação no cadastro e em cada edição.
- Consulta pública sem login, com busca e filtros compartilhados entre mapa e lista.
- Página pública com os sete recursos, aviso de autodeclaração e data de atualização.
- Remoção das telas e operações de avaliações, comentários e favoritos do fluxo atual.
- Preservação da leitura dos registros antigos, sem apagar os dados existentes.
- Regras do Firestore para impedir edição por outra conta e mudanças na autoria.
- Recuperação de senha, retorno ao cadastro após login, menu para celular, rótulos associados e foco visível.
- Correção dos parâmetros OSM e da compilação TypeScript.
- Ambiente de emuladores para testes locais sem utilizar o banco real.

## Como utilizar o ZIP

1. Extraia o projeto em uma nova pasta, preservando sua cópia anterior.
2. Abra o terminal nessa pasta e execute `npm ci`.
3. Para testar sem gravar no banco real, siga a seção de emuladores do README.
4. Se optar por transferir os arquivos para o repositório local existente, mantenha sua pasta `.git` e remova o arquivo antigo `src/pages/Favorites.tsx`, que deixou de integrar esta versão.
5. As regras do Firestore precisam ser publicadas junto com a nova interface para que a restrição de edição também esteja ativa no banco publicado. O procedimento está no README.

## Validação realizada

- Compilação de produção: aprovada.
- ESLint: aprovado.
- Três testes de busca, filtros, dados antigos e coordenadas: aprovados.
- Dez testes das regras no emulador Firestore: aprovados.
- Fluxo integrado em navegador com Auth e Firestore locais: consulta pública, busca externa simulada, redirecionamento para login, criação de conta, cadastro, edição, painel, saída para consulta pública, filtros, detalhes, impedimento de edição por outra conta e menu móvel aprovados.

Os testes de navegador utilizaram dados fictícios, respostas cartográficas simuladas e nenhuma gravação no projeto Firebase real. Uma condição de corrida no redirecionamento após sair da área protegida foi identificada e corrigida durante essa verificação.

O build ainda emite um aviso sobre o tamanho do JavaScript gerado. Isso não impede a compilação. Avaliação da acessibilidade e usabilidade com pessoas com deficiência continua prevista para a pesquisa e não foi substituída por estes testes técnicos.

Antes da disponibilização, revisar a associação dos registros antigos aos responsáveis: o autor do cadastro anterior pode ser um colaborador da proposta antiga. A aplicação não confirma representação legal de um estabelecimento e não certifica acessibilidade física.
