import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import PortalHome from './pages/PortalHome';
import RouterError from './pages/RouterError';
import { nomorSuratRoutes } from './modules/nomor-surat/routes';
import { kontrakRoutes } from './modules/kontrak/routes';
import { wagRoutes } from './modules/wag/routes';
import { hrisRoutes } from './modules/hris/routes';

const router = createBrowserRouter([
  {
    errorElement: <RouterError />,
    children: [
      { path: '/', element: <PortalHome /> },
      nomorSuratRoutes,
      kontrakRoutes,
      wagRoutes,
      hrisRoutes,
      { path: '*', element: <RouterError /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
