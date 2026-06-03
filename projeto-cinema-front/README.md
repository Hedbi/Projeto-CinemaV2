# Frontend Expo - Cinema V3

Frontend migrado para Expo mobile com componentes de classe.

## Requisitos

- Node.js 20+
- Backend Nest rodando na porta `3000`

## Configuracao

1. Copie `.env.example` para `.env` se quiser fixar a URL da API.
2. Para celular físico, use `EXPO_PUBLIC_API_BASE_URL=http://IP_DO_SEU_PC:3000`.
3. Se abrir pelo QR code no Expo Go, o app tenta deduzir o host do PC automaticamente.

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.0.10:3000
```

## Rodar em desenvolvimento

```bash
npm install
npm start
```

Use o QR code do Expo Go no celular ou a opção `w` para web, se quiser testar no navegador.

## Build de producao

O projeto é focado em mobile. O comando web do Expo existe, mas o fluxo principal é via Expo Go ou APK.

## Fluxo integrado com o backend

1. Inicie o backend Nest (`npm run start:dev`) em `projeto-cinema-back`.
2. Inicie o frontend Expo (`npm start`) em `projeto-cinema-front`.
3. Use as telas:
   - Filmes e Generos
   - Salas
   - Sessoes
   - Venda de Ingressos

As operacoes usam os endpoints reais (`/generos`, `/filmes`, `/salas`, `/sessoes`, `/ingressos`).

Se os botões de salvar parecerem não fazer nada no celular, quase sempre é porque o app não conseguiu alcançar a API no PC. Confirme que o backend está no ar e que a URL da API aponta para o IP da sua máquina na rede local.
