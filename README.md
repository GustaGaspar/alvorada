# Alvorada

App Android para responder às mesmas perguntas todos os dias e ver, com o tempo, o quanto você mudou.

## O que tem

- Rituais com perguntas próprias ou modelos prontos (Epicteto, superar alguém, gratidão, hábitos, foco)
- Respostas em texto, voz, nota de 0 a 10, sim ou não e humor
- Evolução: calendário, gráficos, "antes e agora" e resumo do mês
- Cartas para o futuro e contador de "dias desde"
- Conta na nuvem com sincronização entre aparelhos; também funciona sem internet e sem conta
- PIN e digital, backup em arquivo e diário em PDF

## Rodar

Feito com Expo (React Native) e Firebase.

1. Crie um projeto no Firebase com login por e-mail e Firestore, e publique o `firestore.rules`.
2. Copie `.env.example` para `.env` e preencha.
3. `npm install` e `npx expo start --web`.

Checar tipos e lint: `npm run checar`.

Testar as regras do banco: ligue o simulador com `npx firebase-tools emulators:start --only auth,firestore` e rode `node scripts/testa-regras.mjs`.

## Privacidade

Cada pessoa só lê e grava os próprios dados, o que é garantido pelas regras do banco. As respostas não têm criptografia de ponta a ponta: quem administra o projeto no Firebase tem acesso técnico a elas.