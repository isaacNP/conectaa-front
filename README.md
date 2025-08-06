# Frontend Vue.js 3 - Sistema de Produtos

Frontend desenvolvido com Vue.js 3 e Bootstrap 5 para integração com o backend Spring Boot.

## 🚀 Tecnologias Utilizadas

- **Vue.js 3**
- **Vue Router 4**
- **Bootstrap 5**
- **Bootstrap Icons**
- **Axios**

### Autenticação
- Login com JWT
- Registro de novos usuários
- Logout

### Dashboard
- Estatísticas de produtos
- Gráficos e métricas
- Produtos recentes

### Gerenciamento de Produtos
- Listagem com paginação e filtros
- Criação de novos produtos
- Edição de produtos existentes
- Visualização detalhada
- Exclusão lógica (ativação/desativação)

### Gerenciamento de Usuários (Admin)
- Listagem de usuários
- Criação de novos usuários
- Edição de usuários existentes
- Controle de permissões por role
- Estatísticas de usuários

### Perfis de Acesso
- **Role READ**: Apenas visualização
- **Role ADMIN**: Acesso completo

### Pré-requisitos
- Node.js 18+ 
- npm ou yarn
- Backend Spring Boot rodando na porta 8080

### Desenvolvimento Local

1. **Instalar dependências**:
npm install

2. **Executar em modo desenvolvimento**:
npm run dev

3. **Acessar aplicação**:
http://localhost:3000

### Build para Produção

1. **Gerar build**:
npm run build

## Docker

### Build da Imagem
docker build -t vue-frontend .

### Executar Container
docker run -p 3000:3000 vue-frontend

### Docker Compose (Frontend + Backend)
docker-compose up --build

## Usuários de Teste

O sistema vem com usuários pré-configurados para teste:

### Administrador
- **Username**: `admin`
- **Password**: `123456`
- **Permissões**: Acesso total

### Usuário de Leitura
- **Username**: `reader`
- **Password**: `123456`
- **Permissões**: Apenas leitura

## Funcionalidades por Perfil

### Role READ
- Login/Logout
- Visualizar dashboard
- Listar produtos
- Ver detalhes de produtos
- Acessar perfil

### Role ADMIN
- Todas as funcionalidades de READ
- Criar produtos
- Editar produtos
- Excluir produtos (lógica)
- Gerenciar usuários
- Criar usuários
- Editar usuários
- Excluir usuários