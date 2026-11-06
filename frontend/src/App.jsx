import { SessionProvider, Access } from './components/Session.jsx';
import { CartProvider } from './components/Cart.jsx';
import AuthPage from './pages/AuthPage.jsx';
import CartPage from './pages/CartPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import PhotosPage from './pages/PhotosPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import Layout from './components/Layout.jsx';
import { NotificationProvider } from './components/Notifications.jsx';
import HomePage from './pages/HomePage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ReservaPage from './pages/ReservaPage.jsx';
import ReservasPage from './pages/ReservasPage.jsx';
import { useHashRoute } from './utils/useHashRoute.js';

function Navigation() {
  const route = useHashRoute();
  const editMatch = route.match(/^\/reservas\/([1-9]\d*)\/editar$/);
  let page;

  if (['/', '/nosotros', '/galeria'].includes(route)) {
    page = <HomePage />;
  } else if (route === '/menu') {
    page = <MenuPage />;
  } else if (route.startsWith('/ingresar')) {
    page = <AuthPage />;
  } else if (route === '/carrito') {
    page = <CartPage />;
  } else if (route === '/pedidos') {
    page = (
      <Access>
        <OrdersPage />
      </Access>
    );
  } else if (route === '/fotos') {
    page = (
      <Access>
        <PhotosPage />
      </Access>
    );
  } else if (route === '/admin') {
    page = (
      <Access admin>
        <AdminPage />
      </Access>
    );
  } else if (route === '/reservar') {
    page = (
      <Access>
        <ReservaPage key="create" />
      </Access>
    );
  } else if (route === '/reservas') {
    page = (
      <Access>
        <ReservasPage />
      </Access>
    );
  } else if (editMatch) {
    page = (
      <Access>
        <ReservaPage key={`edit-${editMatch[1]}`} id={editMatch[1]} />
      </Access>
    );
  } else {
    page = <NotFoundPage />;
  }

  return <Layout route={route}>{page}</Layout>;
}

export default function App() {
  return (
    <NotificationProvider>
      <SessionProvider>
        <CartProvider>
          <Navigation />
        </CartProvider>
      </SessionProvider>
    </NotificationProvider>
  );
}
