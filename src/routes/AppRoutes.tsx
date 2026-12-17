import {Routes, Route, Navigate} from 'react-router-dom'
import LoginPage from '@/features/auth/pages/LoginPage'
import CadastroPage from '@/features/auth/pages/CadastroPage'
import ForgotPage from '@/features/auth/pages/ForgotPage'
import ProtectedRoute from '@/routes/ProtectedRoute'
import AppLayout from '@/components/layout/AppLayout'
import DashboardPage from '@/features/dashboard/pages/DashboardPage'
import OrcamentosPage from '@/features/orcamentos/pages/OrcamentosPage'
import EducacaoPage from '@/features/educacao/pages/EducacaoPage'
import ChatbotPage from '@/features/chatbot/pages/ChatbotPage'
import AdminPage from '@/features/admin/pages/AdminPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/*Redirecionamento Inicial*/}
      <Route path="/" element={<Navigate to="/login" />} />

      {/*Rotas Públicas*/}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<CadastroPage />} />
      <Route path="/recuperar-senha" element={<ForgotPage />} />

      {/*Rotas Autenticadas (Marco A — Shell de Navegação, ADR-009)*/}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          {/* A rota "/transacoes" entra aqui dentro quando a feature
              (PR #53) for mergeada em main; o shell já está pronto para
              recebê-la como mais uma rota filha de AppLayout. */}
          <Route path="/orcamentos" element={<OrcamentosPage />} />
          <Route path="/educacao" element={<EducacaoPage />} />
          <Route path="/chatbot" element={<ChatbotPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Route>
      </Route>

      <Route path='*' element={<Navigate to="/login" replace />}/>
    </Routes>
  )
}


