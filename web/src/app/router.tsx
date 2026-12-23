import {BrowserRouter, Navigate, Route, Routes} from 'react-router'
import {OperationsPage} from '@/pages/operations'
import {OverviewPage} from '@/pages/overview'
import {Layout} from './layout/Layout'

export const Router: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<OverviewPage />} />
        <Route path="operations" element={<OperationsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </BrowserRouter>
)
