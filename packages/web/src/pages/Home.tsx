import { useAuth } from '../contexts/AuthContext';
import Login from './Login';
import UserView from './UserView';
import AdminView from './AdminView';
import { Container } from './Home.styles';

export default function Home() {
  const { user, logout } = useAuth();

  if (!user) return <Login />;

  return (
    <Container>
      {user.role === 'admin' ? <AdminView onLogout={logout} /> : <UserView onLogout={logout} />}
    </Container>
  );
}