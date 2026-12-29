import {Routes, Route, Navigate} from 'react-router-dom'
import LoginPage from '@/features/auth/pages/LoginPage'
import CadastroPage from '@/features/auth/pages/CadastroPage'
import ForgotPage from '@/features/auth/pages/ForgotPage'
import VerifyEmailPage from '@/features/auth/pages/VerifyEmailPage'
import CheckEmailPage from '@/features/auth/pages/CheckEmailPage'
import ProtectedRoute from '@/routes/ProtectedRoute'
import { isAuthenticated } from '@/lib/auth'
import RequireAdmin from '@/routes/RequireAdmin'
import AppLayout from '@/components/layout/AppLayout'
import AuthLayout from '@/components/layout/AuthLayout'
import DashboardPage from '@/features/dashboard/pages/DashboardPage'
import PrevisaoPage from '@/features/previsao/pages/PrevisaoPage'
import InsightsPage from '@/features/insights/pages/InsightsPage'
import RelatorioLayout from '@/features/relatorios/pages/RelatorioLayout'
import RelatorioPage from '@/features/relatorios/pages/RelatorioPage'
import FechamentosPage from '@/features/relatorios/pages/FechamentosPage'
import FechamentoPage from '@/features/relatorios/pages/FechamentoPage'
import InvestimentosPage from '@/features/investimentos/pages/InvestimentosPage'
import CarteiraPage from '@/features/investimentos/pages/CarteiraPage'
import AnalisePage from '@/features/investimentos/pages/AnalisePage'
import SimuladorPage from '@/features/investimentos/pages/SimuladorPage'
import ExplorarPage from '@/features/investimentos/pages/ExplorarPage'
import AtivoPage from '@/features/investimentos/pages/AtivoPage'
import PerfilInvestidorPage from '@/features/investimentos/pages/PerfilInvestidorPage'
import BancosPage from '@/features/bancos/pages/BancosPage'
import OrcamentosPage from '@/features/orcamentos/pages/OrcamentosPage'
import EducacaoPage from '@/features/educacao/pages/EducacaoPage'
import ArtigoPage from '@/features/educacao/pages/ArtigoPage'
import OpenAssistant from '@/features/chatbot/components/OpenAssistant'
import AdminPage from '@/features/admin/pages/AdminPage'
import TransacoesPage from '@/features/transacoes/pages/TransacoesPage'
import OrganizarOutrosPage from '@/features/transacoes/pages/OrganizarOutrosPage'
import PerfilPage from '@/features/perfil/pages/PerfilPage'
import ConfiguracoesPage from '@/features/configuracoes/pages/ConfiguracoesPage'
import SegurancaPage from '@/features/configuracoes/pages/SegurancaPage'
import AparenciaPage from '@/features/configuracoes/pages/AparenciaPage'
import CategoriasPage from '@/features/configuracoes/pages/CategoriasPage'
import RegrasPage from '@/features/configuracoes/pages/RegrasPage'
import PrivacidadePage from '@/features/configuracoes/pages/PrivacidadePage'

export default function AppRoutes() {
  return (
    <Routes>
      {/*Redirecionamento Inicial*/}
      <Route path="/" element={<Navigate to={isAuthenticated() ? "/dashboard" : "/login"} replace />} />

      {/*Rotas Públicas*/}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
        <Route path="/recuperar-senha" element={<ForgotPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/confirme-email" element={<CheckEmailPage />} />
      </Route>

      {/*Rotas Autenticadas (Marco A — Shell de Navegação, ADR-009)*/}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/transacoes" element={<TransacoesPage />} />
          <Route path="/transacoes/organizar" element={<OrganizarOutrosPage />} />
          <Route path="/bancos" element={<BancosPage />} />
          <Route path="/orcamentos" element={<OrcamentosPage />} />
          <Route path="/previsao" element={<PrevisaoPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/relatorio" element={<RelatorioLayout />}>
            <Route index element={<RelatorioPage />} />
            <Route path="fechamentos" element={<FechamentosPage />} />
            <Route path="fechamentos/:month" element={<FechamentoPage />} />
          </Route>
          <Route path="/investimentos" element={<InvestimentosPage />}>
            <Route index element={<Navigate to="carteira" replace />} />
            <Route path="carteira" element={<CarteiraPage />} />
            <Route path="analise" element={<AnalisePage />} />
            <Route path="simulador" element={<SimuladorPage />} />
            <Route path="explorar" element={<ExplorarPage />} />
            <Route path="explorar/:code" element={<AtivoPage />} />
            <Route path="perfil" element={<PerfilInvestidorPage />} />
            <Route path="conversa" element={<OpenAssistant subject="investimentos" to="/investimentos/carteira" />} />
          </Route>
          <Route path="/educacao" element={<EducacaoPage />} />
          <Route path="/educacao/:id" element={<ArtigoPage />} />
          <Route path="/chatbot" element={<OpenAssistant subject="gastos" to="/dashboard" />} />
          <Route path="/perfil" element={<PerfilPage />} />
          <Route path="/configuracoes" element={<ConfiguracoesPage />}>
            <Route index element={<Navigate to="seguranca" replace />} />
            <Route path="seguranca" element={<SegurancaPage />} />
            <Route path="aparencia" element={<AparenciaPage />} />
            <Route path="categorias" element={<CategoriasPage />} />
            <Route path="regras" element={<RegrasPage />} />
            <Route path="privacidade" element={<PrivacidadePage />} />
          </Route>
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>
      </Route>

      <Route path='*' element={<Navigate to="/login" replace />}/>
    </Routes>
  )
}


