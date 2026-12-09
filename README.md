<div align="center">

# Portfolio v5 (2026)

**Portfólio pessoal e CMS administrativo desenvolvidos com Next.js, TypeScript, Tailwind CSS e Firebase.**

[![Netlify Status](https://api.netlify.com/api/v1/badges/d1b79dab-4723-4c27-bf51-cccf9ac0a9a3/deploy-status)](https://drypzz.netlify.app)
![Next.js](https://img.shields.io/badge/Next.js-14.1-09090a?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-09090a?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-09090a?style=flat-square&logo=tailwindcss)
![Firebase](https://img.shields.io/badge/Firebase-10.13-09090a?style=flat-square&logo=firebase)
[![License](https://img.shields.io/badge/License-Apache_2.0-09090a?style=flat-square)](./LICENSE)

[Acessar drypzz.me](https://drypzz.me) · [GitHub](https://github.com/drypzz) · [LinkedIn](https://www.linkedin.com/in/gustavoaap/)

</div>

---

## 💻 Sobre o Projeto

A **v5.0** do portfólio foi projetada com uma interface monocromática escura, micro-interações fluidas e um **painel administrativo (CMS)** integrado para gerenciamento completo de projetos, métricas de visualização e controle de permissões em tempo real.

- **Última atualização:** 09/12/2026
- **Domínio oficial:** [drypzz.me](https://drypzz.me)

---

## ✨ Principais Recursos

### 🌐 Portfólio Público
- **Seções estruturadas:** Início, Sobre, Stack Tecnológica, Projetos e Contato.
- **Contato interativo:** Seletor rápido de assunto (*Projeto Web*, *Bitrix24*, *Automação*, *Outro*), indicador de horário local (`BRT`), validação em tempo real, proteção anti-spam (*honeypot*) via Server Actions e envio rápido com `Ctrl + Enter`.
- **Rodapé editorial:** Indicador circular de progresso de leitura no botão de retorno ao topo, cópia rápida de URL e efeitos ópticos responsivos ao cursor.
- **Acessibilidade e performance:** Suporte nativo a `prefers-reduced-motion` e animações otimizadas com Framer Motion.

### 🔐 Painel Administrativo & CMS (`/dashboard`)
- **Autenticação segura:** Login via **Discord OAuth (OIDC)** — com sincronização automática de avatar, banner e tag/insígnia de clã — ou e-mail/senha, validado no servidor com sessões assinadas via HMAC.
- **Controle de acesso por papel:** Separação entre **Super Admin** (CRUD completo e gestão de acessos) e **Moderador** (visualização de métricas).
- **Telemetria e Analytics:** KPIs em tempo real, projeto mais acessado, média de cliques, stack predominante e gráficos interativos com Recharts.
- **Gestão de Projetos:** Busca instantânea (atalho `/`), filtros por tecnologia, ordenação (*Recentes*, *Mais cliques*, *A–Z*), alternância entre **Grade** e **Lista**, upload *drag & drop* com prévia ao vivo do card e detecção de alterações não salvas na edição.

---

## 🚀 Tecnologias

| Categoria | Ferramentas |
| :--- | :--- |
| **Core** | Next.js 14 (App Router & Server Actions), React 18, TypeScript 5 |
| **Estilização & Animação** | Tailwind CSS, Framer Motion, GSAP, React Icons |
| **Backend & Auth** | Firebase Authentication (Discord OIDC & E-mail), Firebase Realtime Database |
| **Dados & Feedback** | Recharts, EmailJS, Notiflix |

---

## ⚙️ Executando Localmente

```bash
# 1. Clone o repositório
git clone [https://github.com/drypzz/portfolio.git](https://github.com/drypzz/portfolio.git)
cd portfolio

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente (.env.local)
# Adicione suas credenciais do Firebase, chave HMAC de sessão e chaves do EmailJS

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:3000` no navegador.

---

## 📰 Histórico de Versões

<details>
  <summary>Ver evolução das versões (2022 — 2026)</summary>
  <br />

  - **v1.0** — 2022
  - **v2.0** — 2023
  - **v3.0** — 2024 – 2025
  - **v4.0** — 2026
  - **v5.0** — 2026 *(Atual — Redesign)*
</details>

---

## 📂 Dependências

```json
{
  "dependencies": {
    "@emailjs/browser": "^4.1.0",
    "firebase": "^10.13.0",
    "framer-motion": "^11.18.2",
    "gsap": "^3.14.2",
    "next": "14.1.0",
    "notiflix": "^3.2.7",
    "react": "^18",
    "react-dom": "^18",
    "react-icons": "^5.5.0",
    "react-spinners": "^0.13.8",
    "recharts": "^3.6.0"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "autoprefixer": "^10.4.23",
    "eslint": "^8",
    "eslint-config-next": "14.1.0",
    "postcss": "^8.5.6",
    "tailwindcss": "^3.4.17",
    "typescript": "^5"
  }
}
```

---

## 🪪 Licença

Este projeto está licenciado sob a **Licença Apache 2.0** — consulte o arquivo [LICENSE](./LICENSE) para mais detalhes.

---

Desenvolvido por **Gustavo Palmeira** ([@drypzz](https://github.com/drypzz)) · Joinville, SC
