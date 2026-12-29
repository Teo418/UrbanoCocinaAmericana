import Order from '../components/Order.jsx';

export default function CartPage() {
  return (
    <div className="container page page--narrow">
      <Order level={1} />
      <a className="text-link" href="#/menu">
        Seguir eligiendo
      </a>
    </div>
  );
}
