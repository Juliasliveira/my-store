# 🛍️ MyStore — Catálogo Interativo Mobile

Aplicativo mobile desenvolvido com **React Native (Expo)** para a disciplina de **Mobile Development — Unifecaf**.

---

## 📱 Funcionalidades

- **Login** com validação de e-mail e senha
- **Lista de Produtos** separada por abas Masculino e Feminino
- **Subcategorias** navegáveis por chips horizontais
- **Detalhes do Produto** com nome, imagem, descrição traduzida, preço e desconto
- **Logout** com limpeza da sessão

---

## 🚀 Como executar

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado
- [Expo Go](https://expo.dev/client) instalado no celular

### Passos

```bash
# 1. Clone o repositório
git clone https://github.com/Juliasliveira/my-store.git
cd my-store

# 2. Instale as dependências
npm install

# 3. Inicie o projeto
npx expo start
```

Escaneie o QR Code com o aplicativo **Expo Go** no celular (iOS) ou com a câmera (Android).

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Uso |
|------------|-----|
| React Native + Expo (SDK 54) | Framework mobile |
| Axios | Consumo da API REST |
| Redux Toolkit | Gerenciamento de estado global |
| React Navigation | Navegação entre telas (Stack Navigator) |

---

## 🌐 API Utilizada

[DummyJSON](https://dummyjson.com/docs) — API REST pública com dados de produtos.

| Endpoint | Descrição |
|----------|-----------|
| `GET /products/category/{categoria}` | Lista produtos por categoria |
| `GET /products/{id}` | Detalhes de um produto |

**Categorias Masculinas:** `mens-shirts`, `mens-shoes`, `mens-watches`

**Categorias Femininas:** `womens-bags`, `womens-dresses`, `womens-jewellery`, `womens-shoes`

---

## 📁 Estrutura do Projeto

```
my-store/
├── App.js                         # Ponto de entrada, Provider Redux e Navegação
├── package.json
└── src/
    ├── screens/
    │   ├── LoginScreen.js          # Tela de login com validação
    │   ├── ProductListScreen.js    # Lista de produtos por categoria
    │   └── ProductDetailScreen.js  # Detalhes do produto com tradução automática
    ├── components/
    │   └── ProductCard.js          # Card reutilizável de produto
    ├── services/
    │   └── api.js                  # Configuração do Axios e funções de API
    └── store/
        ├── index.js                # Configuração da store Redux
        └── userSlice.js            # Slice do usuário (login/logout)
```

---

## 🖼️ Telas do App

### Login
![Login](prints/login.png)

### Lista de Produtos
![Lista](prints/lista.png)

### Detalhes do Produto
![Detalhes](prints/detalhes.png)

---

## 👩‍💻 Autora

**Julia Silveira** — RA 89670

Desenvolvido para a disciplina de **Mobile Development — Unifecaf**.

🔗 [github.com/Juliasliveira/my-store](https://github.com/Juliasliveira/my-store)
