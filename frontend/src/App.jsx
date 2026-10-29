import Layout from './components/Layout.jsx';
import { NotificationProvider } from './components/Notifications.jsx';
import HomePage from './pages/HomePage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ReservaPage from './pages/ReservaPage.jsx';
import ReservasPage from './pages/ReservasPage.jsx';
import { useHashRoute } from './utils/useHashRoute.js';

export default function App() {
  const route = useHashRoute();
  const editMatch = route.match(/^\/reservas\/([1-9]\d*)\/editar$/);
  let page;

  if (['/', '/nosotros', '/galeria'].includes(route)) {
    page = <HomePage />;
  } else if (route === '/menu') {
    page = <MenuPage />;
  } else if (route === '/reservar') {
    page = <ReservaPage key="create" />;
  } else if (route === '/reservas') {
    page = <ReservasPage />;
  } else if (editMatch) {
    page = <ReservaPage key={`edit-${editMatch[1]}`} id={editMatch[1]} />;
  } else {
    page = <NotFoundPage />;
  }

  return (
    <NotificationProvider>
      <Layout route={route}>{page}</Layout>
    </NotificationProvider>
  );
}
