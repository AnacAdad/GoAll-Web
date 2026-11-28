# GoAll

Protótipo acadêmico de TCC para consulta pública de recursos de acessibilidade de estabelecimentos. Os responsáveis cadastram e mantêm as informações dos próprios locais; visitantes consultam sem conta.

## Fluxos

- `/`: busca por nome, endereço ou categoria, sete filtros, mapa e lista com os mesmos resultados.
- `/local/:id`: página pública com recursos informados, origem autodeclarada e data da última atualização.
- `/login`: login, criação de conta do responsável e recuperação de senha.
- `/meus-estabelecimentos`: registros vinculados ao usuário autenticado.
- `/novo`: cadastro com confirmação de responsabilidade.
- `/estabelecimentos/:id/editar`: edição pelo responsável vinculado ao registro.

Os recursos são rampa de acesso, banheiro adaptado, cardápio em Braille, piso tátil, atendimento em Libras, mesa acessível e estacionamento reservado. Itens não selecionados são exibidos como **não informados**, pois ausência na declaração não comprova inexistência.

Avaliações por estrelas, comentários, favoritos, certificação técnica, vistorias e geração de rotas não integram esta versão. A interface inclui rótulos associados, navegação por teclado, foco visível, link para pular ao conteúdo e alternativa em lista ao mapa. Essas medidas ainda precisam ser avaliadas com pessoas com deficiência; não representam certificação de conformidade WCAG.

## Executar

Requisitos: Node.js 22.18 ou superior (Node 24 recomendado para reproduzir os testes) e npm. Os testes do emulador também exigem Java 21 ou superior.

```bash
npm ci
npm run dev
```

O projeto utiliza React, TypeScript, Vite, Firebase Authentication/Firestore, Leaflet e OpenStreetMap. A configuração Firebase em `src/config/firebaseConfig.ts` identifica o projeto existente. Não execute cadastros de teste contra o banco real.

## Ambiente local isolado

Em um terminal:

```bash
npx firebase emulators:start --project demo-goall --only auth,firestore
```

Em outro, ative o modo de emuladores antes de iniciar o Vite:

```bash
# Linux/macOS
VITE_USE_EMULATORS=true npm run dev
```

```powershell
# Windows PowerShell
$env:VITE_USE_EMULATORS="true"
npm run dev
```

Neste modo, a aplicação usa o projeto fictício `demo-goall` e conecta aos emuladores em `127.0.0.1:9099` (Auth) e `127.0.0.1:8080` (Firestore). As contas e os registros são locais e descartáveis. Para voltar ao projeto real, remova a variável e reinicie o Vite.

A busca híbrida consulta o Nominatim apenas ao enviar a busca. Os resultados externos ficam separados, sem presumir recursos de acessibilidade. Somente o responsável deve iniciar o cadastro desses locais. A consulta de endereço no formulário requer uma ação explícita. Para disponibilização ampla, revisar as condições de uso e os limites do provedor cartográfico.

## Verificações

```bash
npm run build
npm run lint
npm test
npm run test:rules
```

`npm test` verifica busca combinada com filtros, compatibilidade dos recursos antigos e coordenadas. `npm run test:rules` inicia o emulador e verifica consulta pública, cadastro autenticado, autoria imutável, edição restrita ao responsável, confirmação de responsabilidade, campos válidos, atualização de registros antigos e bloqueio das coleções fora do escopo. Feche outro emulador que já use a porta 8080 antes de executar esse comando.

## Regras do Firestore e implantação

As regras estão em `firestore.rules`, referenciadas por `firebase.json`. Elas permitem leitura pública dos estabelecimentos; criação pelo próprio usuário; edição apenas pelo responsável indicado em `createdBy`; e preservam autoria e data de criação. A exclusão não faz parte do fluxo. As demais coleções, incluindo `reviews` e `users`, ficam bloqueadas nesta versão.

**Os arquivos locais não alteram as regras publicadas no Firebase.** Após conferir o projeto selecionado e coordenar a atualização com a nova interface, o responsável pelo projeto pode publicá-las:

```bash
npx firebase deploy --only firestore:rules --project goall-30777
```

A publicação dessas regras deve acompanhar a atualização da aplicação: versões antigas ainda tentam gravar avaliações e favoritos, que serão recusados. O código não comprova que uma conta é representante legal de um estabelecimento; o vínculo é autodeclarado, como definido para o protótipo.

## Dados e compatibilidade

Novos registros utilizam `declaredFeatures`, `declarationAccepted`, `createdBy`, `createdAt` e `updatedAt`, além de nome, endereço, categoria, coordenadas e identificação OSM opcional. O identificador OSM evita sobrescrever registros existentes durante o cadastro, por meio de transação. O cadastro manual também procura coincidência de nome e coordenadas, mas não oferece garantia global de unicidade em solicitações simultâneas.

O leitor aceita `verifiedFeatures` dos registros anteriores e normaliza `Libras` e `Estacionamento` para os nomes atuais. Dados antigos **não são certificados retroativamente**: a página informa quando a responsabilidade ainda não foi confirmada e quando não existe data de atualização. Ao editar, o responsável precisa confirmar a declaração novamente.

`createdBy` identifica quem fez o cadastro anterior. Esse vínculo não prova responsabilidade pelo local: antes de disponibilizar a versão, revisar os registros legados com os responsáveis. Registros sem `createdBy` exigem regularização administrativa; a interface não permite que outra conta se aproprie deles.

Nenhum registro anterior, avaliação ou favorito é apagado automaticamente. O novo fluxo apenas deixa de consultar as coleções fora do escopo. Uma eventual migração ou exclusão de dados deve ser planejada separadamente.
