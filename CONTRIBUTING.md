# Como contribuir

## Branches

| Branch | Para quê | Recebe |
| --- | --- | --- |
| `main` | O que está em produção (deploy no Netlify) | PR de entrega vinda da `dev`, ou correção urgente |
| `dev` | Trabalho do dia a dia | PRs de `feat/*`, `fix/*` e afins |

- Toda mudança entra por PR, com o CI verde (lint, testes e build) e merge commit.
- Commits em português, no formato *conventional commits*.
- As branches não são apagadas depois do merge.

## Dia a dia

1. Criar a branch a partir da `dev` atualizada.
2. Abrir a PR para a `dev`.
3. Referenciar a issue com `Refs #n`. Ela continua aberta até a entrega chegar à `main`.

## Entrega para a `main`

Uma entrega sobe da `dev` para a `main` quando:

1. **Está completa:** uma funcionalidade ou um pacote de correções que quem usa percebe, sem tela pela metade.
2. **O backend acompanha:** tudo de que ela depende já está publicado.
3. **O CI está verde** na `dev`, e a `dev` contém tudo o que está na `main`.
4. **Foi testada:** o que mudou, mais login, dashboard e lançamentos, no computador e no celular.
5. **Não há defeito grave aberto** em acesso, segurança ou valores exibidos.
6. **A PR diz o que entrega** e fecha as issues prontas.
7. **A pessoa responsável pelo projeto autoriza** o merge.

### PR de entrega

- Título: `chore(release): AAAA-MM-DD - resumo do pacote`.
- Descrição: o que muda para quem usa, PRs incluídas, um `Closes #n` por linha, dependências (backend e variáveis no Netlify), o que foi testado e como reverter (republicar o deploy anterior no Netlify e depois corrigir o código).
- Enquanto ela estiver aberta, nada novo entra na `dev`, porque entraria junto.

### Antes de promover uma entrega grande

- [ ] Cadastro, confirmação de e-mail e recuperação de senha.
- [ ] Login com e sem verificação em duas etapas, e logout.
- [ ] Rota protegida sem sessão vai para o login; `/admin` só abre para administrador.
- [ ] Sessão expirada renova sozinha; sessão inválida leva ao login.
- [ ] Servidor adormecido mostra o aviso de espera e a tela carrega depois.
- [ ] Lançamentos: criar, editar, excluir e filtrar.
- [ ] Dashboard com totais coerentes com os lançamentos.
- [ ] Bancos: conectar, reconectar e conta inativa.
- [ ] Orçamentos, previsão, insights e investimentos, com e sem dados.
- [ ] Chatbot (responder e apagar histórico) e educação financeira.
- [ ] Perfil e configurações salvam.
- [ ] Celular e computador, recarga direta em rota interna e console sem erros.

## Correção urgente

Só para produção quebrada, falha de segurança ou valor financeiro errado.

1. Criar `hotfix/descricao` a partir da `main` e abrir a PR para a `main`.
2. No mesmo dia, levar a `main` de volta para a `dev` por PR, com merge commit.

Nenhuma entrega sai com essa sincronização pendente.

## Testes na `dev`

O site da `dev` é https://dev--predictiafinances.netlify.app. Enquanto o backend não aceitar esse endereço, teste localmente. Se a `dev` e a produção usarem o mesmo backend, use somente conta de teste.
